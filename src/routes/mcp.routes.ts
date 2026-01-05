import { Router } from 'express'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { config } from '../config/env.config.js'
import { logger } from '../utils/logger.js'

// Import flight tools
import {
  searchFlightOffersTool,
  handleSearchFlightOffers,
} from '../tools/search.flight.offers.js'
import {
  getFlightPriceAnalysisTool,
  handleGetFlightPriceAnalysis,
} from '../tools/get.flight.price.analysis.js'
import {
  getCheapestFlightDatesTool,
  handleGetCheapestFlightDates,
} from '../tools/get.cheapest.flight.dates.js'
import {
  getFlightInspirationTool,
  handleGetFlightInspiration,
} from '../tools/get.flight.inspiration.js'

// Import hotel tools
import { searchHotelsTool, handleSearchHotels } from '../tools/search.hotels.js'
import {
  searchHotelOffersTool,
  handleSearchHotelOffers,
} from '../tools/search.hotel.offers.js'
import {
  getHotelRatingsTool,
  handleGetHotelRatings,
} from '../tools/get.hotel.ratings.js'

// Import reference data tools
import {
  getAirlineInfoTool,
  handleGetAirlineInfo,
} from '../tools/get.airline.info.js'
import {
  getAirlineDestinationsTool,
  handleGetAirlineDestinations,
} from '../tools/get.airline.destinations.js'
import {
  searchLocationsTool,
  handleSearchLocations,
} from '../tools/search.locations.js'

// Import travel tools
import {
  searchPointsOfInterestTool,
  handleSearchPointsOfInterest,
} from '../tools/search.points.of.interest.js'
import {
  searchActivitiesTool,
  handleSearchActivities,
} from '../tools/search.activities.js'
import {
  getTravelRecommendationsTool,
  handleGetTravelRecommendations,
} from '../tools/get.travel.recommendations.js'
import {
  getLocationScoreTool,
  handleGetLocationScore,
} from '../tools/get.location.score.js'

export function createMcpRouter(): Router {
  const router = Router()

  // Create MCP server instance
  const server = new McpServer({
    name: config.server.name,
    version: config.server.version,
  })

  logger.info('Registering MCP tools...')

  // Register flight tools
  server.registerTool(
    searchFlightOffersTool.name,
    searchFlightOffersTool,
    handleSearchFlightOffers
  )
  server.registerTool(
    getFlightPriceAnalysisTool.name,
    getFlightPriceAnalysisTool,
    handleGetFlightPriceAnalysis
  )
  server.registerTool(
    getCheapestFlightDatesTool.name,
    getCheapestFlightDatesTool,
    handleGetCheapestFlightDates
  )
  server.registerTool(
    getFlightInspirationTool.name,
    getFlightInspirationTool,
    handleGetFlightInspiration
  )

  // Register hotel tools
  server.registerTool(
    searchHotelsTool.name,
    searchHotelsTool,
    handleSearchHotels
  )
  server.registerTool(
    searchHotelOffersTool.name,
    searchHotelOffersTool,
    handleSearchHotelOffers
  )
  server.registerTool(
    getHotelRatingsTool.name,
    getHotelRatingsTool,
    handleGetHotelRatings
  )

  // Register reference data tools
  server.registerTool(
    getAirlineInfoTool.name,
    getAirlineInfoTool,
    handleGetAirlineInfo
  )
  server.registerTool(
    getAirlineDestinationsTool.name,
    getAirlineDestinationsTool,
    handleGetAirlineDestinations
  )
  server.registerTool(
    searchLocationsTool.name,
    searchLocationsTool,
    handleSearchLocations
  )

  // Register travel tools
  server.registerTool(
    searchPointsOfInterestTool.name,
    searchPointsOfInterestTool,
    handleSearchPointsOfInterest
  )
  server.registerTool(
    searchActivitiesTool.name,
    searchActivitiesTool,
    handleSearchActivities
  )
  server.registerTool(
    getTravelRecommendationsTool.name,
    getTravelRecommendationsTool,
    handleGetTravelRecommendations
  )
  server.registerTool(
    getLocationScoreTool.name,
    getLocationScoreTool,
    handleGetLocationScore
  )

  logger.success('All tools registered successfully')

  // MCP endpoint
  router.post('/', async (req, res) => {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    })

    res.on('close', () => {
      transport.close()
    })

    try {
      await server.connect(transport)
      await transport.handleRequest(req, res, req.body)
    } catch (error) {
      logger.error('MCP request error:', error)

      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: {
            code: -32603,
            message: 'Internal error',
          },
          id: null,
        })
      }
    }
  })

  return router
}
