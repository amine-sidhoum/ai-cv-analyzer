# Backend - AI CV Analyzer

## Installation (Windows)

> **Python 3.12 ou 3.13 obligatoire.** Le modèle `cvmatch_best_model.joblib` a été entraîné avec
> `scikit-learn==1.6.1`, qui n'existe pas pour Python 3.14/3.15. Avec une version plus récente de
> scikit-learn, le modèle ne se charge pas (`Can't get attribute '_RemainderColsList'`).

```powershell
cd backend
# Supprimez l'ancien environnement s'il existe (créé avec Python 3.15)
rmdir /s /q .venv

py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Si PowerShell refuse d'activer l'environnement :
`Set-ExecutionPolicy -Scope Process Bypass` puis relancez `.venv\Scripts\Activate.ps1`.

`cvmatch_pipeline.py` et `cvmatch_best_model.joblib` doivent rester directement dans `backend/`.

## Lancer le backend

```powershell
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir app
```

- `--host 0.0.0.0` : indispensable pour que l'émulateur / le téléphone puisse joindre le PC.
- `--reload-dir app` : ne surveille que le code, pas `.venv` ni le modèle de 36 Mo.
- Au premier lancement, autorisez Python dans le **Pare-feu Windows** (réseaux privés).

Vérification : http://127.0.0.1:8000/health doit afficher `"model_loaded": true`.
Documentation de l'API : http://127.0.0.1:8000/docs

## Fonctionnement

`POST /analyze` (multipart) : `file` (PDF/DOCX) + `job_description` (texte)
→ `{ "score": 0-100, "tier": "Low|Medium|High", "message": "..." }`

Le fichier `app/services/nlp_analyzer.py` contient `analyze_cv()` : prédiction du modèle +
liste des compétences communes / manquantes.
