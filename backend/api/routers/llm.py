from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from db.database import get_db
from services.llm_service import generate_response, get_available_models

router = APIRouter()

class LLMRequest(BaseModel):
    model: str
    prompt: str
    context: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 1000
    use_web_search: Optional[bool] = False

class LLMResponse(BaseModel):
    response: str
    model: str
    tokens_used: Optional[int] = None
    sources: Optional[List[Dict[str, Any]]] = None

class ModelInfo(BaseModel):
    id: str
    name: str
    provider: str
    description: str

@router.post("/generate", response_model=LLMResponse)
async def generate_llm_response(request: LLMRequest, db: AsyncSession = Depends(get_db)):
    try:
        response = await generate_response(
            model=request.model,
            prompt=request.prompt,
            context=request.context,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
            use_web_search=request.use_web_search
        )
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/models", response_model=List[ModelInfo])
async def list_available_models():
    models = await get_available_models()
    return models