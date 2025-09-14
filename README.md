# AI Workflow Builder

A No-Code/Low-Code web application that enables users to visually create and interact with intelligent workflows. The application allows users to configure a flow of components that handle user input, extract knowledge from documents, interact with language models, and return answers through a chat interface.

## Tech Stack

- **Frontend**: React.js with React Flow for drag-and-drop functionality
- **Backend**: FastAPI
- **Database**: PostgreSQL
- **Vector Store**: ChromaDB
- **Embedding Models**: OpenAI Embeddings, Gemini
- **LLM**: OpenAI GPT, Gemini
- **Web Search Tool**: SerpAPI | Brave
- **Text Extraction**: PyMuPDF

## Core Components

1. **User Query Component**
   - Accepts user queries via a simple interface
   - Serves as the entry point for the workflow
   - Sends the query forward to the next connected component

2. **KnowledgeBase Component**
   - Allows uploading and processing of documents (e.g., PDFs)
   - Extracts text from files
   - Generates embeddings from the text
   - Stores embeddings in a vector store
   - Retrieves relevant context based on the user query

3. **LLM Engine Component**
   - Accepts query from the User Query Component
   - Accepts optional context from the KnowledgeBase Component
   - Accepts optional custom prompt
   - Sends request to an LLM to generate a response
   - Optionally uses SerpAPI to retrieve information from the web
   - Outputs a response and sends it to the Output Component

4. **Output Component**
   - Displays the final response to the user
   - Functions as a chat interface
   - Follow-up questions re-run the workflow using the same logic

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- Python (v3.8 or higher)
- PostgreSQL
- API keys for OpenAI, Gemini, and SerpAPI (as needed)

### Frontend Setup

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

### Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload
```

### Database Setup

```bash
# Create a PostgreSQL database
createdb ai_workflow_builder

# The application will handle migrations automatically on startup
```

## Usage

1. Access the application at http://localhost:3000
2. Drag components from the Component Library Panel onto the Workspace Panel
3. Connect the components to create a workflow
4. Configure each component by clicking on it and using the Node Configuration Panel
5. Save your workflow using the Save button
6. Execute your workflow and interact with it through the chat interface


## API Documentation

Once the backend is running, you can access the API documentation at:

```
http://localhost:8000/docs
```

## Project Structure

```
ai-workflow-builder/
├── frontend/           # React frontend application
│   ├── public/         # Static files
│   └── src/            # Source code
│       ├── components/ # React components
│       ├── hooks/      # Custom React hooks
│       ├── services/   # API services
│       └── utils/      # Utility functions
├── backend/            # FastAPI backend application
│   ├── api/            # API endpoints
│   ├── core/           # Core functionality
│   ├── db/             # Database models and connections
│   ├── services/       # Business logic services
│   └── utils/          # Utility functions
└── README.md           # Project documentation
```