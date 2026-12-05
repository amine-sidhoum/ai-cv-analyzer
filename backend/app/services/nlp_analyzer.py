from pathlib import Path
import re
import sys
from threading import Lock

import joblib
import numpy as np
import pandas as pd

import cvmatch_pipeline
from cvmatch_pipeline import (
    ALL_SKILLS,
    DomainMatchFeatures,
    LowAwareHybridRegressor,
    PairCosineSimilarity,
    clean_text,
    extract_tokens,
    match_lexicon,
)

for _module_name in ("__main__", "__mp_main__"):
    _module = sys.modules.get(_module_name)
    if _module is None:
        continue
    for _attr in (
            "DomainMatchFeatures",
            "LowAwareHybridRegressor",
            "PairCosineSimilarity",
            "clean_text",
    ):
        if not hasattr(_module, _attr) and hasattr(cvmatch_pipeline, _attr):
            setattr(_module, _attr, getattr(cvmatch_pipeline, _attr))

BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "cvmatch_best_model.joblib"

EXTRA_SKILLS: set[str] = {
    "c",
    "c++",
    "c#",
    "java",
    "python",
    "javascript",
    "typescript",
    "php",
    "ruby",
    "go",
    "golang",
    "rust",
    "swift",
    "kotlin",
    "dart",
    "scala",
    "r",
    "matlab",
    "julia",
    "perl",
    "lua",
    "groovy",
    "objective-c",
    "assembly",
    "bash",
    "shell",
    "powershell",
    "sql",
    "pl/sql",
    "t-sql",
    "html",
    "html5",
    "css",
    "css3",
    "sass",
    "scss",
    "less",
    "tailwind",
    "tailwindcss",
    "bootstrap",
    "material ui",
    "mui",
    "chakra ui",
    "ant design",
    "react",
    "reactjs",
    "react.js",
    "next.js",
    "nextjs",
    "vue",
    "vuejs",
    "vue.js",
    "nuxt",
    "nuxt.js",
    "nuxtjs",
    "angular",
    "angularjs",
    "svelte",
    "sveltekit",
    "solidjs",
    "jquery",
    "redux",
    "zustand",
    "mobx",
    "rxjs",
    "vite",
    "webpack",
    "babel",
    "eslint",
    "prettier",
    "webgl",
    "three.js",
    "react native",
    "expo",
    "flutter",
    "android",
    "android studio",
    "ios",
    "swiftui",
    "uikit",
    "jetpack compose",
    "ionic",
    "xamarin",
    "capacitor",
    "cordova",
    "node",
    "nodejs",
    "node.js",
    "express",
    "expressjs",
    "express.js",
    "nestjs",
    "nest.js",
    "fastify",
    "koa",
    "fastapi",
    "django",
    "django rest framework",
    "drf",
    "flask",
    "tornado",
    "celery",
    "spring",
    "spring boot",
    "hibernate",
    "jpa",
    "maven",
    "gradle",
    "quarkus",
    "micronaut",
    "laravel",
    "symfony",
    "codeigniter",
    "wordpress",
    "drupal",
    "asp.net",
    "asp.net core",
    ".net",
    "dotnet",
    "entity framework",
    "blazor",
    "ruby on rails",
    "rails",
    "gin",
    "fiber",
    "echo",
    "actix",
    "rocket",
    "rest",
    "rest api",
    "rest apis",
    "restful",
    "graphql",
    "apollo",
    "grpc",
    "soap",
    "websockets",
    "websocket",
    "socket.io",
    "openapi",
    "swagger",
    "postman",
    "insomnia",
    "oauth",
    "oauth2",
    "jwt",
    "keycloak",
    "auth0",
    "firebase auth",
    "microservices",
    "monolith",
    "event-driven",
    "rabbitmq",
    "kafka",
    "apache kafka",
    "activemq",
    "mqtt",
    "mysql",
    "postgresql",
    "postgres",
    "sqlite",
    "sql server",
    "mssql",
    "oracle",
    "oracle db",
    "mariadb",
    "mongodb",
    "mongoose",
    "redis",
    "memcached",
    "elasticsearch",
    "opensearch",
    "cassandra",
    "dynamodb",
    "couchdb",
    "neo4j",
    "firebase",
    "firestore",
    "supabase",
    "prisma",
    "typeorm",
    "sequelize",
    "sqlalchemy",
    "alembic",
    "git",
    "github",
    "gitlab",
    "bitbucket",
    "svn",
    "docker",
    "docker compose",
    "kubernetes",
    "k8s",
    "helm",
    "openshift",
    "rancher",
    "podman",
    "aws",
    "amazon web services",
    "ec2",
    "s3",
    "lambda",
    "rds",
    "ecs",
    "eks",
    "cloudformation",
    "azure",
    "microsoft azure",
    "gcp",
    "google cloud",
    "google cloud platform",
    "bigquery",
    "cloud run",
    "heroku",
    "vercel",
    "netlify",
    "render",
    "railway",
    "digitalocean",
    "cloudflare",
    "terraform",
    "ansible",
    "puppet",
    "chef",
    "vagrant",
    "ci/cd",
    "github actions",
    "gitlab ci",
    "jenkins",
    "circleci",
    "travis ci",
    "azure devops",
    "argocd",
    "linux",
    "ubuntu",
    "debian",
    "centos",
    "red hat",
    "rhel",
    "unix",
    "nginx",
    "apache",
    "caddy",
    "traefik",
    "prometheus",
    "grafana",
    "elk",
    "kibana",
    "logstash",
    "datadog",
    "new relic",
    "sentry",
    "sonarqube",
    "ai",
    "artificial intelligence",
    "machine learning",
    "ml",
    "deep learning",
    "dl",
    "neural networks",
    "cnn",
    "rnn",
    "lstm",
    "transformers",
    "transformer",
    "nlp",
    "natural language processing",
    "computer vision",
    "cv",
    "opencv",
    "yolo",
    "ocr",
    "tesseract",
    "llm",
    "llms",
    "large language models",
    "generative ai",
    "genai",
    "rag",
    "langchain",
    "llamaindex",
    "hugging face",
    "huggingface",
    "openai",
    "embeddings",
    "vector database",
    "pinecone",
    "faiss",
    "chromadb",
    "weaviate",
    "qdrant",
    "milvus",
    "prompt engineering",
    "fine-tuning",
    "reinforcement learning",
    "pytorch",
    "tensorflow",
    "keras",
    "scikit-learn",
    "sklearn",
    "xgboost",
    "lightgbm",
    "catboost",
    "onnx",
    "mlflow",
    "kubeflow",
    "wandb",
    "weights & biases",
    "dvc",
    "mlops",
    "data analysis",
    "data analytics",
    "data science",
    "data engineering",
    "data visualization",
    "data mining",
    "data warehousing",
    "data warehouse",
    "data lake",
    "etl",
    "elt",
    "big data",
    "pandas",
    "numpy",
    "scipy",
    "polars",
    "dask",
    "matplotlib",
    "seaborn",
    "plotly",
    "bokeh",
    "altair",
    "jupyter",
    "jupyter notebook",
    "google colab",
    "colab",
    "anaconda",
    "spark",
    "apache spark",
    "pyspark",
    "hadoop",
    "hive",
    "airflow",
    "apache airflow",
    "dbt",
    "prefect",
    "dagster",
    "snowflake",
    "databricks",
    "redshift",
    "power bi",
    "powerbi",
    "tableau",
    "looker",
    "superset",
    "metabase",
    "qlik",
    "excel",
    "vba",
    "power query",
    "statistics",
    "statistical analysis",
    "a/b testing",
    "hypothesis testing",
    "time series",
    "forecasting",
    "feature engineering",
    "unit testing",
    "integration testing",
    "e2e testing",
    "tdd",
    "bdd",
    "pytest",
    "unittest",
    "jest",
    "mocha",
    "chai",
    "vitest",
    "junit",
    "testng",
    "mockito",
    "phpunit",
    "selenium",
    "cypress",
    "playwright",
    "puppeteer",
    "appium",
    "jmeter",
    "locust",
    "k6",
    "qa",
    "quality assurance",
    "cybersecurity",
    "owasp",
    "penetration testing",
    "pentesting",
    "wireshark",
    "nmap",
    "metasploit",
    "burp suite",
    "kali linux",
    "cryptography",
    "ssl",
    "tls",
    "uml",
    "merise",
    "design patterns",
    "mvc",
    "mvvm",
    "clean architecture",
    "solid",
    "oop",
    "object-oriented programming",
    "agile",
    "scrum",
    "kanban",
    "jira",
    "confluence",
    "trello",
    "asana",
    "notion",
    "figma",
    "adobe xd",
    "ui/ux",
    "ui",
    "ux",
    "word",
    "powerpoint",
    "office",
    "latex",
    "markdown",
}

