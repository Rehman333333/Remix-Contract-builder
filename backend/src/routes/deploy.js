// backend/src/routes/deploy.js
const express = require('express');
const router = express.Router();
const ContractCompiler = require('../services/contractCompiler');
const ContractDeployer = require('../services/contractDeployer');

router.post('/deploy-greeter', async (req, res) => {
  try {
    const { greeting = 'Hello Circle!', walletId = process.env.WALLET_ID } = req.body;
    
    // 1. Generate and compile the contract
    const sourceCode = ContractCompiler.getContractSource('Greeter');
    const compiled = ContractCompiler.compileContract(sourceCode);
    
    console.log('Contract compiled successfully:', compiled.contractName);
    
    // 2. Prepare constructor arguments
    // For Greeter, we need to encode the greeting string
    // This is simplified - in reality, use web3.eth.abi.encodeParameters
    const greetingEncoded = greeting;
    
    // 3. Deploy the contract
    const deploymentResult = await ContractDeployer.deployContract(
      walletId,
      compiled.bytecode,
      [greetingEncoded]
    );
    
    // 4. Return result
    if (deploymentResult.success) {
      res.status(200).json({
        message: 'Contract deployment initiated',
        transactionId: deploymentResult.transactionId,
        status: deploymentResult.status,
        abi: compiled.abi, // Save this for future interactions
        contractName: compiled.contractName,
        note: 'Contract address will be available once the transaction is mined.',
      });
    } else {
      res.status(500).json({
        error: 'Deployment failed',
        details: deploymentResult.error,
      });
    }
  } catch (error) {
    console.error('Deployment error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error.message,
    });
  }
});

module.exports = router;