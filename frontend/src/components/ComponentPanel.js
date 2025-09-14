import React from 'react';
import { Box, Paper, Typography, Divider } from '@mui/material';
import { styled } from '@mui/material/styles';

// Component types
const componentTypes = [
  {
    type: 'userQuery',
    label: 'User Query',
    description: 'Entry point for user questions',
    color: '#d4f1f9',
    borderColor: '#75c6ef',
  },
  {
    type: 'knowledgeBase',
    label: 'Knowledge Base',
    description: 'Search document embeddings',
    color: '#d8f3d8',
    borderColor: '#7dcd7d',
  },
  {
    type: 'llmEngine',
    label: 'LLM Engine',
    description: 'Generate AI responses',
    color: '#f9e0d4',
    borderColor: '#efac75',
  },
  {
    type: 'output',
    label: 'Output',
    description: 'Final response to user',
    color: '#e0d4f9',
    borderColor: '#ac75ef',
  },
];

const ComponentItem = styled(Paper)(({ theme, color, bordercolor }) => ({
  padding: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
  backgroundColor: color,
  borderLeft: `4px solid ${bordercolor}`,
  cursor: 'grab',
  '&:hover': {
    boxShadow: theme.shadows[3],
  },
}));

const ComponentPanel = () => {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Box
      sx={{
        width: 250,
        height: '100%',
        p: 2,
        borderRight: '1px solid #eee',
        backgroundColor: '#f8f8f8',
        overflowY: 'auto',
      }}
    >
      <Typography variant="h6" gutterBottom>
        Components
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Drag components to the canvas to build your workflow
      </Typography>
      <Divider sx={{ mb: 2 }} />

      {componentTypes.map((component) => (
        <ComponentItem
          key={component.type}
          elevation={1}
          color={component.color}
          bordercolor={component.borderColor}
          onDragStart={(event) => onDragStart(event, component.type)}
          draggable
        >
          <Typography variant="subtitle2">{component.label}</Typography>
          <Typography variant="body2" color="text.secondary">
            {component.description}
          </Typography>
        </ComponentItem>
      ))}
    </Box>
  );
};

export default ComponentPanel;