EXTENDED_SKILLS: set[str] = set(ALL_SKILLS) | EXTRA_SKILLS

SKILL_ALIASES: dict[str, str] = {
    "reactjs": "react",
    "react.js": "react",
    "nextjs": "next.js",
    "vuejs": "vue",
    "vue.js": "vue",
    "nuxtjs": "nuxt.js",
    "angularjs": "angular",
    "nodejs": "node.js",
    "node": "node.js",
    "expressjs": "express",
    "express.js": "express",
    "nestjs": "nest.js",
    "django rest framework": "drf",
    "dotnet": ".net",
    "rails": "ruby on rails",
    "rest": "rest api",
    "rest apis": "rest api",
    "restful": "rest api",
    "websockets": "websocket",
    "oauth2": "oauth",
    "apache kafka": "kafka",
    "postgres": "postgresql",
    "mssql": "sql server",
    "oracle db": "oracle",
    "k8s": "kubernetes",
    "amazon web services": "aws",
    "microsoft azure": "azure",
    "google cloud": "gcp",
    "google cloud platform": "gcp",
    "golang": "go",
    "html5": "html",
    "css3": "css",
    "tailwindcss": "tailwind",
    "material ui": "mui",
    "sklearn": "scikit-learn",
    "huggingface": "hugging face",
    "llms": "llm",
    "large language models": "llm",
    "generative ai": "genai",
    "natural language processing": "nlp",
    "artificial intelligence": "ai",
    "machine learning": "ml",
    "deep learning": "dl",
    "data analytics": "data analysis",
    "powerbi": "power bi",
    "apache spark": "spark",
    "apache airflow": "airflow",
    "jupyter notebook": "jupyter",
    "google colab": "colab",
    "object-oriented programming": "oop",
}

