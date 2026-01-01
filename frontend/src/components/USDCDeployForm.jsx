import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import { Payment, AccountBalanceWallet, Launch } from '@mui/icons-material';
import axios from 'axios';

const USDCDeployForm = ({ onDeploy }) => {
  const [formData, setFormData] = useState({
    receiveWallet: '',
    feeWallet: '',
    name: 'SplitterUSDCUSER'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await axios.post('/api/usdc/deploy-splitter', formData);

      if (response.data.success) {
        setSuccess('USDC Splitter contract deployment initiated successfully!');
        if (onDeploy) {
          onDeploy({
            ...response.data.data,
            type: 'usdc-splitter'
          });
        }
        // Reset form
        setFormData({
          receiveWallet: '',
          feeWallet: '',
          name: 'SplitterUSDCUSER'
        });
      } else {
        setError(response.data.error || 'Deployment failed');
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to deploy contract');
      console.error('Deployment error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
      <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Payment /> Deploy USDC Splitter Contract
      </Typography>

      <Typography variant="body2" color="text.secondary" paragraph>
        Deploy a USDC payment splitter contract to Circle's blockchain. The contract will split incoming USDC payments,
        taking a 0.30 USDC fee and forwarding the remainder to your specified receive wallet.
      </Typography>

      <Divider sx={{ my: 3 }} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Receive Wallet Address"
              name="receiveWallet"
              value={formData.receiveWallet}
              onChange={handleChange}
              required
              placeholder="0x..."
              helperText="The wallet address that will receive the split USDC payments"
              InputProps={{
                startAdornment: <AccountBalanceWallet sx={{ mr: 1, color: 'action.active' }} />
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Fee Wallet Address"
              name="feeWallet"
              value={formData.feeWallet}
              onChange={handleChange}
              required
              placeholder="0x..."
              helperText="The wallet address that will receive the 0.30 USDC fee per transaction"
              InputProps={{
                startAdornment: <AccountBalanceWallet sx={{ mr: 1, color: 'action.active' }} />
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Contract Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="SplitterUSDCUSER"
              helperText="Optional: Custom name for your deployed contract"
            />
          </Grid>

          <Grid item xs={12}>
            <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Contract Details
                </Typography>
                <Typography variant="body2">
                  • Deploys to: Sepolia Testnet<br/>
                  • USDC Contract: 0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238<br/>
                  • Fee Amount: 0.30 USDC per transaction<br/>
                  • Split Logic: Fee to contract owner, remainder to receive wallet
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Launch />}
              sx={{ minWidth: 200 }}
            >
              {loading ? 'Deploying...' : 'Deploy USDC Splitter'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default USDCDeployForm;