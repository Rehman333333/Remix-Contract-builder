import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Divider,
  IconButton,
  Tooltip,
  LinearProgress
} from '@mui/material';
import {
  CheckCircle,
  Error,
  Pending,
  ContentCopy,
  OpenInNew,
  Code
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StatusChip = styled(Chip)(({ theme, status }) => ({
  backgroundColor: status === 'deployed' 
    ? theme.palette.success.light
    : status === 'failed'
    ? theme.palette.error.light
    : theme.palette.warning.light,
  color: status === 'deployed' 
    ? theme.palette.success.dark
    : status === 'failed'
    ? theme.palette.error.dark
    : theme.palette.warning.dark,
}));

const DeploymentStatus = ({ deployment, loading }) => {
  if (loading) {
    return (
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Deployment in Progress
        </Typography>
        <LinearProgress sx={{ my: 2 }} />
        <Typography variant="body2" color="text.secondary">
          Compiling and deploying your contract...
        </Typography>
      </Paper>
    );
  }

  if (!deployment) return null;

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const openInEtherscan = (address, network) => {
    const explorers = {
      mainnet: `https://etherscan.io/address/${address}`,
      goerli: `https://goerli.etherscan.io/address/${address}`,
      sepolia: `https://sepolia.etherscan.io/address/${address}`,
      polygon: `https://polygonscan.com/address/${address}`,
    };
    
    const url = explorers[network] || `https://${network}.etherscan.io/address/${address}`;
    window.open(url, '_blank');
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircle color="success" /> Deployment Successful!
        </Typography>
        <StatusChip 
          label="Deployed" 
          status="deployed" 
          icon={<CheckCircle />}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Contract Details
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Typography variant="body1">
            <strong>Name:</strong> {deployment.contractName}
          </Typography>
          <Chip 
            size="small" 
            label={deployment.network.toUpperCase()} 
            color="primary"
            variant="outlined"
          />
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Contract Address
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Code />
          <Typography 
            variant="body1" 
            sx={{ 
              fontFamily: 'monospace',
              bgcolor: 'action.hover',
              p: 1,
              borderRadius: 1,
              flex: 1
            }}
          >
            {deployment.address}
          </Typography>
          <Tooltip title="Copy address">
            <IconButton size="small" onClick={() => copyToClipboard(deployment.address)}>
              <ContentCopy fontSize="small" />
            </IconButton>
          </Tooltip>
          {deployment.network !== 'vm' && (
            <Tooltip title="View on block explorer">
              <IconButton 
                size="small" 
                onClick={() => openInEtherscan(deployment.address, deployment.network)}
              >
                <OpenInNew fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Transaction Hash
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography 
            variant="body2" 
            sx={{ 
              fontFamily: 'monospace',
              bgcolor: 'action.hover',
              p: 1,
              borderRadius: 1,
              flex: 1,
              fontSize: '0.8rem'
            }}
          >
            {deployment.transactionHash}
          </Typography>
          <Tooltip title="Copy hash">
            <IconButton size="small" onClick={() => copyToClipboard(deployment.transactionHash)}>
              <ContentCopy fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          Deployment Time
        </Typography>
        <Typography variant="body2">
          {new Date(deployment.timestamp).toLocaleString()}
        </Typography>
      </Box>
    </Paper>
  );
};

export default DeploymentStatus;