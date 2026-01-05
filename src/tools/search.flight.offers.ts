import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { FlightOffer } from '../types/amadeus.types.js'

export const searchFlightOffersInputSchema = {
  originLocationCode: z
    .string()
    .length(3)
    .describe('Origin airport IATA code (e.g., NYC, LAX)'),
  destinationLocationCode: z
    .string()
    .length(3)
    .describe('Destination airport IATA code (e.g., PAR, LON)'),
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe('Departure date in YYYY-MM-DD format'),
  returnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Return date in YYYY-MM-DD format (for round-trip)'),
  adults: z
    .number()
    .int()
    .min(1)
    .max(9)
    .default(1)
    .describe('Number of adult passengers (1-9)'),
  children: z
    .number()
    .int()
    .min(0)
    .max(9)
    .optional()
    .describe('Number of child passengers (2-11 years)'),
  infants: z
    .number()
    .int()
    .min(0)
    .max(9)
    .optional()
    .describe('Number of infant passengers (under 2 years)'),
  travelClass: z
    .enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'])
    .optional()
    .describe('Travel class preference'),
  nonStop: z.boolean().optional().describe('Only show non-stop flights'),
  currencyCode: z
    .string()
    .length(3)
    .optional()
    .describe('Currency code for prices (e.g., USD, EUR)'),
  maxPrice: z.number().positive().optional().describe('Maximum price filter'),
  max: z
    .number()
    .int()
    .min(1)
    .max(250)
    .default(10)
    .describe('Maximum number of results (1-250)'),
}

const inputSchemaObject = z.object(searchFlightOffersInputSchema)

export const searchFlightOffersTool = {
  name: 'search_flight_offers',
  title: 'Search Flight Offers',
  description:
    'Search for flight offers between two locations on specific dates. Returns available flights with prices, airlines, and itinerary details.',
  inputSchema: searchFlightOffersInputSchema,
}

export async function handleSearchFlightOffers(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchFlightOffers(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Flights Found\n\nNo flights available for ${params.originLocationCode} → ${params.destinationLocationCode} on ${params.departureDate}.\n\nTry:\n- Different dates\n- Different airports\n- Removing filters (non-stop, travel class)`,
          },
        ],
      }
    }

    const flights = data as FlightOffer[]
    let textResult = `# Flight Offers: ${params.originLocationCode} → ${params.destinationLocationCode}\n\n`
    textResult += `**Departure:** ${params.departureDate}\n`
    if (params.returnDate) {
      textResult += `**Return:** ${params.returnDate}\n`
    }
    textResult += `**Passengers:** ${params.adults} adult(s)`
    if (params.children) textResult += `, ${params.children} child(ren)`
    if (params.infants) textResult += `, ${params.infants} infant(s)`
    textResult += `\n\n---\n\n`
    textResult += `Found ${flights.length} flight option(s):\n\n`

    for (let i = 0; i < Math.min(flights.length, 10); i++) {
      const flight = flights[i]
      textResult += `## Option ${i + 1}: ${flight.price.currency} ${
        flight.price.grandTotal
      }\n\n`

      // Outbound flight
      textResult += `### Outbound Journey\n`
      for (const segment of flight.itineraries[0].segments) {
        textResult += `- **${segment.carrierCode} ${segment.number}**\n`
        textResult += `  - Departure: ${
          segment.departure.iataCode
        } at ${new Date(segment.departure.at).toLocaleString()}\n`
        textResult += `  - Arrival: ${segment.arrival.iataCode} at ${new Date(
          segment.arrival.at
        ).toLocaleString()}\n`
        textResult += `  - Duration: ${segment.duration}\n`
      }
      textResult += `- **Total Duration:** ${flight.itineraries[0].duration}\n\n`

      // Return flight if exists
      if (flight.itineraries.length > 1) {
        textResult += `### Return Journey\n`
        for (const segment of flight.itineraries[1].segments) {
          textResult += `- **${segment.carrierCode} ${segment.number}**\n`
          textResult += `  - Departure: ${
            segment.departure.iataCode
          } at ${new Date(segment.departure.at).toLocaleString()}\n`
          textResult += `  - Arrival: ${segment.arrival.iataCode} at ${new Date(
            segment.arrival.at
          ).toLocaleString()}\n`
          textResult += `  - Duration: ${segment.duration}\n`
        }
        textResult += `- **Total Duration:** ${flight.itineraries[1].duration}\n\n`
      }

      textResult += `**Price Breakdown:**\n`
      textResult += `- Base: ${flight.price.currency} ${flight.price.base}\n`
      textResult += `- Total: ${flight.price.currency} ${flight.price.grandTotal}\n`
      if (flight.numberOfBookableSeats) {
        textResult += `- Seats Available: ${flight.numberOfBookableSeats}\n`
      }
      textResult += `\n---\n\n`
    }

    if (flights.length > 10) {
      textResult += `\n*Showing 10 of ${flights.length} results*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: {
        flights: flights.slice(0, 10),
        total: flights.length,
      },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Searching Flights\n\n${errorMessage}\n\nPlease check:\n- Airport codes are valid IATA codes\n- Dates are in the future\n- API credentials are correct`,
        },
      ],
    }
  }
}
