import React, { useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/Header';
import WorkflowBuilder from './components/WorkflowBuilder';
import ChatModal from './components/ChatModal';
import DocumentUpload from './components/DocumentUpload';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [workflowId, setWorkflowId] = useState(null);
  const [workflowName, setWorkflowName] = useState('');
  const [currentView, setCurrentView] = useState('workflow'); // 'workflow' or 'documents'

  const handleOpenChat = (id, name) => {
    setWorkflowId(id);
    setWorkflowName(name);
    setIsChatOpen(true);
  };

  const handleCloseChat = () => {
    setIsChatOpen(false);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <Header onViewChange={handleViewChange} currentView={currentView} />
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          {currentView === 'workflow' ? (
            <WorkflowBuilder onOpenChat={handleOpenChat} />
          ) : (
            <DocumentUpload />
          )}
        </Box>
        <ChatModal 
          open={isChatOpen} 
          onClose={handleCloseChat} 
          workflowId={workflowId}
          workflowName={workflowName}
        />
        <ToastContainer position="bottom-right" />
      </Box>
    </ThemeProvider>
  );
}

export default App;