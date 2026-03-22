# OpenClaw 🦅

Use Claude AI capabilities directly through WhatsApp. Access AI-powered assistance right from your phone.

## Features

- 💬 Chat with Claude AI via WhatsApp
- 🔄 Maintain conversation context
- 📱 Works on any device with WhatsApp
- 🚀 Simple installation and setup
- 🔐 Your conversations are private

## Prerequisites

- Node.js 18+ installed
- A WhatsApp account
- Anthropic API key (get one at https://console.anthropic.com)

## Installation

```bash
npm install -g openclaw
```

## Setup

1. **Get your API key:**
   - Visit https://console.anthropic.com
   - Create a new API key
   - Copy it and save it securely

2. **Create `.env` file:**
   ```bash
   cd ~/.openclaw  # or your preferred directory
   cat > .env << EOF
   ANTHROPIC_API_KEY=your_api_key_here
   EOF
   ```

3. **Start the agent:**
   ```bash
   openclaw start
   ```

4. **Authenticate with WhatsApp:**
   - A QR code will appear in your terminal
   - Scan it with your phone (WhatsApp > Settings > Linked Devices > Link a device)
   - Wait for "WhatsApp is ready!" message

## Usage

Once running, just send messages to the phone number running OpenClaw:

- **Chat naturally:** Ask questions, get help with tasks
- **Context aware:** The agent remembers your conversation history
- **Long responses:** Automatically splits long messages for WhatsApp

## Commands

```bash
openclaw start       # Start the WhatsApp agent
openclaw version     # Show version
openclaw help        # Show help
```

## Development

```bash
# Install dependencies
npm install

# Run in watch mode
npm run dev
```

## Project Structure

```
openclaw/
├── bin/
│   └── openclaw.js          # CLI entry point
├── src/
│   ├── commands/
│   │   └── start.js         # Start command
│   ├── whatsapp.js          # WhatsApp integration
│   ├── claude.js            # Claude API client
│   └── index.js             # Main module
├── package.json
├── .env.example
└── README.md
```

## How It Works

1. **WhatsApp Connection:** Uses whatsapp-web.js to connect to WhatsApp
2. **Message Handling:** Listens for incoming messages
3. **Claude Integration:** Sends messages to Claude API
4. **Response:** Replies with Claude's response, maintaining conversation history

## Limitations

- First run requires WhatsApp Web authentication via QR code
- WhatsApp rate limits may apply
- Long responses are automatically split
- Group messages are ignored for privacy

## Troubleshooting

**"ANTHROPIC_API_KEY is required"**
- Make sure you've created the `.env` file with your API key
- Check that the file path is correct

**"Failed to initialize client"**
- Ensure WhatsApp is accessible in your region
- Try deleting `.wwebjs_auth` folder and rescanning QR code
- Check your Node.js version (must be 18+)

**No QR code appears**
- Your terminal may not support QR codes
- Try a different terminal or use SSH
- Check that you're not inside a restricted network

## Security

- Your API key is stored locally in `.env` (never commit this!)
- Conversations are stored in memory only (cleared when agent restarts)
- WhatsApp session is stored locally in `.wwebjs_auth/`

## License

MIT

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the project repository
3. Ensure your API key is valid
