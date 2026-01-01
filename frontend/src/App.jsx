import React, { useState } from 'react';
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Box,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Alert,
  Snackbar
} from '@mui/material';
import { Code, CloudUpload } from '@mui/icons-material';
import ContractForm from './components/ContractForm';
import USDCDeployForm from './components/USDCDeployForm';
import DeploymentStatus from './components/DeploymentStatus';
import ContractList from './components/ContractList';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  const [recentDeployment, setRecentDeployment] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const handleDeploy = (deployment) => {
    setRecentDeployment(deployment);
    showNotification('Contract deployed successfully!', 'success');
  };

  const showNotification = (message, severity = 'success') => {
    setNotification({
      open: true,
      message,
      severity
    });
  };

  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Code sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Circle Contract Builder
          </Typography>
          <Typography variant="body2">
            Deploy smart contracts using Circle API
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            <CloudUpload sx={{ verticalAlign: 'middle', mr: 2 }} />
            Smart Contract Deployment Platform
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Create, compile, and deploy Ethereum smart contracts directly to Circle's blockchain.
            No manual compilation needed - everything happens automatically through API!
          </Typography>
          <Alert severity="info" sx={{ mb: 3 }}>
            <strong>Prerequisite:</strong> Make sure the backend API is running at http://localhost:3001
          </Alert>
        </Box>

        {/* Recent Deployment Status */}
        {recentDeployment && (
          <DeploymentStatus deployment={recentDeployment} />
        )}

        {/* USDC Deploy Form */}
        <USDCDeployForm onDeploy={handleDeploy} />

        {/* Contract Form */}
        <ContractForm onDeploy={handleDeploy} />

        {/* Contract List */}
        <ContractList />

        {/* Notification Snackbar */}
        <Snackbar
          open={notification.open}
          autoHideDuration={6000}
          onClose={handleCloseNotification}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert 
            onClose={handleCloseNotification} 
            severity={notification.severity}
            variant="filled"
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Container>

      <Box 
        component="footer" 
        sx={{ 
          py: 3, 
          px: 2, 
          mt: 'auto', 
          backgroundColor: (theme) => theme.palette.grey[100]
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" align="center">
            Circle Contract Builder • Powered by Circle Web3 Services • {new Date().getFullYear()}
          </Typography>
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;