import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.core.db import get_db
from app.models.base import Base
from app.models.models import User
from app.core.security import get_password_hash

# Define temporary test SQLite database URL
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_smartbiz.db"

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Re-create all tables in test database
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

# Override the database dependency in FastAPI app
app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def clean_db():
    """Fixture to ensure the database is clean before each test runs."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield

def test_register_user_success():
    """Verify standard registration works with valid role."""
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Smith", "email": "alice@example.com", "password": "alicepassword", "role": "Manager"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Alice Smith"
    assert data["email"] == "alice@example.com"
    assert data["role"] == "Manager"
    assert "id" in data

def test_register_invalid_role():
    """Verify registration fails for unsupported role."""
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Smith", "email": "alice@example.com", "password": "alicepassword", "role": "Developer"}
    )
    assert response.status_code == 400
    assert "Invalid role" in response.json()["detail"]

def test_register_duplicate_email():
    """Verify system blocks registering duplicate emails."""
    client.post(
        "/api/auth/register",
        json={"name": "Alice Smith", "email": "alice@example.com", "password": "alicepassword", "role": "Manager"}
    )
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Two", "email": "alice@example.com", "password": "alicepassword2", "role": "Manager"}
    )
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"]

def test_login_success():
    """Verify that credentials check and token issuance work."""
    # Register first
    client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "password123", "role": "Admin"}
    )
    
    # Login via JSON
    response = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["role"] == "Admin"

def test_login_invalid_credentials():
    """Verify that wrong password fails."""
    client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "password123", "role": "Admin"}
    )
    
    response = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]

def test_get_current_user_profile():
    """Verify that using the JWT allows retrieving /me."""
    client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "password123", "role": "Admin"}
    )
    
    login_response = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "password123"}
    )
    token = login_response.json()["access_token"]
    
    # Request profile
    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Alice"
    assert data["email"] == "alice@example.com"
    assert data["role"] == "Admin"


def test_customers_summary_requires_auth():
    """Verify /api/customers/summary rejects unauthenticated requests."""
    response = client.get("/api/customers/summary")
    assert response.status_code == 401


def test_customers_summary_aggregates_all_customers():
    """Verify /api/customers/summary aggregates over ALL customers (>100), uses ML models, and builds monthly_revenue from Sale dates."""
    from datetime import date
    from decimal import Decimal
    from app.models.models import Customer, Sale
    from app.services.ml_services import ml_service

    client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "password123", "role": "Admin"}
    )
    token = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "password123"}
    ).json()["access_token"]

    db = TestingSessionLocal()
    try:
        # Insert 120 customers spanning different profiles so >100 limit is tested
        categories = ["Laptop & Accessory", "Mobile Phone", "Fashion"]
        for i in range(120):
            is_low = i % 3 == 0
            db.add(Customer(
                id=f"C-TEST-{i:04d}",
                name=f"Customer {i}",
                tenure=1 if is_low else 24,
                satisfaction_score=1 if is_low else 5,
                total_spending=Decimal("300.00") if is_low else Decimal("2500.00"),
                product_category=categories[i % len(categories)],
                warehouse_to_home=25 if is_low else 6,
                marital_status="Single" if is_low else "Married",
                num_addresses=1 if is_low else 6,
                num_devices_registered=4 if is_low else 2,
                days_since_last_order=2 if is_low else 15,
                cashback_amount=Decimal("100.00") if is_low else Decimal("280.00"),
                complain=1 if is_low else 0,
                churn=1 if (i % 5 == 0) else 0,
            ))
        db.add(Sale(customer_id="C-TEST-0000", date=date(2026, 1, 15), amount=Decimal("1000.00"), product_category="Laptop & Accessory"))
        db.add(Sale(customer_id="C-TEST-0001", date=date(2026, 2, 10), amount=Decimal("1500.00"), product_category="Mobile Phone"))
        db.commit()

        # Also fetch one customer to verify batch summary agrees with single-customer ML helpers
        sample = db.query(Customer).filter(Customer.id == "C-TEST-0000").first()
        single_seg = ml_service.predict_customer_segment(sample)
        assert single_seg.segment in {"Premium", "Regular", "Low-Value"}
    finally:
        db.close()

    res = client.get("/api/customers/summary", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()

    assert data["total_customers"] == 120
    assert data["churned_count"] == 24
    assert data["active_customers"] == 96
    assert pytest.approx(data["churn_rate"], 0.01) == 20.0

    # Segment and risk counts must each sum to total_customers
    seg = data["segment_counts"]
    risk = data["risk_counts"]
    assert sum(seg.values()) == 120
    assert set(seg.keys()) == {"Premium", "Regular", "Low-Value"}
    assert seg["Low-Value"] > 0
    assert sum(risk.values()) == 120
    assert set(risk.keys()) == {"Low", "Medium", "High"}

    # Monthly revenue built from real Sale dates
    assert data["monthly_revenue"] == [
        {"month": "2026-01", "revenue": 1000.0},
        {"month": "2026-02", "revenue": 1500.0},
    ]
    assert data["revenue_trend_pct"] == 50.0
    assert data["forecasted_sales"] > 0
    assert sorted(data["categories"]) == sorted(["Laptop & Accessory", "Mobile Phone", "Fashion"])

    # Verify category filter works
    res_cat = client.get(
        "/api/customers/summary?product_category=Fashion",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res_cat.status_code == 200
    cat_data = res_cat.json()
    assert cat_data["total_customers"] == 40
    assert sum(cat_data["segment_counts"].values()) == 40
    assert sum(cat_data["risk_counts"].values()) == 40

