from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date, timedelta
from decimal import Decimal
import random

from app.core.db import get_db
from app.core.auth import require_authenticated, require_manager
from app.models.models import Customer, Sale, Transaction, Prediction, Recommendation
from app.schemas.schemas import CustomerResponse, CustomerBase, CustomerSummaryResponse
from app.services.ml_services import ml_service

router = APIRouter(prefix="/customers", tags=["Customer Management"])

@router.get("/", response_model=List[CustomerResponse])
def list_customers(
    skip: int = 0,
    limit: int = 100,
    product_category: Optional[str] = None,
    churn_only: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user = Depends(require_authenticated)
):
    """Lists customer profiles, with optional filtering by product category and churn status."""
    query = db.query(Customer)
    if product_category:
        query = query.filter(Customer.product_category == product_category)
    if churn_only is not None:
        query = query.filter(Customer.churn == (1 if churn_only else 0))
        
    return query.offset(skip).limit(limit).all()

@router.get("/summary", response_model=CustomerSummaryResponse)
def get_customers_summary(
    product_category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(require_authenticated)
):
    """
    Aggregates dashboard KPIs, K-Means segmentation counts, batch churn risk counts,
    monthly revenue from Sale dates, and category-aggregated forecast over ALL customers
    (optionally filtered by product_category).
    """
    categories = sorted(
        cat for (cat,) in db.query(Customer.product_category).distinct().all() if cat
    )

    cust_query = db.query(Customer)
    sales_query = db.query(Sale)
    if product_category:
        cust_query = cust_query.filter(Customer.product_category == product_category)
        sales_query = sales_query.filter(Sale.product_category == product_category)

    customers = cust_query.all()
    total_customers = len(customers)
    total_spending = round(sum(float(c.total_spending or 0.0) for c in customers), 2)
    churned_count = sum(1 for c in customers if c.churn == 1)
    active_customers = total_customers - churned_count
    churn_rate = round((churned_count / total_customers) * 100.0, 2) if total_customers > 0 else 0.0

    # Batch ML inference (ONE batch call each, matching single-customer & simulator logic)
    segment_counts = ml_service.predict_segment_counts_batch(customers)
    risk_counts = ml_service.predict_churn_risk_counts_batch(customers)

    # Monthly revenue built from real Sale dates
    sales = sales_query.all()
    monthly_totals = {}
    sale_customer_ids = set()
    for s in sales:
        sale_customer_ids.add(s.customer_id)
        if s.date:
            month_key = s.date.strftime("%Y-%m")
            monthly_totals[month_key] = monthly_totals.get(month_key, 0.0) + float(s.amount or 0.0)

    monthly_revenue = [
        {"month": m, "revenue": round(monthly_totals[m], 2)}
        for m in sorted(monthly_totals.keys())
    ]
    monthly_revenue_customer_count = len(sale_customer_ids)
    monthly_revenue_is_partial_sample = (
        total_customers > 0 and monthly_revenue_customer_count < total_customers
    )

    # Compute MoM trend from last two complete-ish months when at least 2 months exist.
    # If there are >= 4 months and the dataset has partial edge months, use the two latest
    # full months (indices -3 and -2); otherwise use the last two available months.
    revenue_trend_pct = None
    if len(monthly_revenue) >= 4:
        prev_rev = monthly_revenue[-3]["revenue"]
        last_rev = monthly_revenue[-2]["revenue"]
        if prev_rev > 0:
            revenue_trend_pct = round(((last_rev - prev_rev) / prev_rev) * 100.0, 1)
    elif len(monthly_revenue) >= 2:
        prev_rev = monthly_revenue[-2]["revenue"]
        last_rev = monthly_revenue[-1]["revenue"]
        if prev_rev > 0:
            revenue_trend_pct = round(((last_rev - prev_rev) / prev_rev) * 100.0, 1)

    # Illustrative synthetic forecast over the SAME customer population
    forecast_categories = [product_category] if product_category else sorted(
        {c.product_category for c in customers if c.product_category}
    )
    forecasted_sales = 0.0
    if forecast_categories:
        for cat in forecast_categories:
            res = ml_service.predict_sales_forecast(cat, db)
            forecasted_sales += float(res.expected_sales_value)
    forecasted_sales = round(forecasted_sales, 2)

    if total_spending > 0:
        diff_pct = (forecasted_sales - total_spending) / total_spending
        if diff_pct > 0.05:
            forecast_trend = "Upward"
        elif diff_pct < -0.05:
            forecast_trend = "Downward"
        else:
            forecast_trend = "Stable"
    else:
        forecast_trend = "Stable"

    return CustomerSummaryResponse(
        total_customers=total_customers,
        total_spending=total_spending,
        churned_count=churned_count,
        churn_rate=churn_rate,
        active_customers=active_customers,
        segment_counts=segment_counts,
        risk_counts=risk_counts,
        monthly_revenue=monthly_revenue,
        monthly_revenue_customer_count=monthly_revenue_customer_count,
        monthly_revenue_is_partial_sample=monthly_revenue_is_partial_sample,
        revenue_trend_pct=revenue_trend_pct,
        forecasted_sales=forecasted_sales,
        forecast_trend=forecast_trend,
        categories=categories,
    )

@router.get("/{customer_id}", response_model=dict)
def get_customer_details(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(require_authenticated)
):
    """Retrieves full details of a specific customer, including prediction history and recommendations."""
    customer = db.query(Customer).filter(Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {customer_id} not found."
        )
        
    from app.schemas.schemas import PredictionResponse, RecommendationResponse, SaleResponse
    
    predictions = db.query(Prediction).filter(Prediction.customer_id == customer_id).order_by(Prediction.created_at.desc()).all()
    recommendations = db.query(Recommendation).filter(Recommendation.customer_id == customer_id).order_by(Recommendation.created_at.desc()).all()
    sales = db.query(Sale).filter(Sale.customer_id == customer_id).all()
    
    return {
        "customer": CustomerResponse.model_validate(customer),
        "predictions": [PredictionResponse.model_validate(p) for p in predictions],
        "recommendations": [RecommendationResponse.model_validate(r) for r in recommendations],
        "sales": [SaleResponse.model_validate(s) for s in sales]
    }

@router.post("/", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(
    customer_in: CustomerBase,
    db: Session = Depends(get_db),
    current_user = Depends(require_manager)
):
    """Manually inserts a new customer profile. Restricted to Manager/Admin roles."""
    existing = db.query(Customer).filter(Customer.id == customer_in.id).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Customer with ID {customer_in.id} already exists."
        )
        
    db_customer = Customer(**customer_in.model_dump())
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer

@router.post("/seed", status_code=status.HTTP_200_OK)
def seed_db_endpoint(
    db: Session = Depends(get_db),
    current_user = Depends(require_manager)
):
    """
    Clears existing customer/sales/transaction tables and seeds them with 
    records loaded directly from the real Kaggle customer churn dataset.
    """
    from app.core.seed import seed_database
    try:
        seed_database()
        return {
            "status": "success",
            "message": "Successfully seeded database using the real Kaggle customer churn dataset."
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database seeding failed: {str(e)}"
        )
