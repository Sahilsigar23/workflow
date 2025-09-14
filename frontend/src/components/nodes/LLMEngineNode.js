import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';

const LLMEngineNode = ({ data, isConnectable }) => {
  return (
    <Box
      sx={{
        padding: '10px',
        borderRadius: '5px',
        backgroundColor: '#f9e0d4',
        border: '1px solid #efac75',
        width: '180px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <SmartToyIcon fontSize="small" sx={{ mr: 1 }} />
        <Typography variant="subtitle2">LLM Engine</Typography>
      </Box>
      <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {data.config?.model || 'Default model'}
      </Typography>
      <Handle
        type="target"
        position={Position.Top}
        id="in"
        isConnectable={isConnectable}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="out"
        isConnectable={isConnectable}
      />
    </Box>
  );
};

export default memo(LLMEngineNode);