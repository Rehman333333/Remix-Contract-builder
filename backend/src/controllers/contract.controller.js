const contractService = require('../services/contract.service');

class ContractController {
  async compileAndDeploy(req, res) {
    try {
      const {
        name,
        sourceCode,
        constructorArgs,
        network
      } = req.body;

      // Validate input
      if (!name || !sourceCode) {
        return res.status(400).json({
          success: false,
          error: 'Contract name and source code are required'
        });
      }

      console.log(`🔄 Processing contract: ${name}`);
      
      const result = await contractService.compileAndDeploy({
        name,
        sourceCode,
        constructorArgs: constructorArgs || [],
        network: network || 'vm'
      });

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Contract deployed successfully',
          data: result.deployment
        });
      } else {
        res.status(500).json({
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      console.error('Controller error:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTemplates(req, res) {
    try {
      const templates = await contractService.getContractTemplates();
      res.status(200).json({
        success: true,
        templates
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getNetworks(req, res) {
    try {
      const networks = await contractService.getAvailableNetworks();
      res.status(200).json({
        success: true,
        networks
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getContracts(req, res) {
    try {
      const contracts = await contractService.getAllContracts();
      res.status(200).json({
        success: true,
        contracts
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async refreshContracts(req, res) {
    try {
      console.log('🔄 Manually refreshing contracts from Circle API...');
      const circleApiService = require('../services/circleApiService');
      const contractAddresses = await circleApiService.listAllContracts();
      const contracts = await contractService.getAllContracts();

      res.status(200).json({
        success: true,
        message: `Found ${contractAddresses.length} contracts from Circle Dashboard`,
        contractCount: contractAddresses.length,
        contractAddresses: contractAddresses,
        allContracts: contracts
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async healthCheck(req, res) {
    try {
      res.status(200).json({
        success: true,
        message: 'Contract API is running',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new ContractController();