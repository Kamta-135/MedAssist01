"""
Wraps ChromaDB so the rest of the app never talks to the client directly.
Each report gets its own `chroma_namespace` (a metadata field, not a separate
collection) so we can do per-report OR per-user-wide retrieval with one collection.
"""
import uuid

import chromadb
from chromadb.config import Settings as ChromaSettings

from config import settings
from services.llm.factory import get_llm_provider

_client = None


def get_chroma_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIR,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def get_collection():
    client = get_chroma_client()
    return client.get_or_create_collection(name=settings.CHROMA_COLLECTION_NAME)


def add_chunks(
    chunks: list[str],
    user_id: str,
    report_id: str,
    file_name: str,
    chroma_namespace: str,
) -> None:
    """Embeds and stores chunks for a single report."""
    if not chunks:
        return

    provider = get_llm_provider()
    embeddings = provider.embed_texts(chunks)

    collection = get_collection()
    ids = [str(uuid.uuid4()) for _ in chunks]
    metadatas = [
        {
            "user_id": user_id,
            "report_id": report_id,
            "file_name": file_name,
            "chroma_namespace": chroma_namespace,
            "chunk_index": i,
        }
        for i in range(len(chunks))
    ]

    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )


def query_chunks(
    query_text: str,
    user_id: str,
    report_id: str | None = None,
    top_k: int = 4,
) -> list[dict]:
    """
    Retrieves the top_k most relevant chunks for a query.
    Always scoped to user_id; optionally further scoped to a single report_id.
    """
    provider = get_llm_provider()
    query_embedding = provider.embed_query(query_text)

    where_filter: dict = {"user_id": user_id}
    if report_id:
        where_filter = {"$and": [{"user_id": user_id}, {"report_id": report_id}]}

    collection = get_collection()
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where_filter,
    )

    output = []
    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for doc, meta, dist in zip(documents, metadatas, distances):
        output.append(
            {
                "chunk_text": doc,
                "report_id": meta.get("report_id"),
                "file_name": meta.get("file_name"),
                # Convert distance to a rough similarity score (0-1, higher = more relevant)
                "score": max(0.0, 1.0 - dist),
            }
        )

    return output


def delete_report_chunks(report_id: str) -> None:
    collection = get_collection()
    collection.delete(where={"report_id": report_id})
