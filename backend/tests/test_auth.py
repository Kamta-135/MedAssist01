def test_register_user(client):
    res = client.post(
        "/api/v1/auth/register",
        json={"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"},
    )
    assert res.status_code == 201
    data = res.json()
    assert data["email"] == "jane@example.com"
    assert data["role"] == "user"
    assert "password" not in data
    assert "password_hash" not in data


def test_register_duplicate_email_fails(client):
    payload = {"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"}
    client.post("/api/v1/auth/register", json=payload)
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 409


def test_login_success(client):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"},
    )
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "jane@example.com", "password": "strongpassword123"},
    )
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert "refresh_token" in data


def test_login_wrong_password_fails(client):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"},
    )
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "jane@example.com", "password": "wrongpassword"},
    )
    assert res.status_code == 401


def test_get_me_requires_auth(client):
    res = client.get("/api/v1/auth/me")
    assert res.status_code == 401


def test_get_me_with_valid_token(client):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"},
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "jane@example.com", "password": "strongpassword123"},
    )
    token = login_res.json()["access_token"]
    res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["email"] == "jane@example.com"


def test_refresh_token_flow(client):
    client.post(
        "/api/v1/auth/register",
        json={"name": "Jane Doe", "email": "jane@example.com", "password": "strongpassword123"},
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "jane@example.com", "password": "strongpassword123"},
    )
    refresh_token = login_res.json()["refresh_token"]
    res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert res.status_code == 200
    assert "access_token" in res.json()
