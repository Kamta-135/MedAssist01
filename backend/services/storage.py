"""
Storage abstraction layer.
Today: writes to local disk. Tomorrow: swap LOCAL_STORAGE for an S3Storage
implementing the same interface -- no route or service code changes needed.
"""
import os
import uuid
from abc import ABC, abstractmethod

from fastapi import UploadFile

from config import settings


class BaseStorage(ABC):
    @abstractmethod
    def save(self, user_id: str, file: UploadFile) -> str:
        """Saves the file and returns a path/key that can be used to retrieve it later."""
        raise NotImplementedError

    @abstractmethod
    def read_bytes(self, path: str) -> bytes:
        raise NotImplementedError

    @abstractmethod
    def delete(self, path: str) -> None:
        raise NotImplementedError


class LocalStorage(BaseStorage):
    def __init__(self):
        self.base_dir = settings.LOCAL_STORAGE_DIR
        os.makedirs(self.base_dir, exist_ok=True)

    def save(self, user_id: str, file: UploadFile) -> str:
        user_dir = os.path.join(self.base_dir, user_id)
        os.makedirs(user_dir, exist_ok=True)

        safe_name = f"{uuid.uuid4()}_{os.path.basename(file.filename)}"
        full_path = os.path.join(user_dir, safe_name)

        with open(full_path, "wb") as f:
            f.write(file.file.read())

        return full_path

    def read_bytes(self, path: str) -> bytes:
        with open(path, "rb") as f:
            return f.read()

    def delete(self, path: str) -> None:
        if os.path.exists(path):
            os.remove(path)


def get_storage() -> BaseStorage:
    if settings.STORAGE_BACKEND == "local":
        return LocalStorage()
    raise ValueError(f"Unsupported STORAGE_BACKEND: {settings.STORAGE_BACKEND}. Add an S3Storage impl to enable 's3'.")
