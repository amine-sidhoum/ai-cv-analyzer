# Backend - AI CV Analyzer

## Installation (Windows)
```powershell
cd backend
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Placez `cvmatch_pipeline.py` et `cvmatch_best_model.joblib` directement dans ce dossier `backend/`.

## Lancement
```powershell
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Testez `http://127.0.0.1:8000/health` et la documentation `http://127.0.0.1:8000/docs`.

## Intégration ML
Ouvrez `app/services/nlp_analyzer.py` et adaptez `analyze_cv()` aux features et à la méthode de prédiction réellement utilisées pendant l'entraînement. Le code de démonstration ne devine pas le format d'entrée du modèle.
