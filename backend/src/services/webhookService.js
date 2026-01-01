const circleApiService = require('./circleApiService');

function parseWebhookData(webhookData) {
  console.log('📨 Webhook received - Type:', webhookData.notificationType || 'custom');

  // Handle Circle system webhooks
  if (webhookData.notificationType) {
    console.log(`✅ Circle webhook: ${webhookData.notificationType}`);
    return { isSystemEvent: true, eventType: webhookData.notificationType };
  }

  // Handle USDC transfers (from Tenderly/Alchemy)
  if (webhookData.event?.name === 'Transfer') {
    return {
      contractAddress: webhookData.event.to[0],
      amount: parseInt(webhookData.event.value),
      txHash: webhookData.event.transaction_hash,
      source: 'tenderly',
      isUSDCTransfer: true
    };
  }

  // Handle test format
  if (webhookData.test) {
    return {
      contractAddress: webhookData.contract_address,
      amount: webhookData.amount || 1000000,
      source: 'test',
      isTest: true
    };
  }

  return { isUnknown: true };
}

async function handleUSDCWebhook(req, res) {
  try {
    console.log(`🕒 Webhook received`);

    const data = parseWebhookData(req.body);

    // Handle system events
    if (data.isSystemEvent) {
      return res.json({ status: 'acknowledged', type: 'system' });
    }

    // Handle tests
    if (data.isTest) {
      console.log(`🧪 Test: ${data.amount} USDC to ${data.contractAddress}`);
      return res.json({ status: 'test_ok', amount: data.amount });
    }

    // Handle real USDC transfers
    if (data.isUSDCTransfer && data.amount > 300000) {
      console.log(`💰 REAL: ${data.amount} USDC to ${data.contractAddress}`);

      // Ensure we have the latest contract list
      await circleApiService.fetchContractAddresses();

      if (!circleApiService.contractAddresses.includes(data.contractAddress)) {
        console.log(`⚠️ Contract ${data.contractAddress} not in deployed list`);
        return res.json({
          status: 'ignored',
          reason: 'Contract not found in deployed contracts',
          contract: data.contractAddress
        });
      }

      const result = await circleApiService.triggerSplit(
        data.contractAddress,
        data.amount
      );

      return res.json({
        status: 'success',
        transactionId: result.data?.id,
        amount: data.amount,
        contract: data.contractAddress
      });
    }

    return res.json({ status: 'processed' });

  } catch (error) {
    console.error('❌ Error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}

async function testWebhook(req, res) {
  try {
    const { amount = 1000000 } = req.body;
    console.log(`🧪 Test received: ${amount} USDC`);
    return res.json({ status: 'test_ok', amount });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = { handleUSDCWebhook, testWebhook };