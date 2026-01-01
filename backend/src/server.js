// backend/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const contractRoutes = require('./routes/contract.routes');
const usdcRoutes = require('./routes/usdc.routes');
const CircleService = require('./services/circleService');
const USDCWatcher = require('./services/usdcWatcher');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global state for monitoring
let watcher = null;
let contractAddresses = [];
let circleService = null;

// Configuration for monitoring
const monitoringConfig = {
  rpcUrl: `https://sepolia.infura.io/v3/${process.env.INFURA_API_KEY}`,
  wsUrl: `wss://sepolia.infura.io/ws/v3/${process.env.INFURA_API_KEY}`,
  get contractAddresses() { return contractAddresses; },
  set contractAddresses(newAddresses) {
    contractAddresses = newAddresses;
  },
  usdcAddress: process.env.USDC_ADDRESS,
  circleApiKey: process.env.CIRCLE_API_KEY,
  circleWalletId: process.env.CIRCLE_WALLET_ID,
  processHistoricalTransfers: process.env.PROCESS_HISTORICAL_TRANSFERS === 'true'
};

// Routes
app.use('/api/contracts', contractRoutes);
app.use('/api/usdc', usdcRoutes);

// Welcome route
app.get('/', (req, res) => {
  res.json({
    service: 'USDC Auto-Splitter API',
    status: watcher?.isRunning ? 'running' : 'stopped',
    contracts: contractAddresses.length,
    transfersDetected: watcher?.eventsDetected || 0,
    splitsExecuted: watcher?.splitsExecuted || 0
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Load contracts from Circle API or storage
async function loadContractsFromAPI() {
  try {
    // Validate environment configuration
    if (!process.env.CIRCLE_API_KEY) {
      console.log('❌ CIRCLE_API_KEY not configured - contract discovery disabled');
      contractAddresses = [];
      return;
    }

    if (!process.env.INFURA_API_KEY && !process.env.INFURA_RPC_URL) {
      console.log('❌ INFURA_API_KEY not configured - blockchain validation disabled');
      contractAddresses = [];
      return;
    }

    // Initialize circle service for webhook auto-split
    if (!circleService) {
      circleService = new CircleService(monitoringConfig);
    }

    // Try to load from storage first
    const CircleApiService = require('./services/circleApiService');
    contractAddresses = await CircleApiService.loadContractsFromStorage();

    // If no stored contracts, fetch from API
    if (contractAddresses.length === 0) {
      console.log('📡 No cached contracts - fetching from Circle API...');
      contractAddresses = await CircleApiService.fetchContractAddresses();
    } else {
      console.log(`📦 Loaded ${contractAddresses.length} contracts from storage`);
    }

    if (contractAddresses.length === 0) {
      console.log('⚠️ No contracts available for monitoring');
    }

  } catch (error) {
    console.log(`❌ Contract loading failed: ${error.message}`);
    console.log('💡 System will continue with empty contract list');
    contractAddresses = [];
  }
}

// Start server
const server = app.listen(PORT, async () => {
  console.log(`🚀 USDC Auto-Splitter Server`);
  console.log(`==================================`);
  // Load contracts and start monitoring
  await loadContractsFromAPI();

  // Initialize and start the watcher if contracts are available
  if (contractAddresses.length > 0) {
    try {
      circleService = new CircleService(monitoringConfig);
      watcher = new USDCWatcher(monitoringConfig, circleService);
      await watcher.start();
    } catch (error) {
      console.log(`❌ Failed to start watcher: ${error.message}`);
    }
  }

  console.log(`🚀 Server ready - ${contractAddresses.length} contracts loaded with automatic monitoring`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');
  if (watcher) {
    watcher.stop();
  }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing server...');
  if (watcher) {
    watcher.stop();
  }
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = server;