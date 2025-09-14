import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';
import OutputIcon from '@mui/icons-material/Output';

const OutputNode = ({ data, isConnectable }) => {
  return (
    <Box
      sx={{
        padding: '10px',
        borderRadius: '5px',
        backgroundColor: '#e0d4f9',
        border: '1px solid #ac75ef',
        width: '180px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <OutputIcon fontSize="small" sx={{ mr: 1 }} />
        <Typography variant="subtitle2">Output</Typography>
      </Box>
      <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {data.config?.formatMarkdown !== false ? 'Markdown formatting enabled' : 'Plain text output'}
      </Typography>
      <Handle
        type="target"
        position={Position.Top}
        id="in"
        isConnectable={isConnectable}
      />
    </Box>
  );
};

export default memo(OutputNode);