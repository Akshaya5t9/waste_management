import os
import uuid
from mimetypes import guess_type
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import Optional

from database import engine, get_db
from models import Base, User, WasteListing, Interest, ListingStatus
from schemas import (
    UserCreate, UserResponse,
    LoginRequest, TokenResponse,
    WasteListingResponse,
    InterestCreate, InterestResponse,
    AdminUserResponse, PlatformStats,
)
from auth import hash_password, verify_password, create_access_token, get_current_user, get_admin_user
from storage import (
    UPLOAD_DIR,
    StorageError,
    delete_image,
    remote_storage_enabled,
    store_image,
    validate_storage_config,
)

validate_storage_config()
if not remote_storage_enabled():
    os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

app = FastAPI(title="AI Waste Exchange API")

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if not remote_storage_enabled():
    app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

Base.metadata.create_all(bind=engine)


# ── Health ────────────────────────────────────────────────────────────────────

@app.get("/")
def home():
    return {"message": "AI Waste Exchange API Running"}


# ── Auth ──────────────────────────────────────────────────────────────────────

@app.post("/register", response_model=TokenResponse, status_code=201)
def register(user: UserCreate, db: Session = Depends(get_db)):
    new_user = User(
        company=user.company,
        email=user.email,
        password=hash_password(user.password),
    )
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(400, "An account with this email already exists.")
    token = create_access_token(new_user.id)
    return {"access_token": token, "token_type": "bearer", "user": new_user}


@app.post("/login", response_model=TokenResponse)
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.password):
        raise HTTPException(401, "Incorrect email or password.")
    if not user.is_active:
        raise HTTPException(403, "Your account has been deactivated.")
    token = create_access_token(user.id)
    return {"access_token": token, "token_type": "bearer", "user": user}


@app.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)):
    return current_user


# ── Listings ──────────────────────────────────────────────────────────────────

@app.post("/listings", response_model=WasteListingResponse, status_code=201)
async def create_listing(
    title:       str           = Form(...),
    waste_type:  str           = Form(...),
    quantity:    float         = Form(...),
    unit:        str           = Form(...),
    location:    str           = Form(...),
    description: Optional[str] = Form(None),
    condition:   Optional[str] = Form(None),
    price_type:  Optional[str] = Form(None),
    price_value: Optional[float] = Form(None),
    extra_attrs: Optional[str] = Form(None),   # JSON string
    image:       Optional[UploadFile] = File(None),
    db:          Session       = Depends(get_db),
    current_user: User         = Depends(get_current_user),
):
    image_url = None
    if image and image.filename:
        ext = os.path.splitext(image.filename)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(400, "Only JPG, PNG, or WEBP images are allowed.")
        content = await image.read()
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(400, "Image must be under 5 MB.")
        filename = f"{uuid.uuid4().hex}{ext}"
        try:
            image_url = store_image(
                filename,
                content,
                image.content_type or guess_type(filename)[0] or "application/octet-stream",
            )
        except StorageError as exc:
            raise HTTPException(502, "Image storage is unavailable. Please try again.") from exc

    listing = WasteListing(
        title=title, waste_type=waste_type, quantity=quantity,
        unit=unit, location=location, description=description,
        condition=condition, price_type=price_type, price_value=price_value,
        extra_attrs=extra_attrs, image_url=image_url,
        owner_id=current_user.id, status=ListingStatus.pending,
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return listing


@app.get("/listings", response_model=list[WasteListingResponse])
def get_listings(
    search:     str = "",
    waste_type: str = "",
    db: Session = Depends(get_db),
):
    q = db.query(WasteListing).filter(WasteListing.status == ListingStatus.active)
    if waste_type:
        q = q.filter(WasteListing.waste_type == waste_type)
    if search:
        t = f"%{search}%"
        q = q.filter(WasteListing.title.ilike(t) | WasteListing.location.ilike(t))
    return q.order_by(WasteListing.created_at.desc()).all()


@app.get("/listings/counts")
def listing_counts(db: Session = Depends(get_db)):
    """Returns active listing count per waste type for the home page."""
    from sqlalchemy import func
    results = (
        db.query(WasteListing.waste_type, func.count(WasteListing.id))
        .filter(WasteListing.status == ListingStatus.active)
        .group_by(WasteListing.waste_type)
        .all()
    )
    return {r[0]: r[1] for r in results}


@app.get("/listings/mine", response_model=list[WasteListingResponse])
def my_listings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(WasteListing)
        .filter(WasteListing.owner_id == current_user.id)
        .order_by(WasteListing.created_at.desc())
        .all()
    )


