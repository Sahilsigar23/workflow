from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Dict, Any, Optional
import uuid

from db.models import Workflow, ChatSession, ChatMessage
from services.embedding_service import query_knowledge_base
from services.llm_service import generate_response

async def create_workflow(db: AsyncSession, workflow_data) -> Workflow:
    """Create a new workflow."""
    # Ensure nodes and edges are valid arrays
    nodes = workflow_data.nodes if isinstance(workflow_data.nodes, list) else []
    edges = workflow_data.edges if isinstance(workflow_data.edges, list) else []
    
    workflow = Workflow(
        name=workflow_data.name,
        description=workflow_data.description or "",
        nodes=nodes,
        edges=edges,
        config=workflow_data.config or {}
    )
    db.add(workflow)
    await db.commit()
    await db.refresh(workflow)
    return workflow

async def get_workflow_by_id(db: AsyncSession, workflow_id: int) -> Optional[Workflow]:
    """Get a workflow by ID."""
    result = await db.execute(select(Workflow).where(Workflow.id == workflow_id))
    return result.scalars().first()

async def get_all_workflows(db: AsyncSession) -> List[Workflow]:
    """Get all workflows."""
    result = await db.execute(select(Workflow))
    return result.scalars().all()

async def update_workflow(db: AsyncSession, workflow: Workflow, workflow_data) -> Workflow:
    """Update an existing workflow."""
    # Ensure nodes and edges are valid arrays
    nodes = workflow_data.nodes if isinstance(workflow_data.nodes, list) else []
    edges = workflow_data.edges if isinstance(workflow_data.edges, list) else []
    
    workflow.name = workflow_data.name
    workflow.description = workflow_data.description or ""
    workflow.nodes = nodes
    workflow.edges = edges
    workflow.config = workflow_data.config or {}
    
    await db.commit()
    await db.refresh(workflow)
    return workflow

async def delete_workflow(db: AsyncSession, workflow: Workflow) -> None:
    """Delete a workflow."""
    await db.delete(workflow)
    await db.commit()

async def execute_workflow(db: AsyncSession, workflow: Workflow, query: str, session_id: str) -> str:
    """Execute a workflow with the given query."""
    # Get or create chat session
    result = await db.execute(
        select(ChatSession).where(ChatSession.session_id == session_id)
    )
    session = result.scalars().first()
    
    if not session:
        session = ChatSession(
            workflow_id=workflow.id,
            session_id=session_id
        )
        db.add(session)
        await db.commit()
        await db.refresh(session)
    
    # Add user message to chat history
    user_message = ChatMessage(
        session_id=session.id,
        role="user",
        content=query
    )
    db.add(user_message)
    await db.commit()
    
    # Process the workflow
    response = await process_workflow(db, workflow, query)
    
    # Add assistant message to chat history
    assistant_message = ChatMessage(
        session_id=session.id,
        role="assistant",
        content=response
    )
    db.add(assistant_message)
    await db.commit()
    
    return response

async def process_workflow(db: AsyncSession, workflow: Workflow, query: str) -> str:
    """Process a workflow by executing each component in the defined order."""
    # Extract nodes and edges from workflow
    nodes = workflow.nodes
    edges = workflow.edges
    config = workflow.config or {}
    
    # Find the user query component (entry point)
    user_query_node = next((node for node in nodes if node["type"] == "userQuery"), None)
    if not user_query_node:
        return "Error: Workflow does not contain a User Query component."
    
    # Initialize variables to track the flow
    current_node_id = user_query_node["id"]
    context = ""
    response = ""
    
    # Set the query as the initial input
    node_outputs = {current_node_id: query}
    
    # Process each node in the workflow based on connections
    while current_node_id:
        # Get the current node
        current_node = next((node for node in nodes if node["id"] == current_node_id), None)
        if not current_node:
            break
        
        # Get the node configuration
        node_config = config.get(current_node_id, {})
        
        # Process the node based on its type
        if current_node["type"] == "userQuery":
            # User query node just passes the query forward
            pass
        
        elif current_node["type"] == "knowledgeBase":
            # Knowledge base node retrieves relevant context
            document_ids = node_config.get("document_ids", [])
            top_k = node_config.get("top_k", 3)
            embedding_model = node_config.get("embedding_model", "openai")
            
            # Query the knowledge base
            results = await query_knowledge_base(
                db=db,
                query=query,
                document_ids=document_ids,
                top_k=top_k,
                embedding_model=embedding_model
            )
            
            # Format the context
            context = "\n\n".join([f"Document: {result['document_name']}\n{result['content']}" for result in results])
            node_outputs[current_node_id] = context
        
        elif current_node["type"] == "llmEngine":
            # LLM engine node generates a response
            model = node_config.get("model", "gpt-3.5-turbo")
            temperature = node_config.get("temperature", 0.7)
            max_tokens = node_config.get("max_tokens", 1000)
            use_web_search = node_config.get("use_web_search", False)
            custom_prompt = node_config.get("custom_prompt", "")
            
            # Get input from connected nodes
            input_query = query
            input_context = context
            
            # Prepare the prompt
            prompt = custom_prompt if custom_prompt else input_query
            
            # Generate response
            llm_response = await generate_response(
                model=model,
                prompt=prompt,
                context=input_context if input_context else None,
                temperature=temperature,
                max_tokens=max_tokens,
                use_web_search=use_web_search
            )
            
            response = llm_response["response"]
            node_outputs[current_node_id] = response
        
        elif current_node["type"] == "output":
            # Output node just returns the response
            node_outputs[current_node_id] = response
        
        # Find the next node to process
        next_edge = next((edge for edge in edges if edge["source"] == current_node_id), None)
        if next_edge:
            current_node_id = next_edge["target"]
        else:
            # No more nodes to process
            break
    
    return response or "Error: Workflow execution did not produce a response."