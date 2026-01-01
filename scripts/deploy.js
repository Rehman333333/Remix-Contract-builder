#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:3001/api/contracts';

async function deployFromFile(filePath, network = 'vm') {
  try {
    const sourceCode = fs.readFileSync(filePath, 'utf8');
    const contractName = path.basename(filePath, '.sol');
    
    console.log(`📄 Deploying ${contractName} from ${filePath}...`);
    
    const response = await axios.post(`${API_URL}/deploy`, {
      name: contractName,
      sourceCode,
      network
    });
    
    if (response.data.success) {
      console.log('✅ Contract deployed successfully!');
      console.log(`📝 Address: ${response.data.data.address}`);
      console.log(`🔗 Transaction: ${response.data.data.transactionHash}`);
      return response.data.data;
    } else {
      console.error('❌ Deployment failed:', response.data.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    return null;
  }
}

async function listContracts() {
  try {
    const response = await axios.get(`${API_URL}/contracts`);
    
    if (response.data.success) {
      console.log('📋 Deployed Contracts:');
      response.data.contracts.forEach(contract => {
        console.log(`\n${contract.contractName}`);
        console.log(`  Address: ${contract.address}`);
        console.log(`  Network: ${contract.network}`);
        console.log(`  Time: ${new Date(contract.timestamp).toLocaleString()}`);
      });
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// CLI Interface
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'deploy':
    const file = args[1];
    const network = args[2] || 'vm';
    if (!file) {
      console.error('Usage: node scripts/deploy.js deploy <contract-file> [network]');
      process.exit(1);
    }
    deployFromFile(file, network);
    break;
    
  case 'list':
    listContracts();
    break;
    
  case 'help':
  default:
    console.log(`
Remix Contract Builder CLI

Commands:
  deploy <file> [network]  - Deploy a contract from file
  list                     - List deployed contracts
  help                     - Show this help

Examples:
  node scripts/deploy.js deploy ./MyToken.sol
  node scripts/deploy.js deploy ./MyNFT.sol goerli
  node scripts/deploy.js list
    `);
    break;
}
