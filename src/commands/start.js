require('dotenv').config();

const WhatsAppAgent = require('../whatsapp');

async function startCommand() {
  console.log('\n🦅 OpenClaw - Claude AI through WhatsApp\n');
  console.log('Starting agent...\n');

  const agent = new WhatsAppAgent();
  await agent.start();
}

startCommand().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
