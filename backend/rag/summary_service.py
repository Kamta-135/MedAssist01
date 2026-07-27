"""
Generates a structured summary of a report: key findings, important values,
abnormal values, and a plain-language explanation. Pulls all chunks for the
report from ChromaDB (not just top-k) since a summary needs full coverage.
"""
import json
import uuid

from fastapi import HTTPException, status

from config import settings
from embeddings.vector_store import get_collection
from services.llm.factory import get_llm_provider

SUMMARY_SYSTEM_PROMPT = """You are a medical report summarizer. Given report excerpts,
produce a summary as STRICT JSON only, no markdown, no preamble, matching exactly this shape:

{
  "key_findings": ["..."],
  "important_values": ["..."],
  "abnormal_values": ["..."],
  "plain_language_explanation": "..."
}

Rules:
- key_findings: short bullet-style strings of the main points in the report.
- important_values: notable lab values/measurements with their units, as they appear in the text.
- abnormal_values: only values flagged as outside normal range in the text, or empty list if none.
- plain_language_explanation: 3-5 sentences explaining the report in simple, non-technical language.
- Do not diagnose or recommend treatment.
- If information is insufficient, return empty lists/strings rather than guessing.
"""


def generate_report_summary(user_id: uuid.UUID, report_id: uuid.UUID) -> dict:
    collection = get_collection()
    results = collection.get(
        where={"$and": [{"user_id": str(user_id)}, {"report_id": str(report_id)}]},
    )

    documents = results.get("documents", [])
    if not documents:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No content found for this report")

    full_context = "\n\n".join(documents)

    # Guard against extremely long reports overwhelming the prompt
    max_chars = 12000
    if len(full_context) > max_chars:
        full_context = full_context[:max_chars]

    provider = get_llm_provider()
    raw_response = provider.chat_completion(
        SUMMARY_SYSTEM_PROMPT,
        f"Report excerpts:\n{full_context}",
        temperature=0.1,
    )

    cleaned = raw_response.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()

    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI model returned an unexpected format. Please try again.",
        )

    return {
        "key_findings": parsed.get("key_findings", []),
        "important_values": parsed.get("important_values", []),
        "abnormal_values": parsed.get("abnormal_values", []),
        "plain_language_explanation": parsed.get("plain_language_explanation", ""),
    }
