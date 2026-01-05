import express from 'express'
import { config, validateConfig } from './config/env.config.js'
import { createMcpRouter } from './routes/mcp.routes.js'
import { logger } from './utils/logger.js'

// Validate configuration before starting
try {
  validateConfig()
  logger.success('Configuration validated successfully')
} catch (error) {
  logger.error('Configuration validation failed:', error)
  process.exit(1)
}

const app = express()

// Middleware
app.use(express.json())

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    server: config.server.name,
    version: config.server.version,
    environment: config.amadeus.hostname,
  })
})

// Root endpoint with server info
app.get('/', (req, res) => {
  res.json({
    name: config.server.name,
    version: config.server.version,
    description: 'MCP server for Amadeus travel APIs',
    endpoints: {
      health: '/health',
      mcp: '/mcp',
    },
    tools: [
      'search_flight_offers',
      'get_flight_price_analysis',
      'get_cheapest_flight_dates',
      'get_flight_inspiration',
      'search_hotels',
      'search_hotel_offers',
      'get_hotel_ratings',
      'get_airline_info',
      'get_airline_destinations',
      'search_locations',
      'search_points_of_interest',
      'search_activities',
      'get_travel_recommendations',
      'get_location_score',
    ],
  })
})

// MCP routes
app.use('/mcp', createMcpRouter())

// Start server
app
  .listen(config.port, () => {
    logger.success(`
╔════════════════════════════════════════════════════╗
║                                                    ║
║         Amadeus MCP Server                         ║
║         Running on http://localhost:${config.port}/mcp       ║
║                                                    ║
║         Environment: ${config.amadeus.hostname.padEnd(32)}║
║         Version: ${config.server.version.padEnd(36)}║
║                                                    ║
╚════════════════════════════════════════════════════╝
    `)
    logger.info(`Health check: http://localhost:${config.port}/health`)
    logger.info(`Server info: http://localhost:${config.port}/`)
  })
  .on('error', (error) => {
    logger.error('Server error:', error)
    process.exit(1)
  })

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing server')
  process.exit(0)
})

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing server')
  process.exit(0)
})
