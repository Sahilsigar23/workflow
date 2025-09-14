from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
import os
# import fitz  # PyMuPDF - Removed dependency
from typing import List, Dict, Any, Optional

from db.models import Document, DocumentChunk
from services.embedding_service import create_embeddings

async def process_document(db: AsyncSession, filename: str, file_path: str, content_type: str, size: int) -> Document:
    """Process a document, extract text, create chunks, and generate embeddings."""
    # Create document record
    document = Document(
        filename=filename,
        file_path=file_path,
        content_type=content_type,
        size=size
    )
    db.add(document)
    await db.commit()
    await db.refresh(document)
    
    # Extract text from PDF
    chunks = await extract_text_from_pdf(file_path)
    
    # Create document chunks
    for i, chunk_text in enumerate(chunks):
        chunk = DocumentChunk(
            document_id=document.id,
            content=chunk_text,
            chunk_index=i,
            chunk_metadata={"page": i // 2 + 1}  # Approximate page number
        )
        db.add(chunk)
    
    await db.commit()
    
    # Generate embeddings for chunks
    await create_embeddings(db, document.id)
    
    return document

async def extract_text_from_pdf(file_path: str, chunk_size: int = 1000) -> List[str]:
    """Extract text from PDF and split into chunks.
    
    Note: This is a simplified version that doesn't use PyMuPDF.
    It returns a placeholder chunk for demonstration purposes.
    """
    # Return a placeholder chunk since we can't extract text without PyMuPDF
    return ["This is a placeholder text chunk. PDF text extraction is disabled because PyMuPDF is not installed."]

async def get_document_by_id(db: AsyncSession, document_id: int) -> Optional[Document]:
    """Get a document by ID."""
    result = await db.execute(select(Document).where(Document.id == document_id))
    return result.scalars().first()

async def get_all_documents(db: AsyncSession) -> List[Document]:
    """Get all documents."""
    result = await db.execute(select(Document))
    return result.scalars().all()

async def delete_document(db: AsyncSession, document: Document) -> None:
    """Delete a document and its associated chunks and embeddings."""
    # Delete the file from disk
    try:
        if os.path.exists(document.file_path):
            os.remove(document.file_path)
    except Exception as e:
        print(f"Error deleting file: {e}")
    
    # Delete document from database (cascade will delete chunks)
    await db.delete(document)
    await db.commit()