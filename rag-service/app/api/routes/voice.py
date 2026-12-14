from __future__ import annotations

import asyncio
import logging
import time
from collections import defaultdict
from typing import Annotated

import httpx
from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

_GROQ_WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions"
_WHISPER_MODEL = "whisper-large-v3"
_MAX_BYTES = 25 * 1024 * 1024  # 25 MB Groq hard limit

# ── Audio format validation ────────────────────────────────────────────────────
# Allowed content-type values reported by the browser MediaRecorder / file picker.
_ALLOWED_AUDIO_TYPES = frozenset({
    "audio/webm", "audio/webm;codecs=opus",
    "audio/ogg", "audio/ogg;codecs=opus",
    "audio/mp4", "audio/x-m4a", "audio/m4a",
    "audio/wav", "audio/wave", "audio/x-wav",
    "audio/mpeg", "audio/mp3",
    "audio/flac",
})

# Magic-byte signatures for supported audio containers.
# Checked against the first 12 bytes of the upload.
_MAGIC_WEBM = b"\x1a\x45\xdf\xa3"     # EBML / WebM / Matroska
_MAGIC_OGG  = b"OggS"
_MAGIC_RIFF = b"RIFF"                  # WAV (RIFF....WAVE)
_MAGIC_MP4_OFFSET = 4                  # MP4/M4A: bytes 4–7 are b"ftyp"
_MAGIC_FLAC = b"fLaC"
_MAGIC_ID3  = b"ID3"                   # MP3 with ID3 tag
_MAGIC_MP3  = b"\xff\xfb"             # Raw MP3 frame sync


def _sniff_audio(data: bytes) -> bool:
    """Return True if the first bytes match a known safe audio format."""
    if len(data) < 12:
        return False
    if data[:4] == _MAGIC_WEBM:
        return True
    if data[:4] == _MAGIC_OGG:
        return True
    if data[:4] == _MAGIC_RIFF and data[8:12] == b"WAVE":
        return True
    if data[_MAGIC_MP4_OFFSET : _MAGIC_MP4_OFFSET + 4] == b"ftyp":
        return True
    if data[:4] == _MAGIC_FLAC:
        return True
    if data[:3] == _MAGIC_ID3:
        return True
    if data[:2] == _MAGIC_MP3:
        return True
    return False


# ── Per-IP rate limiting (10 transcription requests per minute) ───────────────
_VOICE_RATE_LIMIT  = 10
_VOICE_RATE_WINDOW = 60.0  # seconds
_voice_requests: dict[str, list[float]] = defaultdict(list)
_voice_lock = asyncio.Lock()


async def _check_rate_limit(ip: str) -> bool:
    now = time.monotonic()
    async with _voice_lock:
        ts = _voice_requests[ip]
        _voice_requests[ip] = [t for t in ts if now - t < _VOICE_RATE_WINDOW]
        if len(_voice_requests[ip]) >= _VOICE_RATE_LIMIT:
            return False
        _voice_requests[ip].append(now)
        return True


class TranscriptResponse(BaseModel):
    transcript: str
    language: str


@router.post("/transcribe", response_model=TranscriptResponse)
async def transcribe(
    request: Request,
    audio: Annotated[
        UploadFile,
        File(description="Audio recording (webm / wav / mp4 — max 25 MB)"),
    ],
) -> TranscriptResponse:
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="GROQ_API_KEY not configured")

    # ── Rate limit ────────────────────────────────────────────────────────────
    client_ip = request.client.host if request.client else "unknown"
    if not await _check_rate_limit(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Too many transcription requests. Please wait a minute and try again.",
        )

    data = await audio.read()
    if len(data) > _MAX_BYTES:
        raise HTTPException(status_code=413, detail="Audio exceeds the 25 MB limit")

    # ── Content-type validation ───────────────────────────────────────────────
    declared_type = (audio.content_type or "").split(";")[0].strip().lower()
    if declared_type and declared_type not in _ALLOWED_AUDIO_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported audio format: {declared_type!r}. "
                   "Please upload WebM, WAV, MP4, OGG, MP3, or FLAC.",
        )

    # ── Magic-byte validation (defense against MIME type spoofing) ────────────
    if not _sniff_audio(data):
        raise HTTPException(
            status_code=415,
            detail="File does not appear to be a valid audio file.",
        )

    filename = audio.filename or "recording.webm"
    content_type = audio.content_type or "audio/webm"

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                _GROQ_WHISPER_URL,
                headers={"Authorization": f"Bearer {settings.GROQ_API_KEY}"},
                files={"file": (filename, data, content_type)},
                data={"model": _WHISPER_MODEL, "response_format": "verbose_json"},
            )
            resp.raise_for_status()
    except httpx.HTTPStatusError as exc:
        logger.error("Whisper %s: %s", exc.response.status_code, exc.response.text[:200])
        raise HTTPException(status_code=502, detail="Transcription service error")
    except httpx.RequestError as exc:
        logger.error("Whisper request failed: %s", exc)
        raise HTTPException(status_code=502, detail="Transcription service unreachable")

    body = resp.json()
    transcript = body.get("text", "").strip()
    language = body.get("language", "unknown")
    logger.info(
        "Transcribed %d bytes → %d chars [lang=%s] from %s",
        len(data), len(transcript), language, client_ip,
    )
    return TranscriptResponse(transcript=transcript, language=language)
