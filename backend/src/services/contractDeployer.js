// backend/src/services/contractDeployer.js
require('dotenv').config();
const { DeveloperControlledWalletsClient } = require('@circle-fin/usdckit');

// Initialize the Circle client
const client = new DeveloperControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY,
  entitySecret: process.env.CIRCLE_ENTITY_SECRET,
});

class ContractDeployer {
  static async deployContract(walletId, contractBytecode, constructorArgs = []) {
    // For contract deployment, destination is the zero address
    const zeroAddress = '0x0000000000000000000000000000000000000000';
    
    // If you have constructor arguments, encode them and append to bytecode
    let dataPayload = contractBytecode;
    if (constructorArgs.length > 0) {
      // In a real scenario, you would encode constructor arguments here
      // This is a simplified example
      console.log('Note: Constructor arguments would be encoded here');
    }

    try {
      const response = await client.transfers.createTransaction({
        idempotencyKey: `deploy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        walletId: walletId,
        destinationAddress: zeroAddress,
        blockchain: 'ETH-SEPOLIA', // or your target blockchain
        tokenId: process.env.NATIVE_TOKEN_ID, // e.g., Sepolia ETH token ID
        amounts: ['0'], // No value transfer for deployment
        feeLevel: 'MEDIUM', // Use MEDIUM or HIGH for more reliable deployment
        entitySecretCiphertext: process.env.ENTITY_SECRET_CIPHERTEXT,
        data: dataPayload, // The contract bytecode
      });

      console.log('Deployment transaction submitted:', response.data);
      return {
        success: true,
        transactionId: response.data.id,
        status: response.data.status,
        // Note: The actual contract address will be available once mined
      };
    } catch (error) {
      console.error('Deployment failed:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data || error.message,
      };
    }
  }

  // Helper: Get the native token ID for gas (ETH-SEPOLIA)
  static async getNativeTokenId(blockchain = 'ETH-SEPOLIA') {
    // You would typically fetch this from Circle's tokens list
    // For Sepolia, this is often a fixed ID
    return process.env.NATIVE_TOKEN_ID; // Set in your .env
  }
}

module.exports = ContractDeployer;