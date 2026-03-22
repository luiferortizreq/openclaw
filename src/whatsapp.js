const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const ClaudeAgent = require('./claude');
const path = require('path');

class WhatsAppAgent {
  constructor() {
    this.client = null;
    this.claudeAgent = null;
    this.isReady = false;
  }

  /**
   * Initialize WhatsApp client and Claude agent
   */
  async initialize() {
    try {
      console.log('🔄 Initializing OpenClaw...');

      // Initialize Claude agent
      this.claudeAgent = new ClaudeAgent();
      console.log('✅ Claude agent initialized');

      // Initialize WhatsApp client
      this.client = new Client({
        authStrategy: new LocalAuth({
          clientId: 'openclaw'
        }),
        puppeteer: {
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
      });

      // Register event handlers
      this.setupEventHandlers();

      // Start the client
      await this.client.initialize();
    } catch (error) {
      console.error('❌ Failed to initialize client:', error.message);
      throw error;
    }
  }

  /**
   * Setup event handlers for WhatsApp client
   */
  setupEventHandlers() {
    // QR Code event
    this.client.on('qr', (qr) => {
      console.log('\n📱 Scan the QR code below to authenticate WhatsApp:');
      console.log('Go to WhatsApp > Settings > Linked Devices > Link a device\n');
      qrcode.generate(qr, { small: true });
      console.log('\n⏳ Waiting for authentication...\n');
    });

    // Ready event
    this.client.on('ready', () => {
      this.isReady = true;
      console.log('\n✅ WhatsApp is ready!');
      console.log('🦅 OpenClaw agent is now active.\n');
      console.log('Send messages to this WhatsApp account to chat with Claude AI.');
      console.log('Press Ctrl+C to stop.\n');
    });

    // Message event
    this.client.on('message', (msg) => {
      this.handleMessage(msg);
    });

    // Disconnected event
    this.client.on('disconnected', (reason) => {
      this.isReady = false;
      console.log('\n⚠️  WhatsApp disconnected:', reason);
    });

    // Error event
    this.client.on('error', (error) => {
      console.error('❌ WhatsApp error:', error);
    });
  }

  /**
   * Handle incoming messages
   */
  async handleMessage(msg) {
    try {
      // Ignore group messages for privacy
      if (msg.isGroupMsg) {
        return;
      }

      // Ignore messages from status/self
      if (msg.from === 'status@broadcast' || msg.isStatus) {
        return;
      }

      const userId = msg.from;
      const userMessage = msg.body.trim();

      // Ignore empty messages
      if (!userMessage) {
        return;
      }

      // Show typing indicator
      await msg.react('⏳');

      console.log(`📨 [${new Date().toLocaleTimeString()}] ${msg.from}: ${userMessage}`);

      try {
        // Get response from Claude
        const response = await this.claudeAgent.getResponse(userId, userMessage);

        // Split response if too long for WhatsApp (4096 chars is safe)
        const chunks = this.splitMessage(response, 4000);

        for (const chunk of chunks) {
          await msg.reply(chunk);
        }

        // React with success
        await msg.react('✅');

        console.log(`🤖 Replied to ${msg.from}`);
      } catch (error) {
        const errorMessage = '❌ Sorry, I encountered an error processing your message. Please try again.';
        await msg.reply(errorMessage);
        await msg.react('❌');
        console.error(`Error responding to ${msg.from}:`, error.message);
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  }

  /**
   * Split long messages for WhatsApp
   */
  splitMessage(text, maxLength = 4000) {
    if (text.length <= maxLength) {
      return [text];
    }

    const chunks = [];
    let currentChunk = '';

    const sentences = text.split('. ');

    for (let sentence of sentences) {
      sentence = sentence.trim();
      if (!sentence) continue;

      const testChunk = currentChunk
        ? currentChunk + '. ' + sentence
        : sentence;

      if (testChunk.length <= maxLength) {
        currentChunk = testChunk;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk + '.');
        }
        currentChunk = sentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk);
    }

    return chunks.length > 0 ? chunks : [text];
  }

  /**
   * Start the agent
   */
  async start() {
    try {
      await this.initialize();

      // Keep the process running
      process.on('SIGINT', async () => {
        console.log('\n\n👋 Shutting down OpenClaw...');
        if (this.client) {
          await this.client.destroy();
        }
        process.exit(0);
      });
    } catch (error) {
      console.error('Failed to start agent:', error);
      process.exit(1);
    }
  }
}

module.exports = WhatsAppAgent;
