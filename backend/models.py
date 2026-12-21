from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean, Enum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from database import Base


class ListingStatus(str, enum.Enum):
    pending = "pending"
    active  = "active"
    closed  = "closed"


class User(Base):
    __tablename__ = "users"

    id        = Column(Integer, primary_key=True, index=True)
    company   = Column(String, nullable=False)
    email     = Column(String, unique=True, index=True, nullable=False)
    password  = Column(String, nullable=False)
    is_admin  = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True,  nullable=False)

    listings  = relationship("WasteListing", back_populates="owner")
    interests = relationship("Interest", back_populates="buyer", foreign_keys="Interest.buyer_id")


class WasteListing(Base):
    __tablename__ = "waste_listings"

    id          = Column(Integer, primary_key=True, index=True)
    title       = Column(String, nullable=False)
    waste_type  = Column(String, nullable=False)
    quantity    = Column(Float, nullable=False)
    unit        = Column(String, nullable=False)
    location    = Column(String, nullable=False)
    description = Column(String, nullable=True)
    condition   = Column(String, nullable=True)   # new surplus / lightly used / heavily used
    price_type  = Column(String, nullable=True)   # free / negotiable / fixed
    price_value = Column(Float,  nullable=True)   # only set when price_type == fixed
    extra_attrs = Column(String, nullable=True)   # JSON string of category-specific fields
    image_url   = Column(String, nullable=True)   # local upload path or public storage URL
    status      = Column(Enum(ListingStatus), default=ListingStatus.pending, nullable=False)
    created_at  = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    owner_id  = Column(Integer, ForeignKey("users.id"), nullable=False)
    owner     = relationship("User", back_populates="listings")
    interests = relationship("Interest", back_populates="listing")


class Interest(Base):
    __tablename__ = "interests"

    id         = Column(Integer, primary_key=True, index=True)
    message    = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    listing_id = Column(Integer, ForeignKey("waste_listings.id"), nullable=False)
    buyer_id   = Column(Integer, ForeignKey("users.id"),          nullable=False)

    listing = relationship("WasteListing", back_populates="interests")
    buyer   = relationship("User", back_populates="interests", foreign_keys=[buyer_id])
