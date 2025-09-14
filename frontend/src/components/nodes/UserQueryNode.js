import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Box, Typography } from '@mui/material';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';

const UserQueryNode = ({ data, isConnectable }) => {
  return (
    <Box
      sx={{
        padding: '10px',
        borderRadius: '5px',
        backgroundColor: '#d4f1f9',
        border: '1px solid #75c6ef',
        width: '180px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <QuestionAnswerIcon fontSize="small" sx={{ mr: 1 }} />
        <Typography variant="subtitle2">User Query</Typography>
      </Box>
      <Typography variant="body2" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {data.config?.defaultQuery ? `Default: ${data.config.defaultQuery.substring(0, 20)}${data.config.defaultQuery.length > 20 ? '...' : ''}` : 'Entry point for user questions'}
      </Typography>
      <Handle
        type="source"
        position={Position.Bottom}
        id="out"
        isConnectable={isConnectable}
      />
    </Box>
  );
};

export default memo(UserQueryNode);