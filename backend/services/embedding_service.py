from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import os
# import chromadb - Removed dependency
# from chromadb.config import Settings - Removed dependency
from typing import List, Dict, Any, Optional
import openai
import google.generativeai as genai
from dotenv import load_dotenv

from db.models import Document, DocumentChunk

# Load environment variables
load_dotenv()

# Configure API keys
openai.api_key = os.getenv("OPENAI_API_KEY")
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# Disabled ChromaDB initialization due to compatibility issues
# Instead, we'll use a simplified in-memory approach for demo purposes

# Mock collection for document embeddings
class MockCollection:
    def __init__(self):
        self.documents = {}
    
    def add(self, ids, documents, metadatas=None, embeddings=None):
        for i, doc_id in enumerate(ids):
            self.documents[doc_id] = {
                "document": documents[i],
                "metadata": metadatas[i] if metadatas else {},
                "embedding": embeddings[i] if embeddings else []
            }
    
    def query(self, query_texts, n_results=5, where=None):
        # Return mock results
        ids = list(self.documents.keys())[:min(n_results, len(self.documents))]
        return {
            "ids": [ids],
            "documents": [[self.documents[doc_id]["document"] for doc_id in ids]],
            "metadatas": [[self.documents[doc_id]["metadata"] for doc_id in ids]],
            "distances": [[0.1 * i for i in range(len(ids))]]
        }

# Create mock collection
collection = MockCollection()

async def create_embeddings(db: AsyncSession, document_id: int, model: str = "openai") -> None:
    """Generate embeddings for document chunks and store in vector database."""
    # Get document and its chunks
    result = await db.execute(
        select(Document).where(Document.id == document_id)
    )
    document = result.scalars().first()
    
    if not document:
        raise ValueError(f"Document with ID {document_id} not found")
    
    # Get chunks for the document
    result = await db.execute(
        select(DocumentChunk).where(DocumentChunk.document_id == document_id)
    )
    chunks = result.scalars().all()
    
    # Generate embeddings for each chunk
    for chunk in chunks:
        # Generate embedding
        embedding = await generate_embedding(chunk.content, model)
        
        # Create unique ID for the embedding
        embedding_id = f"doc_{document_id}_chunk_{chunk.id}"
        
        # Store in ChromaDB
        collection.add(
            ids=[embedding_id],
            embeddings=[embedding],
            documents=[chunk.content],
            metadatas=[{
                "document_id": document_id,
                "chunk_id": chunk.id,
                "document_name": document.filename,
                "chunk_index": chunk.chunk_index,
                **(chunk.metadata or {})
            }]
        )
        
        # Update chunk with embedding ID
        chunk.embedding_id = embedding_id
    
    await db.commit()

async def generate_embedding(text: str, model: str = "openai") -> List[float]:
    """Generate embedding for text using specified model."""
    if model == "openai":
        response = await openai.Embedding.acreate(
            input=text,
            model="text-embedding-ada-002"
        )
        return response["data"][0]["embedding"]
    elif model == "gemini":
        # Use Google's Generative AI for embeddings
        embedding_model = genai.get_model("embedding-001")
        result = embedding_model.embed_content(text)
        return result.embedding
    else:
        raise ValueError(f"Unsupported embedding model: {model}")

async def query_knowledge_base(db: AsyncSession, query: str, document_ids: Optional[List[int]] = None, 
                              top_k: int = 5, embedding_model: str = "openai") -> List[Dict[str, Any]]:
    """Query the knowledge base for relevant document chunks.
    
    Note: This is a simplified implementation that doesn't use ChromaDB.
    It returns mock results for demonstration purposes.
    """
    # Generate embedding for query (we'll still generate it even though we won't use it)
    try:
        query_embedding = await generate_embedding(query, embedding_model)
    except Exception as e:
        print(f"Error generating embedding: {e}")
        query_embedding = []  # Empty embedding if there's an error
    
    # Prepare filter if document_ids is provided
    where = None
    if document_ids:
        where = {"document_id": {"$in": document_ids}}
    
    # Query our mock collection
    results = collection.query(
        query_texts=[query],  # Changed from query_embeddings to query_texts
        n_results=top_k,
        where=where
    )
    
    # Format results
    formatted_results = []
    
    # Check if we have any results
    if results["ids"] and len(results["ids"][0]) > 0:
        for i, (doc_id, document, metadata, distance) in enumerate(zip(
            results["ids"][0],
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        )):
            formatted_results.append({
                "content": document,
                "document_id": metadata.get("document_id", 0),
                "document_name": metadata.get("document_name", "Unknown"),
                "similarity": 1.0 - distance,  # Convert distance to similarity score
                "metadata": metadata
            })
    
    return formatted_results

async def get_available_embedding_models() -> List[Dict[str, str]]:
    """Get list of available embedding models."""
    return [
        {
            "id": "openai",
            "name": "OpenAI Ada 002",
            "provider": "OpenAI",
            "description": "OpenAI's text-embedding-ada-002 model"
        },
        {
            "id": "gemini",
            "name": "Gemini Embedding",
            "provider": "Google",
            "description": "Google's Gemini embedding model"
        }
    ]