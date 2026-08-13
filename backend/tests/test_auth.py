import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_health_check():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_register_and_login():
    email = "new_test_user@example.com"
    password = "securepassword123"

    # Register
    reg_res = client.post("/auth/register", json={
        "name": "Test Candidate",
        "email": email,
        "password": password,
        "role": "student"
    })
    assert reg_res.status_code == 201
    data = reg_res.json()
    assert "access_token" in data
    assert data["user"]["email"] == email
    assert data["user"]["role"] == "student"

    # Login
    login_res = client.post("/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert "access_token" in login_data

def test_invalid_login():
    res = client.post("/auth/login", json={
        "email": "nonexistent@example.com",
        "password": "wrongpassword"
    })
    assert res.status_code == 401


def test_register_rejects_numeric_only_email_local_part():
    res = client.post("/auth/register", json={
        "name": "Numeric Email User",
        "email": "12345@gmail.com",
        "password": "securepassword123",
        "role": "student"
    })
    assert res.status_code == 422
    assert "numbers only" in res.json()["detail"]


def test_register_accepts_alphanumeric_email_local_part():
    res = client.post("/auth/register", json={
        "name": "Alnum Email User",
        "email": "john99@gmail.com",
        "password": "securepassword123",
        "role": "student"
    })
    assert res.status_code == 201