@app.patch("/listings/{listing_id}/close", response_model=WasteListingResponse)
def close_listing(listing_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        raise HTTPException(404, "Listing not found.")
    if listing.owner_id != current_user.id:
        raise HTTPException(403, "Not your listing.")
    listing.status = ListingStatus.closed
    db.commit()
    db.refresh(listing)
    return listing


@app.delete("/listings/{listing_id}", status_code=204)
def delete_listing(listing_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        raise HTTPException(404, "Listing not found.")
    if listing.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(403, "Not your listing.")
    # delete image file if exists
    if listing.image_url:
        try:
            delete_image(listing.image_url)
        except StorageError as exc:
            raise HTTPException(502, "Could not delete the listing image. Please try again.") from exc
    db.delete(listing)
    db.commit()


# ── Interest ──────────────────────────────────────────────────────────────────

@app.post("/listings/{listing_id}/interest", response_model=InterestResponse, status_code=201)
def express_interest(listing_id: int, data: InterestCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        raise HTTPException(404, "Listing not found.")
    if listing.status != ListingStatus.active:
        raise HTTPException(400, "This listing is not active.")
    if listing.owner_id == current_user.id:
        raise HTTPException(400, "You cannot express interest in your own listing.")
    existing = db.query(Interest).filter(Interest.listing_id == listing_id, Interest.buyer_id == current_user.id).first()
    if existing:
        raise HTTPException(400, "You have already expressed interest in this listing.")
    interest = Interest(listing_id=listing_id, buyer_id=current_user.id, message=data.message)
    db.add(interest)
    db.commit()
    db.refresh(interest)
    return interest


@app.get("/interests/received", response_model=list[InterestResponse])
def received_interests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(Interest).join(WasteListing)
        .filter(WasteListing.owner_id == current_user.id)
        .order_by(Interest.created_at.desc()).all()
    )


@app.get("/interests/sent", response_model=list[InterestResponse])
def sent_interests(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(Interest).filter(Interest.buyer_id == current_user.id)
        .order_by(Interest.created_at.desc()).all()
    )


# ── Admin ─────────────────────────────────────────────────────────────────────

@app.get("/admin/stats", response_model=PlatformStats)
def admin_stats(db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    return PlatformStats(
        total_users=db.query(User).count(),
        total_listings=db.query(WasteListing).count(),
        pending_listings=db.query(WasteListing).filter(WasteListing.status == ListingStatus.pending).count(),
        active_listings=db.query(WasteListing).filter(WasteListing.status == ListingStatus.active).count(),
        closed_listings=db.query(WasteListing).filter(WasteListing.status == ListingStatus.closed).count(),
        total_interests=db.query(Interest).count(),
    )


@app.get("/admin/users", response_model=list[AdminUserResponse])
def admin_list_users(db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    return [
        AdminUserResponse(id=u.id, company=u.company, email=u.email,
                          is_admin=u.is_admin, is_active=u.is_active,
                          listing_count=len(u.listings))
        for u in db.query(User).all()
    ]


@app.patch("/admin/users/{user_id}/toggle-active")
def admin_toggle_user(user_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found.")
    if user.id == current_admin.id:
        raise HTTPException(400, "You cannot deactivate yourself.")
    user.is_active = not user.is_active
    db.commit()
    return {"id": user.id, "is_active": user.is_active}


@app.get("/admin/listings", response_model=list[WasteListingResponse])
def admin_list_listings(db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    return db.query(WasteListing).order_by(WasteListing.created_at.desc()).all()


@app.patch("/admin/listings/{listing_id}/approve", response_model=WasteListingResponse)
def admin_approve_listing(listing_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        raise HTTPException(404, "Listing not found.")
    listing.status = ListingStatus.active
    db.commit()
    db.refresh(listing)
    return listing


@app.delete("/admin/listings/{listing_id}", status_code=204)
def admin_delete_listing(listing_id: int, db: Session = Depends(get_db), _: User = Depends(get_admin_user)):
    listing = db.query(WasteListing).filter(WasteListing.id == listing_id).first()
    if not listing:
        raise HTTPException(404, "Listing not found.")
    if listing.image_url:
        try:
            delete_image(listing.image_url)
        except StorageError as exc:
            raise HTTPException(502, "Could not delete the listing image. Please try again.") from exc
    db.delete(listing)
    db.commit()
