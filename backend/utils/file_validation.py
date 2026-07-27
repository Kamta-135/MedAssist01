from fastapi import HTTPException, UploadFile, status

from config import settings

ALLOWED_CONTENT_TYPES = {"application/pdf"}


def validate_pdf_upload(file: UploadFile) -> None:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are supported.",
        )

    # Peek size without fully consuming the stream's position for the real read later
    file.file.seek(0, 2)  # seek to end
    size_mb = file.file.tell() / (1024 * 1024)
    file.file.seek(0)  # reset for actual read

    if size_mb > settings.MAX_UPLOAD_SIZE_MB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Max allowed size is {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )
