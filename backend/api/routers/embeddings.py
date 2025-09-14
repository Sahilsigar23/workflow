from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from db.database import get_db
from services.embedding_service import query_knowledge_base, get_available_embedding_models

router = APIRouter()

class QueryRequest(BaseModel):
    query: str
    document_ids: Optional[List[int]] = None
    top_k: Optional[int] = 5
    embedding_model: Optional[str] = "openai"

class QueryResult(BaseModel):
    content: str
    document_id: int
    document_name: str
    similarity: float
    metadata: Optional[Dict[str, Any]] = None

class QueryResponse(BaseModel):
    results: List[QueryResult]
    query: str

class EmbeddingModelInfo(BaseModel):
    id: str
    name: str
    provider: str
    description: str

@router.post("/query", response_model=QueryResponse)
async def query_documents(request: QueryRequest, db: AsyncSession = Depends(get_db)):
    try:
        results = await query_knowledge_base(
            db=db,
            query=request.query,
            document_ids=request.document_ids,
            top_k=request.top_k,
            embedding_model=request.embedding_model
        )
        return {"results": results, "query": request.query}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/models", response_model=List[EmbeddingModelInfo])
async def list_embedding_models():
    models = await get_available_embedding_models()
    return models