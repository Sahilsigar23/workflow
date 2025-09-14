import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Box, Paper, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { toast } from 'react-toastify';
import { v4 as uuidv4 } from 'uuid';

import ComponentPanel from './ComponentPanel';
import NodeConfigPanel from './NodeConfigPanel';
import { fetchWorkflows, saveWorkflow, deleteWorkflow, executeWorkflow } from '../services/api';

// Node types
import UserQueryNode from './nodes/UserQueryNode';
import KnowledgeBaseNode from './nodes/KnowledgeBaseNode';
import LLMEngineNode from './nodes/LLMEngineNode';
import OutputNode from './nodes/OutputNode';

const nodeTypes = {
  userQuery: UserQueryNode,
  knowledgeBase: KnowledgeBaseNode,
  llmEngine: LLMEngineNode,
  output: OutputNode,
};

const WorkflowBuilder = ({ onOpenChat }) => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [workflowId, setWorkflowId] = useState(null);
  const [workflows, setWorkflows] = useState([]);
  const [openSaveDialog, setOpenSaveDialog] = useState(false);
  const [openLoadDialog, setOpenLoadDialog] = useState(false);

  // Load workflows on component mount
  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      const data = await fetchWorkflows();
      setWorkflows(data);
    } catch (error) {
      toast.error('Failed to load workflows');
      console.error('Error loading workflows:', error);
    }
  };

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode = {
        id: `${type}-${uuidv4()}`,
        type,
        position,
        data: { label: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`, config: {} },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const handleSaveWorkflow = async () => {
    if (!workflowName.trim()) {
      toast.error('Please enter a workflow name');
      return;
    }

    try {
      // Ensure nodes and edges are valid arrays before saving
      const workflowData = {
        id: workflowId,
        name: workflowName,
        nodes: Array.isArray(nodes) ? nodes : [],
        edges: Array.isArray(edges) ? edges : [],
        description: ''
      };

      const savedWorkflow = await saveWorkflow(workflowData);
      setWorkflowId(savedWorkflow.id);
      toast.success('Workflow saved successfully');
      setOpenSaveDialog(false);
      loadWorkflows();
    } catch (error) {
      toast.error('Failed to save workflow');
      console.error('Error saving workflow:', error);
    }
  };

  const handleLoadWorkflow = async (workflow) => {
    try {
      setWorkflowName(workflow.name);
      setWorkflowId(workflow.id);
      setNodes(workflow.nodes || []);
      setEdges(workflow.edges || []);
      setOpenLoadDialog(false);
    } catch (error) {
      toast.error('Failed to load workflow');
      console.error('Error loading workflow:', error);
    }
  };

  const handleDeleteWorkflow = async (id) => {
    try {
      await deleteWorkflow(id);
      toast.success('Workflow deleted successfully');
      loadWorkflows();
      if (id === workflowId) {
        // Reset current workflow if the deleted one is currently loaded
        setWorkflowName('New Workflow');
        setWorkflowId(null);
        setNodes([]);
        setEdges([]);
      }
    } catch (error) {
      toast.error('Failed to delete workflow');
      console.error('Error deleting workflow:', error);
    }
  };

  const handleNewWorkflow = () => {
    setWorkflowName('New Workflow');
    setWorkflowId(null);
    setNodes([]);
    setEdges([]);
  };

  const handleNodeConfigChange = (nodeId, config) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              config,
            },
          };
        }
        return node;
      })
    );
  };

  const handleExecuteWorkflow = async () => {
    if (!workflowId) {
      toast.error('Please save the workflow before executing');
      return;
    }

    try {
      await executeWorkflow(workflowId);
      toast.success('Workflow executed successfully');
      onOpenChat(workflowId, workflowName);
    } catch (error) {
      toast.error('Failed to execute workflow');
      console.error('Error executing workflow:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100%' }}>
      <ComponentPanel />
      <Box
        sx={{
          flexGrow: 1,
          height: '100%',
          position: 'relative',
        }}
        ref={reactFlowWrapper}
      >
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
          >
            <Controls />
            <Background variant="dots" gap={12} size={1} />
            <Panel position="top-right">
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setOpenSaveDialog(true)}
                >
                  Save
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={() => setOpenLoadDialog(true)}
                >
                  Load
                </Button>
                <Button
                  variant="outlined"
                  color="primary"
                  onClick={handleNewWorkflow}
                >
                  New
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleExecuteWorkflow}
                  disabled={!workflowId}
                >
                  Execute & Chat
                </Button>
              </Box>
            </Panel>
            <Panel position="top-left">
              <Typography variant="h6">{workflowName}</Typography>
            </Panel>
          </ReactFlow>
        </ReactFlowProvider>
      </Box>
      {selectedNode && (
        <NodeConfigPanel
          node={selectedNode}
          onConfigChange={(config) => handleNodeConfigChange(selectedNode.id, config)}
        />
      )}

      {/* Save Dialog */}
      <Dialog open={openSaveDialog} onClose={() => setOpenSaveDialog(false)}>
        <DialogTitle>Save Workflow</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Workflow Name"
            fullWidth
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSaveDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveWorkflow} color="primary">
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Load Dialog */}
      <Dialog
        open={openLoadDialog}
        onClose={() => setOpenLoadDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Load Workflow</DialogTitle>
        <DialogContent>
          {workflows.length === 0 ? (
            <Typography>No saved workflows found.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {workflows.map((workflow) => (
                <Paper
                  key={workflow.id}
                  elevation={3}
                  sx={{
                    p: 2,
                    width: '200px',
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.04)' },
                  }}
                  onClick={() => handleLoadWorkflow(workflow)}
                >
                  <Typography variant="subtitle1" noWrap>
                    {workflow.name}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenChat(workflow.id, workflow.name);
                      }}
                    >
                      Chat
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteWorkflow(workflow.id);
                      }}
                    >
                      Delete
                    </Button>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLoadDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkflowBuilder;