# Backend - AI CV Analyzer

## Installation (Windows)

```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Place `cvmatch_pipeline.py` and `cvmatch_best_model.joblib` directly inside the `backend/` directory.

## Running the Backend

```powershell
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Test the API using:

- Health Check: http://127.0.0.1:8000/health
- API Documentation: http://127.0.0.1:8000/docs

## ML Model Integration

Open `app/services/nlp_analyzer.py` and adapt the `analyze_cv()` function to match the features and prediction method actually used during model training.

The demonstration code does not automatically detect or infer the model's input format.