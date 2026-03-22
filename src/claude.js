const Anthropic = require('@anthropic-ai/sdk');

class ClaudeAgent {
  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is required. Set it in your .env file or environment.');
    }

    this.client = new Anthropic({ apiKey });
    this.conversationHistory = new Map(); // Store history per chat
    this.maxContextMessages = 10; // Keep last 10 messages for context
  }

  /**
   * Get or create conversation history for a user
   */
  getConversation(userId) {
    if (!this.conversationHistory.has(userId)) {
      this.conversationHistory.set(userId, []);
    }
    return this.conversationHistory.get(userId);
  }

  /**
   * Add message to conversation history
   */
  addToHistory(userId, role, content) {
    const history = this.getConversation(userId);
    history.push({ role, content });

    // Keep only last N messages to manage context window
    if (history.length > this.maxContextMessages) {
      history.shift();
    }
  }

  /**
   * Get response from Claude
   */
  async getResponse(userId, userMessage) {
    try {
      const conversation = this.getConversation(userId);

      // Add user message to history
      this.addToHistory(userId, 'user', userMessage);

      // Prepare messages for API
      const messages = conversation.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Call Claude API
      const response = await this.client.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: messages
      });

      const assistantMessage = response.content[0].text;

      // Add assistant response to history
      this.addToHistory(userId, 'assistant', assistantMessage);

      return assistantMessage;
    } catch (error) {
      console.error('Claude API error:', error.message);
      throw error;
    }
  }

  /**
   * Clear conversation history for a user
   */
  clearHistory(userId) {
    this.conversationHistory.delete(userId);
  }

  /**
   * Clear all conversation histories
   */
  clearAllHistory() {
    this.conversationHistory.clear();
  }
}

module.exports = ClaudeAgent;
