import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Code,
  ContentCopy,
  OpenInNew,
  Delete,
  Visibility,
  SmartToy
} from '@mui/icons-material';
import axios from 'axios';

const ContractList = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedContract, setSelectedContract] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [interactDialogOpen, setInteractDialogOpen] = useState(false);
  const [interactionResult, setInteractionResult] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/contracts/contracts');
      if (response.data.success) {
        setContracts(response.data.contracts);
      }
    } catch (error) {
      setError('Failed to load contracts');
      console.error('Error fetching contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshContracts = async () => {
    try {
      setRefreshing(true);
      setError('');
      const response = await axios.post('/api/contracts/contracts/refresh');
      if (response.data.success) {
        console.log(`🔄 Refreshed: Found ${response.data.contractCount} contracts from Circle Dashboard`);
        console.log('📋 Contract addresses:', response.data.contractAddresses);
        setContracts(response.data.allContracts);
      }
    } catch (error) {
      setError('Failed to refresh contracts from Circle');
      console.error('Error refreshing contracts:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const viewContractDetails = (contract) => {
    setSelectedContract(contract);
    setDialogOpen(true);
  };

  const openInteractDialog = (contract) => {
    setSelectedContract(contract);
    setInteractDialogOpen(true);
  };

  const handleInteract = async (method, params) => {
    // This is a simplified interaction - in a real app, 
    // you would use web3.js or ethers.js to interact with the contract
    setInteractionResult(`Calling ${method} with params: ${JSON.stringify(params)}`);
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  if (loading) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body2" sx={{ mt: 2 }}>
          Loading contracts...
        </Typography>
      </Paper>
    );
  }

  if (contracts.length === 0) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Code sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          No Contracts Deployed Yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Deploy your first contract using the form above!
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <SmartToy /> Deployed Contracts ({contracts.length})
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Code />}
            onClick={refreshContracts}
            disabled={refreshing}
            size="small"
          >
            {refreshing ? 'Refreshing...' : 'Refresh from Circle'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <List>
          {contracts.map((contract) => {
            const contractKey = contract.contractId || contract.contractAddress || `contract_${Math.random()}`;
            const contractAddress = contract.address || contract.contractAddress;
            const contractName = contract.contractName || `Contract ${contractAddress ? formatAddress(contractAddress) : 'Unknown'}`;
            const contractType = contract.type || 'local';

            return (
              <ListItem
                key={contractKey}
                divider
                secondaryAction={
                  contractAddress ? (
                    <Box>
                      <Tooltip title="View Details">
                        <IconButton onClick={() => viewContractDetails(contract)}>
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      {contractType === 'circle' && (
                        <Tooltip title="USDC Splitter">
                          <IconButton onClick={() => openInteractDialog(contract)}>
                            <SmartToy />
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title="Copy Address">
                        <IconButton onClick={() => copyToClipboard(contractAddress)}>
                          <ContentCopy />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ) : null
                }
              >
                <ListItemIcon>
                  <Code />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="subtitle1">
                        {contractName}
                      </Typography>
                      <Chip
                        label={`${contract.network.toUpperCase()} ${contractType === 'circle' ? '(Circle)' : '(Local)'}`}
                        size="small"
                        color={contractType === 'circle' ? 'secondary' : 'primary'}
                        variant="outlined"
                      />
                      {contract.type === 'circle' && (
                        <Chip
                          label="USDC Splitter"
                          size="small"
                          color="success"
                          variant="filled"
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      {contractAddress && (
                        <Typography variant="body2" component="span">
                          {formatAddress(contractAddress)}
                        </Typography>
                      )}
                      <Typography variant="caption" display="block" color="text.secondary">
                        {contract.timestamp ? new Date(contract.timestamp).toLocaleString() : 'Deployed via Circle'}
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            );
          })}
        </List>
      </Paper>

      {/* Contract Details Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        {selectedContract && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center" gap={1}>
                <Code /> {selectedContract.contractName} Details
              </Box>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>Contract Address</Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', mb: 2 }}>
                  {selectedContract.address}
                </Typography>

                <Typography variant="subtitle2" gutterBottom>Network</Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {selectedContract.network.toUpperCase()}
                </Typography>

                <Typography variant="subtitle2" gutterBottom>Transaction Hash</Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', mb: 2 }}>
                  {selectedContract.transactionHash}
                </Typography>

                <Typography variant="subtitle2" gutterBottom>Deployment Time</Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {new Date(selectedContract.timestamp).toLocaleString()}
                </Typography>

                <Typography variant="subtitle2" gutterBottom>ABI (Preview)</Typography>
                <Box sx={{ 
                  bgcolor: 'grey.50', 
                  p: 2, 
                  borderRadius: 1,
                  maxHeight: 200,
                  overflow: 'auto',
                  fontFamily: 'monospace',
                  fontSize: '0.8rem'
                }}>
                  {JSON.stringify(selectedContract.abi, null, 2)}
                </Box>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => copyToClipboard(selectedContract.address)}>
                Copy Address
              </Button>
              <Button onClick={() => copyToClipboard(JSON.stringify(selectedContract.abi))}>
                Copy ABI
              </Button>
              <Button onClick={() => setDialogOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Interact Dialog */}
      <Dialog open={interactDialogOpen} onClose={() => setInteractDialogOpen(false)} maxWidth="sm" fullWidth>
        {selectedContract && (
          <>
            <DialogTitle>Interact with {selectedContract.contractName}</DialogTitle>
            <DialogContent>
              <Typography variant="body2" color="text.secondary" paragraph>
                Contract address: {formatAddress(selectedContract.address)}
              </Typography>
              
              <TextField
                fullWidth
                label="Method Name"
                placeholder="e.g., transfer"
                margin="normal"
              />
              
              <TextField
                fullWidth
                label="Parameters (JSON)"
                placeholder='e.g., ["0x...", "100"]'
                margin="normal"
                multiline
                rows={3}
              />
              
              {interactionResult && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  {interactionResult}
                </Alert>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setInteractDialogOpen(false)}>Cancel</Button>
              <Button variant="contained" onClick={() => handleInteract('method', [])}>
                Execute
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
};

export default ContractList;