_model = None
_model_lock = Lock()


def load_model():
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                if not MODEL_PATH.exists():
                    raise FileNotFoundError(f"Model not found at: {MODEL_PATH}")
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

    df_input = pd.DataFrame(
        [
            {
                "resume_text": res_clean,
                "job_text": job_clean,
                "pair_text": f"{res_clean} || JOB DESCRIPTION || {job_clean}",
                "full_text": f"{res_clean} || JOB DESCRIPTION || {job_clean}",
            }
        ]
    )

    raw_pred = float(np.clip(model.predict(df_input)[0], 0.0, 1.0))
    score_pts = round(raw_pred * 100.0, 2)

    return {
        "score": score_pts,
        "normalized_score": round(raw_pred, 4),
        "tier": classify_score(score_pts),
    }


def _normalize_skill_name(skill: str) -> str:
    s = skill.lower().strip()
    return SKILL_ALIASES.get(s, s)


def _extract_extended_skills(text: str) -> set[str]:
    low = (text or "").lower()
    tokens = extract_tokens(low)
    found = match_lexicon(low, tokens, EXTENDED_SKILLS)

    for skill in EXTENDED_SKILLS:
        if skill in found:
            continue
        escaped = re.escape(skill)
        if re.search(rf"(?<![a-z0-9+#]){escaped}(?![a-z0-9+#])", low):
            found.add(skill)

    return {_normalize_skill_name(s) for s in found}


def _skill_report(resume_text: str, job_text: str) -> tuple[list[str], list[str], int]:
    r_skills = _extract_extended_skills(resume_text)
    j_skills = _extract_extended_skills(job_text)
    matched = sorted(r_skills & j_skills)
    missing = sorted(j_skills - r_skills)
    return matched, missing, len(j_skills)


def calibrate_score(
        raw_score: float,
        matched: list[str],
        missing: list[str],
        total_job_skills: int,
        cv_text: str,
        job_text: str,
) -> float:
    score = max(0.0, min(100.0, float(raw_score)))

    matched_count = len(matched)
    missing_count = len(missing)

    if total_job_skills > 0:
        missing_ratio = missing_count / total_job_skills
        coverage_ratio = matched_count / total_job_skills

        if missing_ratio > 0.30:
            excess_missing = (missing_ratio - 0.30) / 0.70
            score -= excess_missing * 35.0

        if matched_count == 0:
            score = min(score, 22.0)
        elif total_job_skills >= 3 and coverage_ratio < 0.25:
            score = min(score, 35.0)
        elif coverage_ratio < 0.50:
            score = min(score, 62.0)
    else:
        cv_skills = _extract_extended_skills(cv_text)
        cv_tokens = {t for t in extract_tokens(cv_text.lower()) if len(t) > 3}
        job_tokens = {t for t in extract_tokens(job_text.lower()) if len(t) > 3}

        if job_tokens:
            overlap = len(cv_tokens & job_tokens) / len(job_tokens)
            if cv_skills and overlap < 0.25:
                score = min(score, 25.0)
            elif overlap < 0.15:
                score = min(score, 25.0)
            elif overlap < 0.30:
                score = min(score, 35.0)

    return round(max(0.0, min(100.0, score)), 2)


_TIER_MESSAGES = {
    "High": "Excellente adéquation : votre CV correspond très bien à cette offre.",
    "Medium": "Adéquation correcte : votre CV peut encore être mieux adapté à cette offre.",
    "Low": "Faible adéquation : votre CV correspond peu à cette offre.",
}


def analyze_cv(cv_text: str, job_description: str) -> dict:
    prediction = predict_match(cv_text, job_description)
    matched, missing, total_job_skills = _skill_report(cv_text, job_description)

    calibrated_score = calibrate_score(
        raw_score=prediction["score"],
        matched=matched,
        missing=missing,
        total_job_skills=total_job_skills,
        cv_text=cv_text,
        job_text=job_description,
    )
    tier = classify_score(calibrated_score)

    parts = [_TIER_MESSAGES[tier]]
    if matched:
        parts.append("Compétences en commun : " + ", ".join(matched[:10]) + ".")
    if missing:
        parts.append(
            "Compétences demandées mais absentes de votre CV : " + ", ".join(missing[:10]) + "."
        )

    return {
        "score": calibrated_score,
        "tier": tier,
        "message": "\n".join(parts),
    }