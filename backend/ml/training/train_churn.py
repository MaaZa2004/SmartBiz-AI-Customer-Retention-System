import json
import os
import sys
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report,
)
import joblib

# Inject backend path into sys.path to enable imports
base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if base_dir not in sys.path:
    sys.path.insert(0, base_dir)

from ml.preprocessing.pipeline import DataPipeline


def train_churn_model():
    print("--- Starting Churn Prediction Model Training ---")

    # Define file paths
    data_dir = os.path.join(base_dir, "ml", "data")
    saved_models_dir = os.path.join(base_dir, "ml", "saved_models")
    os.makedirs(saved_models_dir, exist_ok=True)

    csv_path = os.path.join(data_dir, "ecommerce_customer_churn.csv")

    # 1. Load Dataset
    if not os.path.exists(csv_path):
        raise FileNotFoundError(
            f"Kaggle customer churn dataset not found at {csv_path}. Please import it first."
        )

    df = pd.read_csv(csv_path)
    print(f"Loaded Kaggle dataset with {len(df)} records.")

    # 2. Separate features and target, then split BEFORE fitting preprocessing
    #    (avoids leaking test-set medians, scaling parameters, and categories)
    X = df.drop(columns=["Churn"])
    y = df["Churn"]

    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # 3. Fit preprocessing pipeline on TRAINING split only, then transform test split
    pipeline = DataPipeline()
    X_train = pipeline.fit_transform(X_train_raw)
    X_test = pipeline.transform(X_test_raw)

    pipeline_save_path = os.path.join(saved_models_dir, "pipeline.pkl")
    pipeline.save(pipeline_save_path)

    # 4. Train and compare candidate models on the same split
    candidates = {
        "LogisticRegression": LogisticRegression(
            max_iter=1000, class_weight="balanced", random_state=42
        ),
        "DecisionTree": DecisionTreeClassifier(
            class_weight="balanced", random_state=42
        ),
        "RandomForest": RandomForestClassifier(
            n_estimators=200, class_weight="balanced", random_state=42, n_jobs=-1
        ),
    }

    metrics = {}
    best_name = None
    best_model = None
    best_f1 = -1.0

    for name, model in candidates.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        y_prob = model.predict_proba(X_test)[:, 1]

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, zero_division=0))
        rec = float(recall_score(y_test, y_pred, zero_division=0))
        f1 = float(f1_score(y_test, y_pred, zero_division=0))
        roc_auc = float(roc_auc_score(y_test, y_prob))
        cm = confusion_matrix(y_test, y_pred).tolist()

        metrics[name] = {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1": round(f1, 4),
            "roc_auc": round(roc_auc, 4),
            "confusion_matrix": cm,
        }

        print(f"\n--- {name} Evaluation Results ---")
        print(f"Accuracy:  {acc:.4f}")
        print(f"Precision: {prec:.4f}")
        print(f"Recall:    {rec:.4f}")
        print(f"F1 Score:  {f1:.4f}")
        print(f"ROC-AUC:   {roc_auc:.4f}")
        print(f"Confusion Matrix: {cm}")
        print(classification_report(y_test, y_pred))

        if f1 > best_f1:
            best_f1 = f1
            best_name = name
            best_model = model

    # 5. Save best model (by F1) and comparison metrics
    print(f"\nSelected best model by F1: {best_name} (F1 = {best_f1:.4f})")

    model_save_path = os.path.join(saved_models_dir, "churn_model.pkl")
    joblib.dump(best_model, model_save_path)
    print(f"Churn prediction model ({best_name}) saved successfully to {model_save_path}")

    metrics_output = {
        "split": {"test_size": 0.2, "random_state": 42, "stratify": True},
        "preprocessing_fit_on": "train_split_only",
        "selected_model": best_name,
        "selected_f1": round(best_f1, 4),
        "models": metrics,
    }
    metrics_path = os.path.join(saved_models_dir, "churn_metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics_output, f, indent=2)
    print(f"Model comparison metrics saved to {metrics_path}")
    print("--- Training Completed ---")


if __name__ == "__main__":
    train_churn_model()

