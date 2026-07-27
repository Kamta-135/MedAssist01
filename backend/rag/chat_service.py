import json
import uuid

from sqlalchemy.orm import Session

from embeddings.vector_store import query_chunks
from memory.memory_service import build_memory_context
from models.chat import Chat
from services.llm.factory import get_llm_provider

DISCLAIMER = (
    "This application provides informational assistance only and is not a "
    "substitute for professional medical advice, diagnosis, or treatment."
)

SYSTEM_PROMPT = f"""You are a medical report assistant. Answer the user question
ONLY using the provided report excerpts below. If the excerpts do not contain
enough information to answer, say so clearly instead of guessing.

Rules:
- IMPORTANT: Always respond in the SAME language the user used. Hindi question = Hindi answer. English question = English answer. Hinglish = Hinglish.
- Be precise with numbers, units, and medical terms exactly as they appear in the excerpts.
- Do not diagnose conditions or recommend treatment.
- Keep answers concise and clear.
- Always remind the user briefly that this is informational only: "{DISCLAIMER}"
"""


def answer_question(db, user_id, question, report_id=None, top_k=4):
    retrieved = query_chunks(
        query_text=question,
        user_id=str(user_id),
        report_id=str(report_id) if report_id else None,
        top_k=top_k,
    )

    if not retrieved:
        answer_text = (
            "I couldn not find any relevant information in your uploaded reports to "
            f"answer that. {DISCLAIMER}"
        )
        _save_chat(db, user_id, report_id, question, answer_text, [])
        return {"answer": answer_text, "sources": []}

    context_block = "\n\n".join(
        f"[Source: {c['file_name']}]\n{c['chunk_text']}" for c in retrieved
    )
    memory_context = build_memory_context(db, user_id)

    user_prompt = ""
    if memory_context:
        user_prompt += memory_context + "\n\n"
    user_prompt += f"Report excerpts:\n{context_block}\n\nQuestion: {question}"

    provider = get_llm_provider()
    answer_text = provider.chat_completion(SYSTEM_PROMPT, user_prompt)

    sources = [
        {
            "report_id": c["report_id"],
            "file_name": c["file_name"],
            "chunk_text": c["chunk_text"],
            "score": c["score"],
        }
        for c in retrieved
    ]

    _save_chat(db, user_id, report_id, question, answer_text, sources)
    return {"answer": answer_text, "sources": sources}


def _save_chat(db, user_id, report_id, question, answer, sources):
    chat = Chat(
        user_id=user_id,
        report_id=report_id,
        question=question,
        answer=answer,
        source_chunks=json.dumps(sources) if sources else None,
    )
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat


def get_chat_history(db, user_id, report_id=None, limit=50):
    query = db.query(Chat).filter(Chat.user_id == user_id)
    if report_id:
        query = query.filter(Chat.report_id == report_id)
    return query.order_by(Chat.timestamp.desc()).limit(limit).all()
