from __future__ import annotations

import argparse
import json
import math
import re
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, RegressorMixin, TransformerMixin, clone
from sklearn.compose import ColumnTransformer
from sklearn.decomposition import TruncatedSVD
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import (
    ExtraTreesRegressor,
    HistGradientBoostingRegressor,
    RandomForestRegressor,
)
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.preprocessing import StandardScaler

LANGUAGES = {
    "python", "sql", "java", "c++", "c#", "javascript", "typescript", "go",
    "golang", "rust", "r", "scala", "php", "ruby", "kotlin", "swift", "bash",
}

FRAMEWORKS_AND_TOOLS = {
    "react", "angular", "vue", "nextjs", "next.js", "node", "nodejs", "node.js",
    "django", "flask", "fastapi", "spring", "spring boot", ".net", "dotnet",
    "pandas", "numpy", "scipy", "scikit-learn", "sklearn", "tensorflow",
    "pytorch", "keras", "xgboost", "lightgbm", "catboost", "spark", "pyspark",
    "hadoop", "kafka", "airflow", "aws", "azure", "gcp", "google cloud",
    "docker", "kubernetes", "terraform", "jenkins", "github actions", "git",
    "linux", "excel", "power bi", "powerbi", "tableau", "looker", "snowflake",
    "databricks", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
    "graphql", "rest", "api", "html", "css", "tailwind", "nlp", "llm",
}

ALL_SKILLS = LANGUAGES | FRAMEWORKS_AND_TOOLS

CERT_KEYWORDS = {
    "certified", "certification", "aws certified", "pmp", "scrum", "csm",
    "cissp", "cisa", "cism", "cka", "ckad", "az-900", "dp-100", "comptia",
    "cfa", "cpa", "six sigma", "itil",
}

TOKEN_RE = re.compile(r"[a-z0-9\+\#\.]{2,}")
YEARS_RE = re.compile(r"\b(\d{1,2})\s*\+?\s*(?:years?|yrs?)\b", re.IGNORECASE)


def clean_text(val: Any) -> str:
    txt = str(val if pd.notna(val) else "")
    txt = re.sub(r"Certifications:\s*None", "", txt, flags=re.IGNORECASE)
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt


def extract_tokens(text: str) -> set[str]:
    return set(TOKEN_RE.findall(text.lower()))


def match_lexicon(low_text: str, tokens: set[str], lexicon: set[str]) -> set[str]:
    found = set()
    for item in lexicon:
        if " " in item or "." in item:
            if item in low_text:
                found.add(item)
        elif item in tokens:
            found.add(item)
    return found


def extract_max_years(text: str) -> float:
    matches = [int(m) for m in YEARS_RE.findall(text)]
    reasonable = [m for m in matches if 0 <= m <= 40]
    return float(max(reasonable)) if reasonable else 0.0


def extract_edu_level(low_text: str) -> int:
    if re.search(r"\b(phd|ph\.d|doctorate)\b", low_text):
        return 4
    if re.search(r"\b(master|m\.sc|msc|mba|m\.eng|meng)\b", low_text):
        return 3
    if re.search(r"\b(bachelor|b\.sc|bsc|b\.eng|beng|b\.a|ba)\b", low_text):
        return 2
    if re.search(r"\b(associate|diploma|high school)\b", low_text):
        return 1
    return 0


def has_cert_signal(low_text: str, tokens: set[str]) -> float:
    for c in CERT_KEYWORDS:
        if " " in c and c in low_text:
            return 1.0
        if c in tokens:
            return 1.0
    return 1.0 if "certif" in low_text else 0.0


