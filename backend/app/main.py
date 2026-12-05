import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.analyze import router as analyze_router
from app.services import nlp_analyzer

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Charge le modèle au démarrage : la 1re requête du téléphone n'attend plus
    # le chargement (et une erreur de version scikit-learn est visible tout de suite).
    try:
        nlp_analyzer.load_model()
        logger.info("ML model loaded: %s", nlp_analyzer.MODEL_PATH.name)
    except Exception:
        logger.exception(
            "!!! Could not load the ML model. Check that scikit-learn==1.6.1 is installed "
            "(see backend/README.md)."
        )
    yield


app = FastAPI(title="AI CV Analyzer API", version="1.0.0", lifespan=lifespan)

# En développement, autorise l'application mobile à appeler l'API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,  # incompatible avec allow_origins=["*"]
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "message": "AI CV Analyzer API is running",
        "model_loaded": nlp_analyzer.is_model_loaded(),
    }


app.include_router(analyze_router)
