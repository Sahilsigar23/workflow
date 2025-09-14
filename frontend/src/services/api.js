import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Document APIs
export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/api/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const fetchDocuments = async () => {
  const response = await api.get('/api/documents');
  return response.data;
};

export const deleteDocument = async (id) => {
  const response = await api.delete(`/api/documents/${id}`);
  return response.data;
};

// Workflow APIs
export const saveWorkflow = async (workflow) => {
  // Ensure nodes and edges are arrays
  const workflowData = {
    ...workflow,
    nodes: Array.isArray(workflow.nodes) ? workflow.nodes : [],
    edges: Array.isArray(workflow.edges) ? workflow.edges : []
  };
  
  if (workflow.id) {
    const response = await api.put(`/api/workflows/${workflow.id}`, workflowData);
    return response.data;
  } else {
    const response = await api.post('/api/workflows', workflowData);
    return response.data;
  }
};

export const fetchWorkflows = async () => {
  const response = await api.get('/api/workflows');
  return response.data;
};

export const fetchWorkflow = async (id) => {
  const response = await api.get(`/api/workflows/${id}`);
  return response.data;
};

export const deleteWorkflow = async (id) => {
  const response = await api.delete(`/api/workflows/${id}`);
  return response.data;
};

export const executeWorkflow = async (id) => {
  const response = await api.post(`/api/workflows/${id}/execute`);
  return response.data;
};

// Chat APIs
export const fetchChatHistory = async (workflowId) => {
  const response = await api.get(`/api/chat/${workflowId}`);
  return response.data;
};

export const sendChatMessage = async (workflowId, message) => {
  const response = await api.post(`/api/chat/${workflowId}`, { message });
  return response.data;
};

// LLM APIs
export const getAvailableLLMModels = async () => {
  const response = await api.get('/api/llm/models');
  return response.data;
};

// Embedding APIs
export const getAvailableEmbeddingModels = async () => {
  const response = await api.get('/api/embeddings/models');
  return response.data;
};

export const queryKnowledgeBase = async (query, documentId, model, resultCount) => {
  const response = await api.post('/api/embeddings/query', {
    query,
    document_id: documentId,
    model,
    result_count: resultCount,
  });
  return response.data;
};

export default api;