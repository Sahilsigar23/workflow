from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import uuid

from db.database import get_db
from db.models import Workflow, ChatSession, ChatMessage
from services.workflow_service import (
    create_workflow, 
    get_workflow_by_id, 
    get_all_workflows,
    update_workflow,
    delete_workflow,
    execute_workflow
)

router = APIRouter()

class NodeModel(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: Dict[str, Any]

class EdgeModel(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None

class WorkflowCreate(BaseModel):
    name: str
    description: Optional[str] = None
    nodes: List[NodeModel]
    edges: List[EdgeModel]
    config: Optional[Dict[str, Any]] = None

class WorkflowResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    config: Optional[Dict[str, Any]] = None
    is_active: bool

class ChatMessageCreate(BaseModel):
    content: str

class ChatMessageResponse(BaseModel):
    role: str
    content: str

@router.post("/", response_model=WorkflowResponse, status_code=status.HTTP_201_CREATED)
async def create_new_workflow(workflow: WorkflowCreate, db: AsyncSession = Depends(get_db)):
    # Validate workflow structure
    if not isinstance(workflow.nodes, list) or not isinstance(workflow.edges, list):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workflow nodes and edges must be valid arrays"
        )
        
    # Empty workflows are allowed during initial creation
    # This allows users to save their progress even before adding nodes
    
    # Create workflow in database
    db_workflow = await create_workflow(db, workflow)
    return db_workflow

@router.get("/", response_model=List[WorkflowResponse])
async def list_workflows(db: AsyncSession = Depends(get_db)):
    workflows = await get_all_workflows(db)
    return workflows

@router.get("/{workflow_id}", response_model=WorkflowResponse)
async def get_workflow(workflow_id: int, db: AsyncSession = Depends(get_db)):
    workflow = await get_workflow_by_id(db, workflow_id)
    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workflow with ID {workflow_id} not found"
        )
    return workflow

@router.put("/{workflow_id}", response_model=WorkflowResponse)
async def update_existing_workflow(workflow_id: int, workflow: WorkflowCreate, db: AsyncSession = Depends(get_db)):
    db_workflow = await get_workflow_by_id(db, workflow_id)
    if not db_workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workflow with ID {workflow_id} not found"
        )
        
    # Validate workflow structure
    if not isinstance(workflow.nodes, list) or not isinstance(workflow.edges, list):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Workflow nodes and edges must be valid arrays"
        )
    
    # Update workflow in database
    updated_workflow = await update_workflow(db, db_workflow, workflow)
    return updated_workflow

@router.delete("/{workflow_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_workflow(workflow_id: int, db: AsyncSession = Depends(get_db)):
    workflow = await get_workflow_by_id(db, workflow_id)
    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workflow with ID {workflow_id} not found"
        )
    
    # Delete workflow from database
    await delete_workflow(db, workflow)
    
    return None

@router.post("/{workflow_id}/execute", response_model=ChatMessageResponse)
async def run_workflow(workflow_id: int, message: ChatMessageCreate, session_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    workflow = await get_workflow_by_id(db, workflow_id)
    if not workflow:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workflow with ID {workflow_id} not found"
        )
    
    # Generate session ID if not provided
    if not session_id:
        session_id = str(uuid.uuid4())
    
    # Execute workflow
    response = await execute_workflow(db, workflow, message.content, session_id)
    
    return {"role": "assistant", "content": response}