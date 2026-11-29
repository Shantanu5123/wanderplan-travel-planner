from fastapi import APIRouter, HTTPException
from app.schemas.trip import TripCreateRequest
from app.schemas.itinerary import ItineraryData, DayPlan, Activity
from app.services.groq_service import groq_service
from app.config import settings
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/itineraries", tags=["Itineraries"])


class RegenerateDayRequest(BaseModel):
    day_number: int = Field(..., ge=1, le=365)
    current_day: Dict[str, Any]
    feedback: str = Field(..., min_length=1, max_length=1000)
    trip_context: Dict[str, Any]


class SwapActivityRequest(BaseModel):
    destination: str = Field(..., min_length=2, max_length=200)
    current_activity: Dict[str, Any]
    day_theme: Optional[str] = Field("", max_length=200)
    budget: Optional[str] = Field("moderate", max_length=50)
    interests: Optional[List[str]] = Field(None, max_length=20)


@router.post("/generate", response_model=Dict[str, Any])
def generate_itinerary_endpoint(trip_request: TripCreateRequest):
    """
    Generate a personalized travel itinerary using Groq AI.
    """
    if not settings.GROQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is not configured in backend/.env"
        )

    try:
        itinerary = groq_service.generate_itinerary(trip_request)
        return {
            "status": "success",
            "message": f"Generated personalized itinerary for {trip_request.destination}!",
            "data": {
                "destination": trip_request.destination,
                "start_date": str(trip_request.start_date),
                "end_date": str(trip_request.end_date),
                "budget": trip_request.budget,
                "travel_style": trip_request.travel_style,
                "traveler_type": trip_request.traveler_type,
                "group_size": trip_request.group_size,
                "interests": trip_request.interests,
                "itinerary": itinerary.dict()
            }
        }
    except Exception as e:
        logger.error(f"Itinerary generation error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Itinerary generation failed. Please try again."
        )
@router.post("/regenerate-day", response_model=Dict[str, Any])
def regenerate_day_endpoint(req: RegenerateDayRequest):
    """
    Regenerate a single day of an itinerary based on user tweak notes.
    """
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is not configured")

    try:
        new_day = groq_service.regenerate_day(
            day_number=req.day_number,
            current_day=req.current_day,
            feedback=req.feedback,
            trip_context=req.trip_context
        )
        return {
            "status": "success",
            "day": new_day.dict()
        }
    except Exception as e:
        logger.error(f"Regenerate day error: {e}")
        raise HTTPException(status_code=500, detail="Day regeneration failed. Please try again.")


@router.post("/swap-activity", response_model=Dict[str, Any])
def swap_activity_endpoint(req: SwapActivityRequest):
    """
    Generate an alternative activity replacement for a specific stop.
    """
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY is not configured")

    try:
        new_activity = groq_service.swap_activity(
            destination=req.destination,
            current_activity=req.current_activity,
            day_theme=req.day_theme or "",
            budget=req.budget or "moderate",
            interests=req.interests or [],
        )
        return {
            "status": "success",
            "activity": new_activity.dict()
        }
    except Exception as e:
        logger.error(f"Swap activity error: {e}")
        raise HTTPException(status_code=500, detail="Activity swap failed. Please try again.")
