import uuid

from sqlalchemy.orm import Session

from models.memory import Memory


def save_memory(db: Session, user_id: uuid.UUID, memory_text: str, memory_type: str = "fact") -> Memory:
    memory = Memory(user_id=user_id, memory_text=memory_text, memory_type=memory_type)
    db.add(memory)
    db.commit()
    db.refresh(memory)
    return memory


def get_recent_memories(db: Session, user_id: uuid.UUID, limit: int = 10) -> list[Memory]:
    return (
        db.query(Memory)
        .filter(Memory.user_id == user_id)
        .order_by(Memory.created_at.desc())
        .limit(limit)
        .all()
    )


def build_memory_context(db: Session, user_id: uuid.UUID, limit: int = 10) -> str:
    """Formats recent memories into a short text block to prepend to chat prompts."""
    memories = get_recent_memories(db, user_id, limit)
    if not memories:
        return ""
    lines = [f"- {m.memory_text}" for m in reversed(memories)]
    return "Known context about this user from previous interactions:\n" + "\n".join(lines)
