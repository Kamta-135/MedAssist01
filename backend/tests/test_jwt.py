import pytest

from auth.jwt_handler import TokenError, create_access_token, create_refresh_token, decode_token
from auth.security import hash_password, verify_password


def test_password_hash_and_verify():
    hashed = hash_password("mypassword123")
    assert hashed != "mypassword123"
    assert verify_password("mypassword123", hashed) is True
    assert verify_password("wrongpassword", hashed) is False


def test_access_token_roundtrip():
    token = create_access_token("user-123")
    subject = decode_token(token, expected_type="access")
    assert subject == "user-123"


def test_refresh_token_roundtrip():
    token = create_refresh_token("user-456")
    subject = decode_token(token, expected_type="refresh")
    assert subject == "user-456"


def test_access_token_rejected_as_refresh():
    token = create_access_token("user-123")
    with pytest.raises(TokenError):
        decode_token(token, expected_type="refresh")


def test_garbage_token_rejected():
    with pytest.raises(TokenError):
        decode_token("not-a-real-token", expected_type="access")
