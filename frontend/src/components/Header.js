import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DescriptionIcon from '@mui/icons-material/Description';

const Header = ({ onViewChange, currentView }) => {
  const handleTabChange = (event, newValue) => {
    onViewChange(newValue);
  };

  return (
    <AppBar position="static" color="primary" elevation={0}>
      <Toolbar>
        <Box display="flex" alignItems="center" sx={{ mr: 4 }}>
          <AutoAwesomeIcon sx={{ mr: 1 }} />
          <Typography variant="h6" component="div">
            AI Workflow Builder
          </Typography>
        </Box>
        
        <Tabs 
          value={currentView} 
          onChange={handleTabChange}
          textColor="inherit"
          indicatorColor="secondary"
        >
          <Tab 
            value="workflow" 
            label="Workflows" 
            icon={<AutoAwesomeIcon />}
            iconPosition="start"
          />
          <Tab 
            value="documents" 
            label="Documents" 
            icon={<DescriptionIcon />}
            iconPosition="start"
          />
        </Tabs>
      </Toolbar>
    </AppBar>
  );
};

export default Header;