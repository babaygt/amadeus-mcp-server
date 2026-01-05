import Amadeus from 'amadeus'
import { config } from '../config/env.config.js'
import { logger } from '../utils/logger.js'

/**
 * Amadeus API Service
 * Provides methods to interact with Amadeus travel APIs
 */
export class AmadeusService {
  private client: Amadeus

  constructor() {
    if (!config.amadeus.clientId || !config.amadeus.clientSecret) {
      throw new Error('Amadeus credentials not configured')
    }

    this.client = new Amadeus({
      clientId: config.amadeus.clientId,
      clientSecret: config.amadeus.clientSecret,
      hostname: config.amadeus.hostname,
    })

    logger.info(
      `Amadeus service initialized (environment: ${config.amadeus.hostname})`
    )
  }

  /**
   * Get airline information by IATA code
   */
  async getAirlines(airlineCodes: string) {
    try {
      logger.debug(`Fetching airline info for: ${airlineCodes}`)
      const response = await this.client.referenceData.airlines.get({
        airlineCodes,
      })
      return response.data
    } catch (error) {
      logger.error('Failed to fetch airline data:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get destinations served by an airline
   */
  async getAirlineDestinations(airlineCode: string) {
    try {
      logger.debug(`Fetching destinations for airline: ${airlineCode}`)
      const response = await this.client.airline.destinations.get({
        airlineCode,
      })
      return response.data
    } catch (error) {
      logger.error('Failed to fetch airline destinations:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search for airports and cities
   */
  async searchLocations(params: {
    keyword: string
    subType?: string[]
    page?: { limit?: number; offset?: number }
  }) {
    try {
      logger.debug(`Searching locations with keyword: ${params.keyword}`)
      const response = await this.client.referenceData.locations.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search locations:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get specific location by ID
   */
  async getLocation(locationId: string) {
    try {
      logger.debug(`Fetching location: ${locationId}`)
      const response = await this.client.referenceData
        .location(locationId)
        .get()
      return response.data
    } catch (error) {
      logger.error('Failed to fetch location:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search for flight offers
   */
  async searchFlightOffers(params: {
    originLocationCode: string
    destinationLocationCode: string
    departureDate: string
    returnDate?: string
    adults: number
    children?: number
    infants?: number
    travelClass?: string
    nonStop?: boolean
    currencyCode?: string
    maxPrice?: number
    max?: number
  }) {
    try {
      logger.debug(
        `Searching flights: ${params.originLocationCode} -> ${params.destinationLocationCode} on ${params.departureDate}`
      )
      const response = await this.client.shopping.flightOffersSearch.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search flights:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get flight price analysis
   */
  async getFlightPriceAnalysis(params: {
    originIataCode: string
    destinationIataCode: string
    departureDate: string
    returnDate?: string
    currencyCode?: string
  }) {
    try {
      logger.debug(
        `Getting price analysis: ${params.originIataCode} -> ${params.destinationIataCode}`
      )
      const response = await this.client.analytics.itineraryPriceMetrics.get(
        params
      )
      return response.data
    } catch (error) {
      logger.error('Failed to get price analysis:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Predict flight delay
   */
  async predictFlightDelay(params: {
    originLocationCode: string
    destinationLocationCode: string
    departureDate: string
    departureTime: string
    arrivalDate: string
    arrivalTime: string
    aircraftCode: string
    carrierCode: string
    flightNumber: string
    duration: string
  }) {
    try {
      logger.debug(
        `Predicting delay for flight ${params.carrierCode}${params.flightNumber}`
      )
      const response = await this.client.travel.predictions.flightDelay.get(
        params
      )
      return response.data
    } catch (error) {
      logger.error('Failed to predict flight delay:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get cheapest flight dates
   */
  async getCheapestFlightDates(params: {
    origin: string
    destination: string
    departureDate?: string
    oneWay?: boolean
    duration?: string
    nonStop?: boolean
    maxPrice?: number
    viewBy?: string
  }) {
    try {
      logger.debug(
        `Getting cheapest dates: ${params.origin} -> ${params.destination}`
      )
      const response = await this.client.shopping.flightDates.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to get cheapest flight dates:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get flight inspiration/destination suggestions
   */
  async getFlightInspiration(params: {
    origin: string
    departureDate?: string
    oneWay?: boolean
    duration?: string
    nonStop?: boolean
    maxPrice?: number
    viewBy?: string
  }) {
    try {
      logger.debug(`Getting flight inspiration from: ${params.origin}`)
      const response = await this.client.shopping.flightDestinations.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to get flight inspiration:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search hotels by city
   */
  async searchHotels(params: {
    cityCode: string
    radius?: number
    radiusUnit?: string
    chainCodes?: string
    amenities?: string[]
    ratings?: string[]
    hotelSource?: string
  }) {
    try {
      logger.debug(`Searching hotels in: ${params.cityCode}`)
      const response =
        await this.client.referenceData.locations.hotels.byCity.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search hotels:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search hotel offers
   */
  async searchHotelOffers(params: {
    hotelIds: string
    adults: number
    checkInDate: string
    checkOutDate: string
    roomQuantity?: number
    priceRange?: string
    currency?: string
    paymentPolicy?: string
    boardType?: string
  }) {
    try {
      logger.debug(`Searching hotel offers for: ${params.hotelIds}`)
      const response = await this.client.shopping.hotelOffersSearch.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search hotel offers:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get hotel ratings
   */
  async getHotelRatings(hotelIds: string) {
    try {
      logger.debug(`Fetching hotel ratings for: ${hotelIds}`)
      const response = await this.client.ereputation.hotelSentiments.get({
        hotelIds,
      })
      return response.data
    } catch (error) {
      logger.error('Failed to fetch hotel ratings:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search for points of interest
   */
  async searchPointsOfInterest(params: {
    latitude: number
    longitude: number
    radius?: number
    categories?: string[]
  }) {
    try {
      logger.debug(
        `Searching POIs near: ${params.latitude}, ${params.longitude}`
      )
      const response =
        await this.client.referenceData.locations.pointsOfInterest.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search points of interest:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search for tours and activities
   */
  async searchActivities(params: {
    latitude: number
    longitude: number
    radius?: number
  }) {
    try {
      logger.debug(
        `Searching activities near: ${params.latitude}, ${params.longitude}`
      )
      const response = await this.client.shopping.activities.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to search activities:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get activity details by ID
   */
  async getActivityById(activityId: string) {
    try {
      logger.debug(`Fetching activity: ${activityId}`)
      const response = await this.client.shopping.activity(activityId).get()
      return response.data
    } catch (error) {
      logger.error('Failed to fetch activity:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get location score/safety rating
   */
  async getLocationScore(params: {
    latitude: number
    longitude: number
    category?: string
  }) {
    try {
      logger.debug(
        `Getting location score for: ${params.latitude}, ${params.longitude}`
      )
      const response =
        await this.client.location.analytics.categoryRatedAreas.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to get location score:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Search for transfers
   */
  async searchTransfers(params: {
    startLocationCode?: string
    startAddressLine?: string
    startCountryCode?: string
    endLocationCode?: string
    endAddressLine?: string
    endCountryCode?: string
    transferType: string
    startDateTime: string
    passengers: number
  }) {
    try {
      logger.debug(`Searching transfers`)
      const response = await this.client.shopping.transferOffers.post(
        JSON.stringify(params)
      )
      return response.data
    } catch (error) {
      logger.error('Failed to search transfers:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get travel recommendations
   */
  async getTravelRecommendations(cityCodes: string) {
    try {
      logger.debug(`Getting travel recommendations for: ${cityCodes}`)
      const response = await this.client.referenceData.recommendedLocations.get(
        {
          cityCodes,
        }
      )
      return response.data
    } catch (error) {
      logger.error('Failed to get travel recommendations:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Predict trip purpose (business or leisure)
   */
  async predictTripPurpose(params: {
    originLocationCode: string
    destinationLocationCode: string
    departureDate: string
    returnDate: string
    searchDate?: string
  }) {
    try {
      logger.debug(
        `Predicting trip purpose: ${params.originLocationCode} -> ${params.destinationLocationCode}`
      )
      const response = await this.client.travel.predictions.tripPurpose.get(
        params
      )
      return response.data
    } catch (error) {
      logger.error('Failed to predict trip purpose:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get most traveled destinations from origin
   */
  async getMostTraveledDestinations(params: {
    originCityCode: string
    period: string
    max?: number
  }) {
    try {
      logger.debug(
        `Getting most traveled destinations from: ${params.originCityCode}`
      )
      const response =
        await this.client.travel.analytics.airTraffic.traveled.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to get most traveled destinations:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Get busiest travel period
   */
  async getBusiestPeriod(params: {
    cityCode: string
    period: string
    direction: string
  }) {
    try {
      logger.debug(`Getting busiest period for: ${params.cityCode}`)
      const response =
        await this.client.travel.analytics.airTraffic.busiestPeriod.get(params)
      return response.data
    } catch (error) {
      logger.error('Failed to get busiest period:', error)
      throw this.handleError(error)
    }
  }

  /**
   * Handle and format Amadeus API errors
   */
  private handleError(error: unknown): Error {
    if (error instanceof Error) {
      // Check if it's an Amadeus error with response
      if ('response' in error && error.response) {
        const response = error.response as {
          statusCode?: number
          body?: string
          result?: { errors?: Array<{ detail?: string; title?: string }> }
        }

        if (response.statusCode === 401) {
          return new Error(
            'Authentication failed. Please check your Amadeus API credentials.'
          )
        }

        if (response.result?.errors && response.result.errors.length > 0) {
          const firstError = response.result.errors[0]
          return new Error(
            firstError.detail || firstError.title || 'API request failed'
          )
        }

        if (response.statusCode) {
          return new Error(
            `API request failed with status ${response.statusCode}`
          )
        }
      }

      return error
    }

    return new Error('An unknown error occurred')
  }
}