class DomainMatchFeatures(BaseEstimator, TransformerMixin):
    def fit(self, X: pd.DataFrame, y: Any = None) -> "DomainMatchFeatures":
        return self

    def transform(self, X: pd.DataFrame) -> np.ndarray:
        rows: list[list[float]] = []
        for r_raw, j_raw in zip(X["resume_text"], X["job_text"]):
            r_txt = str(r_raw if pd.notna(r_raw) else "")
            j_txt = str(j_raw if pd.notna(j_raw) else "")
            r_low = r_txt.lower()
            j_low = j_txt.lower()

            r_toks = extract_tokens(r_low)
            j_toks = extract_tokens(j_low)

            if r_toks and j_toks:
                inter = len(r_toks & j_toks)
                union = len(r_toks | j_toks)
                tok_jacc = inter / union if union else 0.0
                tok_cov_j = inter / len(j_toks)
                tok_cov_r = inter / len(r_toks)
            else:
                tok_jacc = tok_cov_j = tok_cov_r = 0.0

            r_sk = match_lexicon(r_low, r_toks, ALL_SKILLS)
            j_sk = match_lexicon(j_low, j_toks, ALL_SKILLS)
            if j_sk:
                sk_cov_j = len(r_sk & j_sk) / len(j_sk)
                sk_missing = 1.0 - sk_cov_j
                sk_jacc = len(r_sk & j_sk) / len(r_sk | j_sk) if (r_sk | j_sk) else 0.0
            else:
                sk_cov_j = 0.0
                sk_missing = 0.5
                sk_jacc = 0.0
            sk_cov_r = len(r_sk & j_sk) / len(r_sk) if r_sk else 0.0

            r_lang = match_lexicon(r_low, r_toks, LANGUAGES)
            j_lang = match_lexicon(j_low, j_toks, LANGUAGES)
            lang_cov_j = len(r_lang & j_lang) / len(j_lang) if j_lang else 0.0

            r_fw = match_lexicon(r_low, r_toks, FRAMEWORKS_AND_TOOLS)
            j_fw = match_lexicon(j_low, j_toks, FRAMEWORKS_AND_TOOLS)
            fw_cov_j = len(r_fw & j_fw) / len(j_fw) if j_fw else 0.0

            exp_r = extract_max_years(r_txt)
            exp_j = extract_max_years(j_txt)
            exp_ratio = min(exp_r / exp_j, 1.5) if exp_j > 0 else 1.0
            exp_deficit = 1.0 if (exp_j > 0 and exp_r < exp_j) else 0.0

            edu_r = float(extract_edu_level(r_low))
            edu_j = float(extract_edu_level(j_low))
            edu_diff = edu_r - edu_j

            cert_r = has_cert_signal(r_low, r_toks)
            cert_j = has_cert_signal(j_low, j_toks)
            cert_both = 1.0 if (cert_r > 0.0 and cert_j > 0.0) else 0.0

            len_r = max(len(r_txt), 1)
            len_j = max(len(j_txt), 1)
            len_ratio = min(len_r, len_j) / max(len_r, len_j)
            log_len_diff = abs(math.log1p(len_r) - math.log1p(len_j))

            rows.append([
                tok_jacc, tok_cov_j, tok_cov_r,
                sk_cov_j, sk_cov_r, sk_jacc, sk_missing,
                lang_cov_j, fw_cov_j,
                float(len(r_sk)), float(len(j_sk)),
                exp_r, exp_j, exp_ratio, exp_deficit,
                edu_r, edu_j, edu_diff,
                cert_r, cert_j, cert_both,
                len_ratio, log_len_diff,
            ])

        return np.array(rows, dtype=np.float32)


class PairCosineSimilarity(BaseEstimator, TransformerMixin):
    def __init__(self, max_features: int = 15000):
        self.max_features = max_features
        self.vectorizer_: TfidfVectorizer | None = None

    def fit(self, X: pd.DataFrame, y: Any = None) -> "PairCosineSimilarity":
        corpus = pd.concat([
            X["resume_text"].fillna("").astype(str),
            X["job_text"].fillna("").astype(str),
        ], ignore_index=True)
        self.vectorizer_ = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            max_features=self.max_features,
            sublinear_tf=True,
        )
        self.vectorizer_.fit(corpus)
        return self

    def transform(self, X: pd.DataFrame) -> np.ndarray:
        assert self.vectorizer_ is not None
        r_mat = self.vectorizer_.transform(X["resume_text"].fillna("").astype(str))
        j_mat = self.vectorizer_.transform(X["job_text"].fillna("").astype(str))
        sims = np.asarray(r_mat.multiply(j_mat).sum(axis=1)).ravel().astype(np.float32)
        return sims.reshape(-1, 1)


class LowAwareHybridRegressor(BaseEstimator, RegressorMixin):
    def __init__(
        self,
        base_regressor: Any,
        feature_extractor: Any = None,
        low_threshold: float = 0.35,
        low_penalty: float = 0.10,
        prob_threshold: float = 0.55,
    ):
        self.base_regressor = base_regressor
        self.feature_extractor = feature_extractor
        self.low_threshold = low_threshold
        self.low_penalty = low_penalty
        self.prob_threshold = prob_threshold

    def _transform_for_clf(self, X: Any, fit: bool = False):
        if self.feature_extractor is not None:
            if fit:
                self.clf_feats_ = clone(self.feature_extractor)
                return self.clf_feats_.fit_transform(X)
            return self.clf_feats_.transform(X)
        if hasattr(self.base_regressor, "named_steps") and ("feats" in self.base_regressor.named_steps):
            feats_step = self.base_regressor.named_steps["feats"]
            if fit:
                self.clf_feats_ = clone(feats_step)
                return self.clf_feats_.fit_transform(X)
            return self.clf_feats_.transform(X)
        return X

    def fit(self, X: Any, y: np.ndarray, sample_weight: np.ndarray | None = None) -> "LowAwareHybridRegressor":
        y_arr = np.asarray(y, dtype=float)
        if sample_weight is not None:
            self.base_regressor.fit(X, y_arr, sample_weight=sample_weight)
        else:
            self.base_regressor.fit(X, y_arr)

        y_is_low = (y_arr <= self.low_threshold).astype(int)
        if len(np.unique(y_is_low)) > 1:
            X_clf = self._transform_for_clf(X, fit=True)
            self.low_clf_ = LogisticRegression(max_iter=1000, class_weight="balanced")
            self.low_clf_.fit(X_clf, y_is_low)
        else:
            self.low_clf_ = None
        return self

    def predict(self, X: Any) -> np.ndarray:
        preds = np.asarray(self.base_regressor.predict(X), dtype=float)
        if getattr(self, "low_clf_", None) is not None:
            X_clf = self._transform_for_clf(X, fit=False)
            p_low = self.low_clf_.predict_proba(X_clf)[:, 1]
            excess = np.clip((p_low - self.prob_threshold) / max(1.0 - self.prob_threshold, 1e-6), 0.0, 1.0)
            preds = preds - (self.low_penalty * excess)
        return np.clip(preds, 0.0, 1.0)
