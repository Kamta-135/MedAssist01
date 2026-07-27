"""
Report ingestion pipeline:
  PDF bytes -> extract text -> chunk -> embed -> store in ChromaDB
                                              -> save metadata in PostgreSQL
"""
import uuid

from fastapi import UploadFile
from sqlalchemy.orm import Session

from embeddings.vector_store import add_chunks, delete_report_chunks
from models.report import Report
from rag.pdf_loader import extract_text_from_pdf
from rag.text_chunker import chunk_text
from services.storage import get_storage
from utils.file_validation import validate_pdf_upload


def ingest_report(db: Session, user_id: uuid.UUID, file: UploadFile) -> Report:
    """
    Full pipeline for a single uploaded PDF. Raises HTTPException on any
    validation or extraction failure (handled upstream by FastAPI).
    """
    validate_pdf_upload(file)

    file_bytes = file.file.read()
    file.file.seek(0)

    storage = get_storage()
    saved_path = storage.save(str(user_id), file)

    report_id = uuid.uuid4()
    chroma_namespace = f"user_{user_id}_report_{report_id}"

    # Extract + chunk before committing the DB row, so we never save metadata
    # for a report whose content couldn't be processed.
    extracted_text = extract_text_from_pdf(file_bytes)
    chunks = chunk_text(extracted_text)

    add_chunks(
        chunks=chunks,
        user_id=str(user_id),
        report_id=str(report_id),
        file_name=file.filename,
        chroma_namespace=chroma_namespace,
    )

    report = Report(
        id=report_id,
        user_id=user_id,
        file_name=file.filename,
        file_path=saved_path,
        chroma_namespace=chroma_namespace,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return report


def delete_report(db: Session, report: Report) -> None:
    """Removes a report's vector chunks, file on disk, and DB row."""
    delete_report_chunks(str(report.id))

    storage = get_storage()
    storage.delete(report.file_path)

    db.delete(report)
    db.commit()
