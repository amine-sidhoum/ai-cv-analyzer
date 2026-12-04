from pathlib import Path
import sys
import joblib
import numpy as np
import pandas as pd

import cvmatch_pipeline
from cvmatch_pipeline import (
    DomainMatchFeatures,
    LowAwareHybridRegressor,
    PairCosineSimilarity,
    clean_text,
)

main_module = sys.modules.get("__main__")
if main_module is not None:
    for attr_name in (
            "DomainMatchFeatures",
            "LowAwareHybridRegressor",
            "PairCosineSimilarity",
            "clean_text",
    ):
        if not hasattr(main_module, attr_name) and hasattr(cvmatch_pipeline, attr_name):
            setattr(main_module, attr_name, getattr(cvmatch_pipeline, attr_name))

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "cvmatch_best_model.joblib"

_model = None


def load_model():
    global _model
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model not found at: {MODEL_PATH}")
    if _model is None:
        _model = joblib.load(MODEL_PATH)
    return _model


def is_model_loaded() -> bool:
    return _model is not None


def classify_score(score_pts: float) -> str:
    if score_pts <= 35.0:
        return "Low"
    if score_pts <= 65.0:
        return "Medium"
    return "High"


def predict_match(resume_text: str, job_text: str) -> dict:
    model = load_model()
    res_clean = clean_text(resume_text)
    job_clean = clean_text(job_text)

    df_input = pd.DataFrame([
        {
            "resume_text": res_clean,
            "job_text": job_clean,
            "pair_text": f"{res_clean} || JOB DESCRIPTION || {job_clean}",
            "full_text": f"{res_clean} || JOB DESCRIPTION || {job_clean}",
        }
    ])

    raw_pred = float(np.clip(model.predict(df_input)[0], 0.0, 1.0))
    score_pts = round(raw_pred * 100.0, 2)

    return {
        "score": score_pts,
        "normalized_score": round(raw_pred, 4),
        "tier": classify_score(score_pts),
    }