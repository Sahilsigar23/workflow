import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';

const KnowledgeBaseNode = ({ data, isConnectable }) => {
  return (
    <Box
      sx={{
        padding: '10px',
        borderRadius: '5px',
        backgroundColor: '#d8f3d8',
        border: '1px solid #7dcd7d',
        width: '180px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <StorageIcon fontSize="small" sx={{ mr: 1 }} />
        <Typography variant="subtitle2">Knowledge Base</Typography>
      </Box>
      <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {data.config?.documentId ? 'Document selected' : 'No document selected'}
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

export default memo(KnowledgeBaseNode);