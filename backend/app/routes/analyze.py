from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from app.schemas import AnalysisResponse
from app.services.nlp_analyzer import analyze_cv
from app.services.parser import extract_text

router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 Mo


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(
    file: UploadFile = File(...),
    job_description: str = Form(...),
):
    filename = (file.filename or "").lower()
    if not filename.endswith((".pdf", ".docx")):
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")

    if not job_description.strip():
        raise HTTPException(status_code=400, detail="The job description is empty.")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="The file is too large (max 10 MB).")

    # Extraction + prédiction = travail CPU bloquant : on les sort de la boucle asyncio
    # pour que le serveur reste réactif (et que /health réponde pendant l'analyse).
    try:
        cv_text = await run_in_threadpool(extract_text, content, filename)
    except Exception as exc:
        raise HTTPException(
            status_code=422, detail=f"Could not read this file (corrupted or protected?): {exc}"
        ) from exc

    if not cv_text.strip():
        raise HTTPException(
            status_code=422,
            detail="No readable text found in the CV (scanned PDF without text layer?).",
        )

    try:
        result = await run_in_threadpool(analyze_cv, cv_text, job_description)
        return AnalysisResponse(**result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {exc}") from exc
