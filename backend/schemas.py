from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional
from models import ListingStatus


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    company:  str
    email:    EmailStr
    password: str


class UserResponse(BaseModel):
    id:        int
    company:   str
    email:     EmailStr
    is_admin:  bool
    is_active: bool
    model_config = {"from_attributes": True}


class LoginRequest(BaseModel):
    email:    EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str
    user:         UserResponse


# ── Waste Listings ────────────────────────────────────────────────────────────

class WasteListingResponse(BaseModel):
    id:          int
    title:       str
    waste_type:  str
    quantity:    float
    unit:        str
    location:    str
    description: Optional[str]
    condition:   Optional[str]
    price_type:  Optional[str]
    price_value: Optional[float]
    extra_attrs: Optional[str]   # JSON string
    image_url:   Optional[str]
    status:      ListingStatus
    created_at:  datetime
    owner_id:    int
    owner:       UserResponse
    model_config = {"from_attributes": True}


# ── Interest ──────────────────────────────────────────────────────────────────

class InterestCreate(BaseModel):
    message: Optional[str] = None


class InterestResponse(BaseModel):
    id:         int
    message:    Optional[str]
    created_at: datetime
    listing_id: int
    buyer_id:   int
    buyer:      UserResponse
    listing:    WasteListingResponse
    model_config = {"from_attributes": True}


# ── Admin ─────────────────────────────────────────────────────────────────────

class AdminUserResponse(BaseModel):
    id:            int
    company:       str
    email:         EmailStr
    is_admin:      bool
    is_active:     bool
    listing_count: int
    model_config = {"from_attributes": True}


class PlatformStats(BaseModel):
    total_users:      int
    total_listings:   int
    pending_listings: int
    active_listings:  int
    closed_listings:  int
    total_interests:  int
