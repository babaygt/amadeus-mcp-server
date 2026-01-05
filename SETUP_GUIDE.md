# Quick Setup Guide

Follow these steps to get your Amadeus MCP Server up and running in 5 minutes!

## Step 1: Get Amadeus API Credentials (2 minutes)

1. Go to [https://developers.amadeus.com/](https://developers.amadeus.com/)
2. Click **"Sign up"** or **"Sign in"** if you have an account
3. After logging in, click **"My Apps"** in the top menu
4. Click **"Create new app"**
5. Fill in the form:
   - **Application name**: "My MCP Server" (or any name)
   - **Application description**: "Testing Amadeus APIs"
6. Click **"Create"**
7. You'll see your credentials:
   - **API Key** (this is your Client ID)
   - **API Secret** (this is your Client Secret)
8. Keep this page open - you'll need these in the next step!

## Step 2: Install Dependencies (1 minute)

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages.

## Step 3: Configure Environment Variables (1 minute)

Create a `.env` file in the project root:

```bash
# On macOS/Linux:
touch .env

# On Windows (PowerShell):
New-Item .env
```

Open `.env` in your editor and add your credentials:

```env
AMADEUS_CLIENT_ID=paste_your_api_key_here
AMADEUS_CLIENT_SECRET=paste_your_api_secret_here
PORT=3040
NODE_ENV=development
```

**Replace** `paste_your_api_key_here` and `paste_your_api_secret_here` with your actual credentials from Step 1!

## Step 4: Start the Server (30 seconds)

Run the development server:

```bash
npm run dev
```

You should see:

```
╔════════════════════════════════════════════════════╗
║                                                    ║
║         Amadeus MCP Server                         ║
║         Running on http://localhost:3040/mcp       ║
║                                                    ║
╚════════════════════════════════════════════════════╝
```

🎉 **Success!** Your server is now running!

## Step 5: Test It! (30 seconds)

Open a new terminal and test the health check:

```bash
curl http://localhost:3040/health
```

You should see:

```json
{
  "status": "ok",
  "server": "amadeus-mcp-server",
  "version": "1.0.0",
  "environment": "test"
}
```

### Try Searching Flights

Search for flights from New York to Paris:

```bash
curl -X POST http://localhost:3040/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "search_locations",
      "arguments": {
        "keyword": "London"
      }
    }
  }'
```

You should get a list of airports in London!

## Troubleshooting

### "Configuration validation failed"

This means your `.env` file is missing or has incorrect values.

**Fix:**

1. Make sure you created a `.env` file (not `.env.txt`)
2. Check that you copied your credentials correctly from the Amadeus dashboard
3. Make sure there are no extra spaces or quotes around your credentials

### "Cannot find module"

You need to install dependencies.

**Fix:**

```bash
npm install
```

### "Port 3040 is already in use"

Another application is using port 3040.

**Fix:** Change the port in your `.env` file:

```env
PORT=3041
```

### "Authentication failed"

Your API credentials might be incorrect.

**Fix:**

1. Go back to [https://developers.amadeus.com/my-apps](https://developers.amadeus.com/my-apps)
2. Click on your app
3. Copy the credentials again
4. Update your `.env` file
5. Restart the server (`Ctrl+C` then `npm run dev`)

## Next Steps

Check out the [README.md](./README.md) for:

- Complete list of all 14 available tools
- Detailed parameter documentation
- More example requests
- How to use in production

## Quick Reference

### Development Commands

```bash
npm run dev      # Start development server (with hot reload)
npm run build    # Build for production
npm start        # Start production server
npm run clean    # Remove build files
```

### Useful Endpoints

- **Health Check**: `http://localhost:3040/health`
- **Server Info**: `http://localhost:3040/`
- **MCP Endpoint**: `http://localhost:3040/mcp` (POST requests only)

### Common IATA Codes

**Cities:**

- NYC - New York
- LON - London
- PAR - Paris
- TYO - Tokyo
- DXB - Dubai
- SYD - Sydney
- LAX - Los Angeles
- SFO - San Francisco

**Airlines:**

- BA - British Airways
- AA - American Airlines
- LH - Lufthansa
- AF - Air France
- UA - United Airlines
- DL - Delta Air Lines

---

**Need Help?** Check the [README.md](./README.md) or the [Amadeus API Documentation](https://developers.amadeus.com/self-service)
