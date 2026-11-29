import os
import time
import logging
from collections import defaultdict
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import itineraries, chat

logger = logging.getLogger("travel_app")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

# Determine environment — default to production for safety
_IS_PRODUCTION = settings.APP_ENV.lower() not in ("development", "dev", "local")

# In-memory sliding window rate limiter (Point 16: Rate Limit Bypass & DoS)
# Strict rate limiting on expensive AI endpoints (/api/v1/itineraries/generate, /api/v1/chat/message)
RATE_LIMIT_WINDOW = 60.0
AI_RATE_LIMIT_MAX = 40       # 40 AI generations / chat completions per minute per IP (supports 60-90 day chunked trips)
GENERAL_RATE_LIMIT_MAX = 100 # 100 general reads per minute per IP
_ip_request_history = defaultdict(list)
_ip_ai_request_history = defaultdict(list)

# Max request payload size: 1 MB (Point 23: API Gateways payload limits)
MAX_CONTENT_LENGTH = 1024 * 1024

app = FastAPI(
    title="Personalized Travel Itinerary Planner API",
    description="Backend API for AI-powered personalized travel itinerary generation, chat concierge, editing, and sharing.",
    version="0.2.1",
    # Disable interactive docs in production to reduce attack surface
    docs_url=None if _IS_PRODUCTION else "/docs",
    redoc_url=None if _IS_PRODUCTION else "/redoc",
    openapi_url=None if _IS_PRODUCTION else "/openapi.json",
)

# Domain 1, 3, 7: Security Headers & Rate Limiting Middleware (Points 2, 16, 81, 82, 83)
@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    # Handle CORS preflight OPTIONS requests immediately
    if request.method == "OPTIONS":
        return await call_next(request)

    # Enforce payload size limits on POST / PUT / PATCH
    if request.method in ["POST", "PUT", "PATCH"]:
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > MAX_CONTENT_LENGTH:
            return JSONResponse(
                status_code=413,
                content={"detail": "Payload Too Large: maximum allowed size is 1MB."}
            )

    # Per-IP Rate Limiting for API routes
    if request.url.path.startswith("/api/"):
        client_ip = request.client.host if request.client else "unknown"
        # Support X-Forwarded-For if behind a reverse proxy/Vercel
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()

        now = time.time()
        
        # 1. Tier 1: AI generation endpoints rate limit
        if any(ai_path in request.url.path for ai_path in ["/itineraries/generate", "/chat/message", "/swap-activity"]):
            ai_recent = [t for t in _ip_ai_request_history[client_ip] if now - t < RATE_LIMIT_WINDOW]
            if len(ai_recent) >= AI_RATE_LIMIT_MAX:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "AI Rate limit reached (max 10 requests per minute). Please pause a moment before generating again."}
                )
            ai_recent.append(now)
            _ip_ai_request_history[client_ip] = ai_recent

        # 2. Tier 2: General API route limit
        recent = [t for t in _ip_request_history[client_ip] if now - t < RATE_LIMIT_WINDOW]
        if len(recent) >= GENERAL_RATE_LIMIT_MAX:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please slow down and try again later."}
            )
        recent.append(now)
        _ip_request_history[client_ip] = recent

    response: Response = await call_next(request)

    # Inject Essential Security Headers (Points 81, 82, 83)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(self), camera=(), microphone=()"
    response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload"
    response.headers["Content-Security-Policy"] = (
        "default-src 'none'; "
        "frame-ancestors 'none';"
    )
    # Prevent caching of API responses
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        response.headers["Pragma"] = "no-cache"
    return response

# Centralized Safe Exception Handler (Point 9: Error Handling - no stack traces leaked)
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception on {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please try again or contact support."}
    )

# CORS setup (Point 20: CORS Misconfiguration Defense)
# Restrict to verified official domains and local dev environments
# Uses origin regex pattern to safely allow all Vercel deployment preview links while blocking arbitrary domains
CORS_ORIGIN_REGEX = r"^https:\/\/wanderplan-[a-z0-9\-]+\.vercel\.app$"
ALLOWED_EXPLICIT_ORIGINS = [
    "https://wanderplan-travel-planner-six.vercel.app",
]
if not _IS_PRODUCTION:
    ALLOWED_EXPLICIT_ORIGINS.extend([
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ])

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_EXPLICIT_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Requested-With", "Accept"],
)

# Include routers
app.include_router(itineraries.router)
app.include_router(chat.router)

# Direct alias for /api/swap-activity as requested in prompt
@app.post("/api/swap-activity")
def swap_activity_direct(req: itineraries.SwapActivityRequest):
    return itineraries.swap_activity_endpoint(req)


@app.get("/", tags=["Root"])
def root():
    return {
        "status": "online",
        "service": "Personalized Travel Itinerary Planner API",
    }


@app.get("/api/v1/health", tags=["Health"])
def health_check():
    # Never leak environment details in production
    return {
        "status": "healthy",
        "service": "travel-itinerary-backend"
    }


# Liveness and Readiness Probes (Point 48: Health Checks)
@app.get("/healthz", tags=["Health"])
def liveness():
    return {"status": "ok"}


@app.get("/readyz", tags=["Health"])
def readiness():
    is_ready = bool(settings.GROQ_API_KEY)
    # Only expose detailed config status in non-production environments
    if _IS_PRODUCTION:
        return {"status": "ready" if is_ready else "degraded"}
    return {
        "status": "ready" if is_ready else "degraded",
        "groq_configured": bool(settings.GROQ_API_KEY),
        "supabase_configured": bool(settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY),
    }
