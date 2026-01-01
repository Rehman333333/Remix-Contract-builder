import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { Code, RocketLaunch, Description, Inventory } from '@mui/icons-material';
import axios from 'axios';

const ContractForm = ({ onDeploy }) => {
  const [formData, setFormData] = useState({
    name: '',
    sourceCode: '',
    network: 'vm',
    constructorArgs: ''
  });
  
  const [templates, setTemplates] = useState({});
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTemplates();
    fetchNetworks();
  }, []);

  // Add error handling for API failures
  useEffect(() => {
    if (error) {
      console.error('ContractForm error:', error);
    }
  }, [error]);

  const fetchTemplates = async () => {
    try {
      setLoadingTemplates(true);
      const response = await axios.get('/api/contracts/templates');
      if (response.data.success) {
        setTemplates(response.data.templates);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      // Set default templates if API fails
      setTemplates({
        'ERC20': `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MyToken {
    string public name = "My Token";
    string public symbol = "MTK";
    uint8 public decimals = 18;
    uint256 public totalSupply = 1000000 * 10**decimals;

    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 value);

    constructor() {
        balanceOf[msg.sender] = totalSupply;
        emit Transfer(address(0), msg.sender, totalSupply);
    }

    function transfer(address to, uint256 value) public returns (bool) {
        require(balanceOf[msg.sender] >= value, "Insufficient balance");
        balanceOf[msg.sender] -= value;
        balanceOf[to] += value;
        emit Transfer(msg.sender, to, value);
        return true;
    }
}`,
        'SimpleStorage': `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SimpleStorage {
    uint256 private value;

    event ValueChanged(uint256 newValue);

    function set(uint256 newValue) public {
        value = newValue;
        emit ValueChanged(newValue);
    }

    function get() public view returns (uint256) {
        return value;
    }
}`
      });
    } finally {
      setLoadingTemplates(false);
    }
  };

  const fetchNetworks = async () => {
    try {
      const response = await axios.get('/api/contracts/networks');
      if (response.data.success) {
        setNetworks(response.data.networks);
      }
    } catch (error) {
      console.error('Error fetching networks:', error);
      // Default networks if API fails
      setNetworks(['vm', 'mainnet', 'goerli', 'sepolia']);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTemplateSelect = (templateName) => {
    const sourceCode = templates[templateName];
    const contractName = templateName === 'SimpleStorage' ? 'SimpleStorage' : 
                        templateName === 'ERC20' ? 'MyToken' : 'MyNFT';
    
    setFormData(prev => ({
      ...prev,
      name: contractName,
      sourceCode: sourceCode
    }));
    
    setSuccess(`Loaded ${templateName} template`);
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const constructorArgs = formData.constructorArgs 
        ? formData.constructorArgs.split(',').map(arg => arg.trim())
        : [];

      const response = await axios.post('/api/contracts/deploy', {
        name: formData.name,
        sourceCode: formData.sourceCode,
        network: formData.network,
        constructorArgs: constructorArgs
      });

      if (response.data.success) {
        setSuccess('Contract deployed successfully!');
        if (onDeploy) {
          onDeploy(response.data.data);
        }
        // Reset form
        setFormData({
          name: '',
          sourceCode: '',
          network: 'vm',
          constructorArgs: ''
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
        <RocketLaunch /> Deploy New Contract
      </Typography>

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

      {/* Contract Templates */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Inventory /> Quick Templates
        </Typography>
        <Grid container spacing={2}>
          {loadingTemplates ? (
            <Grid item xs={12}>
              <CircularProgress size={24} />
            </Grid>
          ) : (
            Object.keys(templates).map((templateName) => (
              <Grid item xs={12} sm={6} md={4} key={templateName}>
                <Card 
                  variant="outlined"
                  sx={{ 
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                  onClick={() => handleTemplateSelect(templateName)}
                >
                  <CardContent>
                    <Typography variant="subtitle1">
                      {templateName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Click to load template
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </Box>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Contract Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., MyToken"
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Network</InputLabel>
              <Select
                name="network"
                value={formData.network}
                label="Network"
                onChange={handleChange}
                required
              >
                {networks.map((network) => (
                  <MenuItem key={network} value={network}>
                    {network.toUpperCase()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Constructor Arguments (comma separated)"
              name="constructorArgs"
              value={formData.constructorArgs}
              onChange={handleChange}
              placeholder="e.g., My Token, MTK, 1000000"
              helperText="Arguments for the constructor function"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Solidity Source Code"
              name="sourceCode"
              value={formData.sourceCode}
              onChange={handleChange}
              required
              multiline
              rows={15}
              placeholder="// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract YourContract {
    // Your code here
}"
              InputProps={{
                style: { fontFamily: 'monospace', fontSize: '14px' }
              }}
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <RocketLaunch />}
              sx={{ minWidth: 200 }}
            >
              {loading ? 'Deploying...' : 'Deploy Contract'}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Paper>
  );
};

export default ContractForm;