import io
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from auth.dependencies import get_current_user
from database.session import get_db
from models.user import User
from rag.chat_service import DISCLAIMER, SYSTEM_PROMPT
from services.llm.factory import get_llm_provider

router = APIRouter(prefix="/image", tags=["Image OCR"])
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/jpg", "image/webp"}

@router.post("/explain")
async def explain_image(
    file: UploadFile = File(...),
    question: str = "Please explain everything written in this medical report in simple language.",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, or WEBP images are supported.")
    try:
        import pytesseract
        from PIL import Image
    except ImportError:
        raise HTTPException(status_code=501, detail="OCR libraries not installed.")
    image_bytes = await file.read()
    try:
        image = Image.open(io.BytesIO(image_bytes))
        image = image.convert("L")
        extracted_text = pytesseract.image_to_string(image, lang="eng")
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not read image: {e}")
    if not extracted_text.strip():
        raise HTTPException(status_code=422, detail="No text found in image. Please upload a clearer photo.")
    provider = get_llm_provider()
    user_prompt = f"Medical report text (extracted from image):\n\n{extracted_text}\n\nQuestion: {question}"
    answer = provider.chat_completion(SYSTEM_PROMPT, user_prompt)
    return {"extracted_text": extracted_text, "answer": answer, "disclaimer": DISCLAIMER}
