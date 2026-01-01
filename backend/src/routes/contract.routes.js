const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contract.controller');

// Health check
router.get('/health', contractController.healthCheck);

// Get available contract templates
router.get('/templates', contractController.getTemplates);

// Get available networks
router.get('/networks', contractController.getNetworks);

// Get all deployed contracts
router.get('/contracts', contractController.getContracts);

// Refresh contracts from Circle API
router.post('/contracts/refresh', contractController.refreshContracts);

// Compile and deploy contract
router.post('/deploy', contractController.compileAndDeploy);

module.exports = router;https://file+.vscode-resource.vscode-cdn.net/var/folders/00/kf6hx1_j1tl3dzs348wckpr40000gp/T/TemporaryItems/NSIRD_screencaptureui_VC4TG1/Screenshot%202026-01-01%20at%203.26.06%E2%80%AFpm.png?version%3D1767263184028