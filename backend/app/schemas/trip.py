from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import date
from app.schemas.itinerary import ItineraryData


class TripCreateRequest(BaseModel):
    destination: str = Field(..., min_length=2, max_length=200, example="Kyoto, Japan")
    start_date: date = Field(..., example="2026-12-01")
    end_date: date = Field(..., example="2026-12-05")
    budget: str = Field(..., example="moderate", description="budget, moderate, or luxury")
    interests: List[str] = Field(..., max_length=20, example=["temples", "food", "nature", "photography"])
    travel_style: str = Field(..., max_length=50, example="relaxed", description="relaxed, fast-paced, balanced, adventure")
    traveler_type: str = Field("solo", max_length=30, example="couple", description="solo, couple, or group")
    group_size: int = Field(1, ge=1, le=25, description="Number of travelers (1 for solo, 2 for couple, 3+ for group)")
    dietary_notes: Optional[str] = Field(None, max_length=500, example="Vegetarian, no shellfish")
    mobility_notes: Optional[str] = Field(None, max_length=500, example="Prefer accessible routes, minimal steep stairs")
    day_offset: int = Field(0, ge=0, le=365, description="Starting day offset for chunked multi-week/month generation")
    total_trip_days: Optional[int] = Field(None, ge=1, le=365, description="Total days of the full trip when generating in chunks")

    @field_validator("budget")
    @classmethod
    def validate_budget(cls, v):
        allowed = {"budget", "moderate", "luxury"}
        if v.lower() not in allowed:
            raise ValueError(f"budget must be one of: {', '.join(allowed)}")
        return v.lower()

    @field_validator("travel_style")
    @classmethod
    def validate_travel_style(cls, v):
        allowed = {"relaxed", "fast-paced", "balanced", "adventure"}
        if v.lower() not in allowed:
            raise ValueError(f"travel_style must be one of: {', '.join(allowed)}")
        return v.lower()

    @field_validator("traveler_type")
    @classmethod
    def validate_traveler_type(cls, v):
        allowed = {"solo", "couple", "group"}
        if v.lower() not in allowed:
            raise ValueError(f"traveler_type must be one of: {', '.join(allowed)}")
        return v.lower()

    @field_validator("interests", mode="before")
    @classmethod
    def validate_interests(cls, v):
        if not isinstance(v, list):
            raise ValueError("interests must be a list")
        if len(v) > 20:
            raise ValueError("interests list too long (max 20)")
        return [str(i)[:100] for i in v]


class TripResponse(BaseModel):
    id: Optional[str] = None
    destination: str
    start_date: date
    end_date: date
    budget: str
    interests: List[str]
    travel_style: str
    itinerary_data: ItineraryData
    is_public: bool = False
    share_token: Optional[str] = None
