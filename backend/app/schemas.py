from pydantic import BaseModel, Field

class AnalysisResponse(BaseModel):
    score: float = Field(ge=0, le=100)
    tier: str
    message: str
