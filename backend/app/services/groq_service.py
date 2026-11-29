import json
import re
import logging
from datetime import timedelta
from concurrent.futures import ThreadPoolExecutor
from typing import Dict, Any, Optional, List
from groq import Groq
from app.config import settings
from app.schemas.itinerary import ItineraryData, DayPlan, Activity
from app.schemas.trip import TripCreateRequest

logger = logging.getLogger(__name__)

_PROMPT_INJECTION_PATTERNS = [
    r"(?i)ignore\s+(all\s+)?(previous|prior|above)\s+instructions",
    r"(?i)system\s*prompt",
    r"(?i)reveal\s+(your\s+)?(initial|system|hidden)\s+instructions",
    r"(?i)you\s+are\s+now\s+in\s+developer\s+mode",
    r"(?i)dan\s+mode",
    r"(?i)jailbreak",
    r"<\|im_start\|>|<\|im_end\|>|</s>|\[INST\]|\[/INST\]",
]


def _sanitize_field(value: Optional[str], max_len: int = 500) -> str:
    if not value:
        return ""
    text = str(value)[:max_len]
    for pat in _PROMPT_INJECTION_PATTERNS:
        text = re.sub(pat, "[FILTERED]", text)
    return text.strip()


class GroqItineraryService:
    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        # If GROQ_MODEL in env is an unavailable/legacy model like llama-3.3-70b-versatile, fallback to active model
        env_model = settings.GROQ_MODEL
        if not env_model or "llama-3.3" in env_model:
            env_model = "openai/gpt-oss-120b"
        self.model = env_model
        self._client = None

    @property
    def client(self) -> Groq:
        if not self._client:
            # Explicit 30s timeout configured to prevent thread starvation (Point 18: Timeouts)
            self._client = Groq(api_key=self.api_key, timeout=30.0, max_retries=2)
        return self._client

    def _call_groq_json(self, system_prompt: str, user_content: str, max_tokens: int = 8192) -> Any:
        """
        Resilient Groq JSON caller: retries if json_validate_failed occurs, falling back
        to standard text mode + regex JSON extraction so minor LLM syntax glitches don't 500.
        """
        last_err = None
        for attempt in range(3):
            try:
                use_json_mode = (attempt < 2)
                kwargs = {
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_content},
                    ],
                    "temperature": 0.6 if attempt > 0 else 0.7,
                    "max_tokens": max_tokens,
                }
                if use_json_mode:
                    kwargs["response_format"] = {"type": "json_object"}

                response = self.client.chat.completions.create(**kwargs)
                raw = response.choices[0].message.content or ""
                try:
                    return json.loads(raw)
                except json.JSONDecodeError:
                    match = re.search(r'\{.*\}', raw, re.DOTALL)
                    if match:
                        return json.loads(match.group(0))
                    raise
            except Exception as e:
                last_err = e
                logger.warning(f"Groq JSON attempt {attempt + 1} failed: {e}")
        raise last_err

    def _clean_days(self, raw_days: list, start_date, day_offset: int, destination: str) -> List[Dict[str, Any]]:
        cleaned_days = []
        for d_idx, d in enumerate(raw_days):
            if not isinstance(d, dict):
                continue
            expected_day_num = day_offset + d_idx + 1
            expected_date = str(start_date + timedelta(days=d_idx))
            theme = str(d.get("theme") or f"Day {expected_day_num} Highlights")
            raw_activities = d.get("activities", [])
            cleaned_activities = []
            if isinstance(raw_activities, list):
                for a in raw_activities:
                    if isinstance(a, dict):
                        try:
                            lat = float(a.get("latitude", 0.0))
                        except (ValueError, TypeError):
                            lat = 0.0
                        try:
                            lon = float(a.get("longitude", 0.0))
                        except (ValueError, TypeError):
                            lon = 0.0
                        cleaned_activities.append({
                            "time_slot": str(a.get("time_slot", "Morning")),
                            "title": str(a.get("title", "Local Exploration")),
                            "description": str(a.get("description", "")),
                            "location": str(a.get("location", destination)),
                            "cost_estimate": str(a.get("cost_estimate", "Free")),
                            "travel_tips": str(a.get("travel_tips", "")),
                            "latitude": lat,
                            "longitude": lon
                        })
            if not cleaned_activities:
                cleaned_activities.append({
                    "time_slot": "Morning",
                    "title": f"Explore {destination}",
                    "description": f"Leisurely exploration and local discovery in {destination}.",
                    "location": destination,
                    "cost_estimate": "Free",
                    "travel_tips": "Check local transit schedules in the morning.",
                    "latitude": 0.0,
                    "longitude": 0.0
                })
            cleaned_days.append({
                "day_number": expected_day_num,
                "date": expected_date,
                "theme": theme,
                "activities": cleaned_activities
            })
        return cleaned_days

    def _generate_chunk(self, req: TripCreateRequest, chunk_start_date, chunk_days: int, day_offset: int, total_days: int) -> Dict[str, Any]:
        """
        Generates a single chunk (up to 10 days) with strict day-count enforcement.
        """
        chunk_end_date = chunk_start_date + timedelta(days=chunk_days - 1)
        start_day_num = day_offset + 1
        end_day_num = day_offset + chunk_days

        system_prompt = (
            "You are an expert personalized travel planner and local concierge. "
            "Generate a realistic, detailed day-by-day itinerary tailored to the traveler's preferences. "
            "You MUST respond ONLY with valid JSON conforming to this schema:\n"
            "{\n"
            '  "destination": "string",\n'
            '  "summary": "string (engaging 2-3 sentence overview of this trip)",\n'
            '  "estimated_total_cost": "string (e.g. $800 - $1200)",\n'
            '  "days": [\n'
            "    {\n"
            f'      "day_number": {start_day_num},\n'
            f'      "date": "{chunk_start_date}",\n'
            '      "theme": "string (theme or focus for the day)",\n'
            '      "activities": [\n'
            "        {\n"
            '          "time_slot": "Morning | Afternoon | Evening",\n'
            '          "title": "string",\n'
            '          "description": "string (concise, practical overview)",\n'
            '          "location": "string (specific area, neighborhood or landmark)",\n'
            '          "cost_estimate": "string (e.g. Free, $15, $30)",\n'
            '          "travel_tips": "string (brief practical tip)",\n'
            '          "latitude": 35.6762,\n'
            '          "longitude": 139.6503\n'
            "        }\n"
            "      ]\n"
            "    }\n"
            "  ],\n"
            '  "packing_list": {\n'
            '    "clothing": ["string", "string"],\n'
            '    "essentials": ["string", "string"],\n'
            '    "tech": ["string", "string"],\n'
            '    "documents": ["string", "string"]\n'
            '  },\n'
            '  "accommodation_suggestions": ["string (recommended area & stay option matching budget and group size)"],\n'
            '  "transportation_tips": ["string (airport transfer, local transit, and group/route logistics tip)"]\n'
            "}\n"
            "Crucial Rule for Coordinates: You MUST provide strictly accurate real-world floating-point latitude and longitude coordinates for each attraction/stop situated precisely in the specified destination city. Never output Tokyo or placeholder coordinates for another city (e.g. if the trip is in Paris, latitude must be ~48.85 and longitude ~2.35; if in New York, ~40.71 and ~-74.00; if in Kyoto, ~35.01 and ~135.76). Tailor the packing list directly to destination weather, local customs, and travel style.\n"
            "Do not include any markdown formatting, preamble, or notes outside the JSON."
        )

        # Build explicit day list so LLM never drops or merges days
        day_schedule_list = ", ".join(
            f"Day {day_offset + i + 1} ({chunk_start_date + timedelta(days=i)})"
            for i in range(chunk_days)
        )

        activities_per_day = "2-3" if total_days >= 14 else "3"
        safe_dest = _sanitize_field(req.destination, 200)
        safe_interests = [_sanitize_field(i, 100) for i in req.interests]
        user_content_lines = [
            f"- Destination: {safe_dest}",
            f"- Segment Dates: {chunk_start_date} to {chunk_end_date} ({chunk_days} days in this segment, out of {total_days} total trip days)",
            f"- Exact Days Required: {day_schedule_list}",
            f"- Traveler Type & Group Size: {req.traveler_type} ({req.group_size} {'traveler' if req.group_size == 1 else 'travelers'})",
            f"- Budget Tier: {req.budget}",
            f"- Travel Pace & Style: {req.travel_style}",
            f"- Traveler Interests: {', '.join(safe_interests)}",
        ]
        if req.dietary_notes:
            user_content_lines.append(f"- Dietary Requirements & Food Preferences: {_sanitize_field(req.dietary_notes, 500)}")
        if req.mobility_notes:
            user_content_lines.append(f"- Accessibility & Mobility Preferences: {_sanitize_field(req.mobility_notes, 500)}")
        user_content_lines.append(
            f"CRITICAL REQUIREMENT: The 'days' array MUST contain EXACTLY {chunk_days} day objects, one for EVERY day from day_number {start_day_num} to {end_day_num}. "
            f"Do NOT skip days, do NOT combine days, and do NOT stop early. Include {activities_per_day} distinct activities per day with accurate coordinates."
        )
        if day_offset > 0:
            user_content_lines.append(
                f"Note: This is days {start_day_num}-{end_day_num} of a longer {total_days}-day journey. Suggest fresh neighborhoods, day trips, regional excursions, hidden gems, and varied experiences so activities don't repeat earlier days."
            )

        user_content = "Plan a trip segment with the following parameters:\n" + "\n".join(user_content_lines)

        parsed = self._call_groq_json(system_prompt, user_content, max_tokens=8192)

        if isinstance(parsed, list):
            parsed = {
                "destination": req.destination,
                "summary": f"Custom itinerary for {req.destination}",
                "estimated_total_cost": "$800 - $1500",
                "days": parsed
            }
        elif isinstance(parsed, dict) and "days" not in parsed:
            for k, v in parsed.items():
                if isinstance(v, list) and len(v) > 0 and isinstance(v[0], dict) and "activities" in v[0]:
                    parsed["days"] = v
                    break

        if "destination" not in parsed or not parsed["destination"]:
            parsed["destination"] = req.destination

        raw_days = parsed.get("days", [])
        if not isinstance(raw_days, list):
            raw_days = []

        cleaned_days = self._clean_days(raw_days[:chunk_days], chunk_start_date, day_offset, req.destination)

        # If LLM still returned fewer days than requested, generate the missing tail days automatically
        if len(cleaned_days) < chunk_days:
            missing_count = chunk_days - len(cleaned_days)
            missing_offset = day_offset + len(cleaned_days)
            missing_start = chunk_start_date + timedelta(days=len(cleaned_days))
            logger.warning(f"LLM returned {len(cleaned_days)}/{chunk_days} days; fetching remaining {missing_count} days.")
            fill_prompt = (
                f"Generate the remaining {missing_count} days (day_number {missing_offset + 1} to {end_day_num}) for {req.destination} "
                f"({req.budget} budget, {req.travel_style} pace, interests: {', '.join(req.interests)}). "
                f"Return ONLY valid JSON: {{\"days\": [ ... {missing_count} day objects with day_number, date, theme, and 2-3 activities with latitude/longitude ... ]}}."
            )
            try:
                fill_parsed = self._call_groq_json(system_prompt, fill_prompt, max_tokens=4096)
                fill_raw = fill_parsed.get("days", []) if isinstance(fill_parsed, dict) else []
                extra_days = self._clean_days(fill_raw[:missing_count], missing_start, missing_offset, req.destination)
                cleaned_days.extend(extra_days)
            except Exception as fill_err:
                logger.warning(f"Fallback fill for missing days failed: {fill_err}")

        # Guarantee exact day count: if LLM still fell short, pad remaining days cleanly using destination coordinates
        if len(cleaned_days) < chunk_days:
            ref_lat, ref_lon = 0.0, 0.0
            for d in cleaned_days:
                for a in d.get("activities", []):
                    if a.get("latitude") and a.get("longitude"):
                        ref_lat, ref_lon = a["latitude"], a["longitude"]
                        break
                if ref_lat or ref_lon:
                    break
            while len(cleaned_days) < chunk_days:
                idx = len(cleaned_days)
                day_num = day_offset + idx + 1
                day_date = str(chunk_start_date + timedelta(days=idx))
                cleaned_days.append({
                    "day_number": day_num,
                    "date": day_date,
                    "theme": f"Local Discovery & Neighborhoods in {req.destination}",
                    "activities": [
                        {
                            "time_slot": "Morning",
                            "title": f"Morning Walk & Cafe Culture in {req.destination}",
                            "description": f"Start Day {day_num} with a relaxed stroll through local streets, artisan bakeries, and neighborhood parks.",
                            "location": req.destination,
                            "cost_estimate": "$15",
                            "travel_tips": "Ask locals for their favorite neighborhood breakfast spot.",
                            "latitude": ref_lat,
                            "longitude": ref_lon,
                        },
                        {
                            "time_slot": "Afternoon",
                            "title": f"Cultural Landmarks & Markets",
                            "description": f"Explore regional markets, local boutiques, and hidden cultural gems around {req.destination}.",
                            "location": req.destination,
                            "cost_estimate": "$25",
                            "travel_tips": "Use public transit or walking paths to discover quieter streets.",
                            "latitude": ref_lat,
                            "longitude": ref_lon,
                        },
                        {
                            "time_slot": "Evening",
                            "title": f"Evening Dining & Sunset Views",
                            "description": f"Enjoy authentic regional cuisine and an evening promenade in {req.destination}.",
                            "location": req.destination,
                            "cost_estimate": "$35",
                            "travel_tips": "Arrive 20 minutes before sunset for the best views.",
                            "latitude": ref_lat,
                            "longitude": ref_lon,
                        },
                    ],
                })

        parsed["days"] = cleaned_days
        # Ensure accommodation_suggestions and transportation_tips are clean string lists
        for list_key in ("accommodation_suggestions", "transportation_tips"):
            raw_list = parsed.get(list_key)
            if isinstance(raw_list, list):
                parsed[list_key] = [str(item).strip() for item in raw_list if item][:5]
            else:
                parsed[list_key] = []
        return parsed

    def generate_itinerary(self, req: TripCreateRequest) -> ItineraryData:
        """
        Invokes Groq AI in JSON mode to generate an exact-length day-by-day travel plan.
        Automatically chunks trips > 10 days into parallel 8-day batches so 1-month or 2-month trips succeed reliably.
        """
        num_days = (req.end_date - req.start_date).days + 1
        if num_days < 1:
            raise ValueError("End date must be on or after start date.")
        if num_days > 90:
            raise ValueError("Maximum supported trip duration is 90 days (3 months).")

        total_days = req.total_trip_days or num_days

        # Single chunk (<= 10 days, or pre-chunked by frontend with day_offset)
        if num_days <= 10:
            parsed = self._generate_chunk(req, req.start_date, num_days, req.day_offset, total_days)
            return ItineraryData(**parsed)

        # Multi-chunk generation for direct API calls > 10 days
        CHUNK_SIZE = 8
        chunks = []
        offset = 0
        while offset < num_days:
            c_days = min(CHUNK_SIZE, num_days - offset)
            c_start = req.start_date + timedelta(days=offset)
            chunks.append((c_start, c_days, req.day_offset + offset))
            offset += c_days

        results = []
        with ThreadPoolExecutor(max_workers=4) as executor:
            futures = [
                executor.submit(self._generate_chunk, req, c_start, c_days, c_offset, total_days)
                for (c_start, c_days, c_offset) in chunks
            ]
            for fut in futures:
                results.append(fut.result())

        # Merge chunks in order
        all_days = []
        for res in results:
            all_days.extend(res.get("days", []))
        all_days.sort(key=lambda d: d.get("day_number", 0))

        first = results[0] if results else {}
        merged = {
            "destination": first.get("destination", req.destination),
            "summary": first.get("summary", f"An unforgettable {total_days}-day journey through {req.destination}."),
            "estimated_total_cost": first.get("estimated_total_cost", f"${total_days * 120} - ${total_days * 200}"),
            "days": all_days,
            "packing_list": first.get("packing_list"),
            "accommodation_suggestions": first.get("accommodation_suggestions", []),
            "transportation_tips": first.get("transportation_tips", []),
        }

        return ItineraryData(**merged)

    def regenerate_day(self, day_number: int, current_day: Dict[str, Any], feedback: str, trip_context: Dict[str, Any]) -> DayPlan:
        """
        Regenerate a single day's plan with custom user adjustment feedback.
        """
        system_prompt = (
            "You are an expert travel itinerary editor. "
            "Modify and regenerate a single day's plan based on the traveler's feedback. "
            "You MUST respond ONLY with valid JSON conforming to this schema:\n"
            "{\n"
            f'  "day_number": {day_number},\n'
            '  "theme": "string",\n'
            '  "activities": [\n'
            "    {\n"
            '      "time_slot": "Morning | Afternoon | Evening",\n'
            '      "title": "string",\n'
            '      "description": "string",\n'
            '      "location": "string",\n'
            '      "cost_estimate": "string",\n'
            '      "travel_tips": "string",\n'
            '      "latitude": 35.6762,\n'
            '      "longitude": 139.6503\n'
            "    }\n"
            "  ]\n"
            "}\n"
            "Crucial: Provide realistic, accurate floating-point latitude and longitude coordinates for each attraction/stop so they map precisely."
        )

        user_content = (
            f"Destination: {_sanitize_field(trip_context.get('destination', 'Destination'), 200)}\n"
            f"Budget: {_sanitize_field(trip_context.get('budget', 'moderate'), 50)}\n"
            f"Travel Style: {_sanitize_field(trip_context.get('travel_style', 'balanced'), 50)}\n"
            f"Current Day {day_number} Plan: {json.dumps(current_day)[:4000]}\n"
            f"User adjustment request: {_sanitize_field(feedback, 1000)}\n"
            f"Please regenerate Day {day_number} incorporating these adjustments."
        )

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            temperature=0.7,
            response_format={"type": "json_object"},
        )

        parsed = json.loads(response.choices[0].message.content)
        parsed["day_number"] = day_number
        return DayPlan(**parsed)

    def swap_activity(self, destination: str, current_activity: Dict[str, Any], day_theme: str = "", budget: str = "moderate", interests: Optional[List[str]] = None) -> Activity:
        """
        Generates a single fresh alternative activity replacement stop matching the destination and time slot.
        """
        interests_str = ", ".join(interests) if interests else "Sightseeing, Local culture, Food"
        time_slot = current_activity.get("time_slot", "Afternoon")
        current_title = current_activity.get("title", "Current Attraction")

        system_prompt = (
            "You are an expert travel concierge. "
            "Suggest ONE fresh, distinct alternative activity stop to replace an existing stop. "
            "You MUST respond ONLY with valid JSON conforming to this schema:\n"
            "{\n"
            f'  "time_slot": "{time_slot}",\n'
            '  "title": "string (name of the fresh alternative attraction/stop)",\n'
            '  "description": "string (practical, engaging overview)",\n'
            '  "location": "string (neighborhood or landmark name)",\n'
            '  "cost_estimate": "string (ALWAYS in USD, e.g. Free, $15, $25 — NEVER use €, £, ¥, or ₹)",\n'
            '  "travel_tips": "string (pro tip for visiting)",\n'
            '  "latitude": 35.6762,\n'
            '  "longitude": 139.6503\n'
            "}\n"
            "Crucial: Provide realistic, accurate floating-point latitude and longitude coordinates for this specific place. "
            "Ensure the replacement is exciting, realistically located in the destination, and different from the current stop.\n"
            "Do not include any markdown formatting, preamble, or notes outside the JSON."
        )

        user_content = (
            f"Destination: {_sanitize_field(destination, 200)}\n"
            f"Day Theme: {_sanitize_field(day_theme, 200)}\n"
            f"Time Slot: {_sanitize_field(time_slot, 50)}\n"
            f"Current Activity to Replace: {_sanitize_field(current_title, 200)} - {_sanitize_field(current_activity.get('location', ''), 200)}\n"
            f"Budget Tier: {_sanitize_field(budget, 50)}\n"
            f"Traveler Interests: {_sanitize_field(interests_str, 500)}\n"
            f"Please generate a unique, high-quality replacement stop."
        )

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            temperature=0.8,
            response_format={"type": "json_object"},
        )

        parsed = json.loads(response.choices[0].message.content)
        parsed["time_slot"] = time_slot
        return Activity(**parsed)



groq_service = GroqItineraryService()
