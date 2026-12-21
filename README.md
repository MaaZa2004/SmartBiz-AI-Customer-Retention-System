# SmartBiz AI — Customer Retention & Decision Intelligence System

An AI-powered decision intelligence platform for e-commerce businesses. It predicts customer churn, segments customers by behavior, forecasts category-level sales, and turns those signals into concrete, prioritized retention actions.

## What it does

- **Churn Prediction** — Compares Logistic Regression, Decision Tree, and Random Forest on the Kaggle e-commerce churn dataset (preprocessing fitted on the training split only), saves comparison metrics to `backend/ml/saved_models/churn_metrics.json`, and deploys the highest-F1 model (currently Random Forest) to classify customers as Low / Medium / High risk.
- **Customer Segmentation** — K-Means clustering (`k=3`) groups customers into Premium, Regular, or Low-Value tiers using tenure, cashback amount, satisfaction score, and number of addresses.
- **Sales Forecasting (illustrative/synthetic)** — Random Forest model trained on a synthetic target (`cashback * 9.5 + tenure * 4.5 + noise`) to project illustrative category-level spend over the same customer population. Because the target is formula-generated, its R² (~0.998) is meaningless as a real forecasting metric.
- **Decision Engine** — Combines churn risk, segment, and sales trend into a weighted priority score, then outputs a specific, human-readable recommended action (e.g. "issue a 15% retention discount" vs. "include in standard newsletter campaign").
- **What-If Simulator** — Test hypothetical customer profiles against all three models without writing anything to the database.
- **Reports** — Export executive PDF and Excel reports summarizing churn rate, revenue, and high-priority recommendations.

## Architecture

```
┌─────────────┐      REST API       ┌──────────────┐      SQLAlchemy      ┌────────────┐
│   React     │ ──────────────────> │   FastAPI    │ ───────────────────> │  Database  │
│  (Vite,     │ <────────────────── │   Backend    │ <─────────────────── │ (SQLite /  │
│  Tailwind)  │      JSON / JWT     │              │                      │  MySQL)    │
└─────────────┘                     └──────┬───────┘                      └────────────┘
                                            │
                                            ▼
                                  ┌───────────────────┐
                                  │  Scikit-learn ML   │
                                  │  models (.pkl)      │
                                  │  Churn / Segment /   │
                                  │  Forecast            │
                                  └───────────────────┘
```

- **Backend**: FastAPI, SQLAlchemy 2.0, JWT authentication (role-based: Admin / Manager / Business Analyst), scikit-learn for inference
- **Frontend**: React 19, Vite, Tailwind CSS, Recharts
- **Database**: SQLite by default for local development; MySQL supported via `DATABASE_URL`
- **ML models**: trained offline on a Kaggle e-commerce churn dataset, serialized with `joblib`, loaded at API startup

## Getting started

### Prerequisites
- Python 3.12+
- Node.js 18+

### Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Copy the example environment file and fill in real values:

```bash
cp .env.example .env
```

Generate a secret key and set it in `.env`:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

No database setup is required to get started — the app falls back to a local SQLite file (`smartbiz_dev.db`) automatically if `DATABASE_URL` is not set.

Run the server:

```bash
python -m uvicorn app.main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`.

### Frontend setup

```bash
cd frontend
npm install
npm run dev
```

App available at `http://localhost:3000`.

### First run

1. Register an account via the UI, or `POST /api/auth/register`
2. Log in
3. Click **Seed DB** on the Analytics Dashboard to load all 3,941 records from the Kaggle e-commerce churn dataset (`backend/ml/data/ecommerce_customer_churn.csv`). Note that customer names, genders, ages, order counts, total spending, and individual `Sale`/`Transaction` dates (generated for the first 250 customers) are synthesized by the seed script.
4. Explore the Dashboard, Customers Database, and Churn Simulator

## Environment variables

See `backend/.env.example` for the full list. Required:

| Variable | Description | Default |
|---|---|---|
| `SECRET_KEY` | JWT signing secret — must be set, no fallback | *(none — app refuses to start without it)* |
| `DATABASE_URL` | SQLAlchemy connection string | `sqlite:///./smartbiz_dev.db` |
| `BACKEND_CORS_ORIGINS` | Comma-separated list of allowed frontend origins | `http://localhost:3000,http://127.0.0.1:3000` |

## Running tests

```bash
cd backend
source venv/bin/activate
python -m pytest tests/ -q
```

## Model training

Trained model artifacts are already included under `backend/ml/saved_models/`. To retrain from scratch:

```bash
cd backend
python ml/training/train_churn.py
python ml/training/train_segment.py
python ml/training/train_forecast.py
```

Each script prints evaluation metrics after training; `train_churn.py` also writes full model comparison metrics and the selected best-F1 model to `backend/ml/saved_models/churn_metrics.json`.

## API overview

| Endpoint | Method | Description | Access |
|---|---|---|---|
| `/api/auth/register` | POST | Create an account | Public |
| `/api/auth/login` | POST | Get access/refresh tokens | Public |
| `/api/customers/` | GET | List customers (paginated) | Any authenticated user |
| `/api/customers/summary` | GET | Aggregated KPIs, K-Means segment counts, batch churn risk counts, monthly revenue from `Sale` dates, and matching-population forecast (optional `product_category` filter) | Any authenticated user |
| `/api/customers/seed` | POST | Load Kaggle e-commerce churn dataset (with synthetic demographics/spending) | Admin / Manager |
| `/api/predict/churn` | POST | Predict churn for an existing customer | Any authenticated user |
| `/api/predict/segment` | POST | Segment an existing customer | Any authenticated user |
| `/api/predict/forecast` | POST | Forecast illustrative category sales | Admin / Business Analyst |
| `/api/predict/simulate` | POST | Run full pipeline on hypothetical data (no persistence) | Any authenticated user |
| `/api/decision-engine/recommend` | POST | Get a prioritized recommendation for a customer | Any authenticated user |
| `/api/reports/export` | GET | Export PDF or Excel report | Any authenticated user |

Full interactive documentation is available at `/docs` once the backend is running.

## Known limitations

- **Dataset & synthetic fields**: Behavioral features and the `Churn` label come from the static public Kaggle e-commerce churn dataset (`ecommerce_customer_churn.csv`, 3,941 records), not live store data. Customer names, genders, ages, order counts, and `total_spending` are generated by the seed script, and individual dated `Sale`/`Transaction` records are seeded only for the first 250 customers.
- **Illustrative forecast model**: `train_forecast.py` builds its target from a deterministic formula (`cashback * 9.5 + tenure * 4.5 + noise`), so the reported R² (~0.998) only reflects recovery of that formula and is meaningless as real-world forecast accuracy. Forecast outputs are illustrative/synthetic.
- **Actual vs. predicted churn definitions**: The "Churn Rate (actual, from data)" KPI reflects the historical `Churn` label in the dataset, whereas the "Predicted churn risk (model)" chart shows batch probabilities from the trained classifier (`<0.35` Low, `0.35–0.65` Medium, `>=0.65` High), so the two numbers measure different things.
- No automated retraining pipeline; models must be retrained manually as data changes.
- Decision Engine recommendations are rule-based text templates, not outcome-optimized.
- SQLite (default) is suitable for development only; use MySQL/PostgreSQL for any real deployment.

## Tech stack

**Backend**: FastAPI · SQLAlchemy · Pydantic · scikit-learn · pandas · JWT (python-jose) · slowapi (rate limiting) · reportlab · openpyxl

**Frontend**: React · Vite · Tailwind CSS · Recharts · lucide-react

## License

MIT
