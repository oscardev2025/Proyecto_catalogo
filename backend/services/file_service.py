import os
import uuid
from fastapi import UploadFile, HTTPException
from config import settings

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE = settings.MAX_FILE_SIZE_MB * 1024 * 1024  # bytes

async def save_image(file: UploadFile, subfolder: str = "productos") -> str:
    """Validate and save an image. Returns the relative URL."""

    # Validate MIME type
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400, 
            detail="Invalid format. Use JPG, PNG or WebP."
        )

    # Read content and validate size
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(
            status_code=400, 
            detail=f"File exceeds {settings.MAX_FILE_SIZE_MB}MB."
        )

    # Generate unique filename
    ext = file.filename.rsplit(".", 1)[-1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"

    # Create directory if it doesn't exist
    dir_path = os.path.join(settings.UPLOAD_DIR, subfolder)
    os.makedirs(dir_path, exist_ok=True)

    # Save file
    file_path = os.path.join(dir_path, filename)
    with open(file_path, "wb") as f:
        f.write(content)

    # Return relative URL for static serving
    return f"/{settings.UPLOAD_DIR}/{subfolder}/{filename}"

def delete_image(url: str) -> None:
    """Delete the file from disk given its relative URL."""
    # Remove leading slash to make it a valid local path
    path = url.lstrip("/")
    if os.path.exists(path):
        try:
            os.remove(path)
        except OSError:
            # Optionally log errors during deletion
            pass
