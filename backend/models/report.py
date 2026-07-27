import uuid

from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database.session import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(512), nullable=False)
    file_path = Column(String(1024), nullable=False)
    # chroma_collection_id ties this report's chunks to a filterable namespace in the vector store
    chroma_namespace = Column(String(255), nullable=False)
    upload_date = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="reports")
    chats = relationship("Chat", back_populates="report", cascade="all, delete-orphan")
