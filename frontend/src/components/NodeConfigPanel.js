import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField, FormControl, InputLabel, Select, MenuItem, Slider, Switch, FormControlLabel, Divider } from '@mui/material';
import { fetchDocuments } from '../services/api';

const NodeConfigPanel = ({ node, onConfigChange }) => {
  const [config, setConfig] = useState(node.data.config || {});
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    setConfig(node.data.config || {});
  }, [node]);

  useEffect(() => {
    // Fetch documents for knowledgeBase node type
    if (node.type === 'knowledgeBase') {
      const loadDocuments = async () => {
        try {
          const docs = await fetchDocuments();
          setDocuments(docs);
        } catch (error) {
          console.error('Error loading documents:', error);
        }
      };
      loadDocuments();
    }
  }, [node.type]);

  const handleConfigChange = (key, value) => {
    const updatedConfig = { ...config, [key]: value };
    setConfig(updatedConfig);
    onConfigChange(updatedConfig);
  };

  const renderConfigFields = () => {
    switch (node.type) {
      case 'userQuery':
        return (
          <>
            <Typography variant="subtitle2" gutterBottom>
              User Query Configuration
            </Typography>
            <TextField
              fullWidth
              margin="normal"
              label="Default Query"
              value={config.defaultQuery || ''}
              onChange={(e) => handleConfigChange('defaultQuery', e.target.value)}
              helperText="Default query to use if none provided"
            />
          </>
        );

      case 'knowledgeBase':
        return (
          <>
            <Typography variant="subtitle2" gutterBottom>
              Knowledge Base Configuration
            </Typography>
            <FormControl fullWidth margin="normal">
              <InputLabel>Document</InputLabel>
              <Select
                value={config.documentId || ''}
                onChange={(e) => handleConfigChange('documentId', e.target.value)}
                label="Document"
              >
                <MenuItem value="">None</MenuItem>
                {documents.map((doc) => (
                  <MenuItem key={doc.id} value={doc.id}>
                    {doc.filename}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Embedding Model</InputLabel>
              <Select
                value={config.embeddingModel || 'openai'}
                onChange={(e) => handleConfigChange('embeddingModel', e.target.value)}
                label="Embedding Model"
              >
                <MenuItem value="openai">OpenAI</MenuItem>
                <MenuItem value="gemini">Google Gemini</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ mt: 2 }}>
              <Typography gutterBottom>Result Count</Typography>
              <Slider
                value={config.resultCount || 3}
                onChange={(_, value) => handleConfigChange('resultCount', value)}
                step={1}
                marks
                min={1}
                max={10}
                valueLabelDisplay="auto"
              />
            </Box>
          </>
        );

      case 'llmEngine':
        return (
          <>
            <Typography variant="subtitle2" gutterBottom>
              LLM Engine Configuration
            </Typography>
            <FormControl fullWidth margin="normal">
              <InputLabel>Model</InputLabel>
              <Select
                value={config.model || 'gpt-3.5-turbo'}
                onChange={(e) => handleConfigChange('model', e.target.value)}
                label="Model"
              >
                <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                <MenuItem value="gpt-4">GPT-4</MenuItem>
                <MenuItem value="gemini-pro">Gemini Pro</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              margin="normal"
              label="System Prompt"
              multiline
              rows={4}
              value={config.systemPrompt || ''}
              onChange={(e) => handleConfigChange('systemPrompt', e.target.value)}
              helperText="Instructions for the LLM"
            />
            <Box sx={{ mt: 2 }}>
              <Typography gutterBottom>Temperature</Typography>
              <Slider
                value={config.temperature || 0.7}
                onChange={(_, value) => handleConfigChange('temperature', value)}
                step={0.1}
                marks
                min={0}
                max={1}
                valueLabelDisplay="auto"
              />
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={config.webSearch || false}
                  onChange={(e) => handleConfigChange('webSearch', e.target.checked)}
                />
              }
              label="Enable Web Search"
            />
          </>
        );

      case 'output':
        return (
          <>
            <Typography variant="subtitle2" gutterBottom>
              Output Configuration
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={config.formatMarkdown || true}
                  onChange={(e) => handleConfigChange('formatMarkdown', e.target.checked)}
                />
              }
              label="Format as Markdown"
            />
            <TextField
              fullWidth
              margin="normal"
              label="Output Template"
              multiline
              rows={4}
              value={config.template || ''}
              onChange={(e) => handleConfigChange('template', e.target.value)}
              helperText="Template for formatting output (use {{content}} as placeholder)"
            />
          </>
        );

      default:
        return <Typography>Select a node to configure</Typography>;
    }
  };

  return (
    <Box
      sx={{
        width: 300,
        height: '100%',
        p: 2,
        borderLeft: '1px solid #eee',
        backgroundColor: '#f8f8f8',
        overflowY: 'auto',
      }}
    >
      <Typography variant="h6" gutterBottom>
        Node Configuration
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {node.data.label}
      </Typography>
      <Divider sx={{ my: 2 }} />
      {renderConfigFields()}
    </Box>
  );
};

export default NodeConfigPanel;