"""
Extracts raw text from a PDF file, page by page.
Kept separate from chunking so it can be unit-tested independently
and swapped for an OCR-based loader later for scanned reports.
"""
from io import BytesIO

from pypdf import PdfReader
from fastapi import HTTPException, status


def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(BytesIO(file_bytes))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not read PDF: {e}",
        )

    if len(reader.pages) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="PDF has no pages")

    pages_text = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        pages_text.append(f"[Page {i + 1}]\n{text.strip()}")

    full_text = "\n\n".join(pages_text).strip()

    if not full_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No extractable text found in PDF (it may be a scanned image without OCR).",
        )

    return full_text
