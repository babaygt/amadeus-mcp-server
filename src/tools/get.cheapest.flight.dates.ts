import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'

export const getCheapestFlightDatesInputSchema = {
  origin: z.string().length(3).describe('Origin airport IATA code (e.g., NYC)'),
  destination: z
    .string()
    .length(3)
    .describe('Destination airport IATA code (e.g., PAR)'),
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Preferred departure date in YYYY-MM-DD format'),
  oneWay: z.boolean().optional().describe('Search for one-way flights only'),
  duration: z
    .string()
    .optional()
    .describe('Trip duration (e.g., "1", "7" days)'),
  nonStop: z.boolean().optional().describe('Only show non-stop flights'),
  maxPrice: z.number().positive().optional().describe('Maximum price filter'),
  viewBy: z
    .enum(['DATE', 'DURATION', 'WEEK', 'COUNTRY'])
    .optional()
    .describe('How to group results'),
}

const inputSchemaObject = z.object(getCheapestFlightDatesInputSchema)

export const getCheapestFlightDatesTool = {
  name: 'get_cheapest_flight_dates',
  title: 'Get Cheapest Flight Dates',
  description:
    'Find the cheapest dates to fly between two locations. Useful for flexible travelers looking for the best deals.',
  inputSchema: getCheapestFlightDatesInputSchema,
}

export async function handleGetCheapestFlightDates(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getCheapestFlightDates(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Flight Data Available\n\nNo flight data found for ${params.origin} → ${params.destination}.`,
          },
        ],
      }
    }

    let textResult = `# Cheapest Flight Dates\n\n`
    textResult += `**Route:** ${params.origin} → ${params.destination}\n`
    if (params.oneWay) {
      textResult += `**Trip Type:** One-way\n`
    } else {
      textResult += `**Trip Type:** Round-trip\n`
    }
    if (params.duration) {
      textResult += `**Duration:** ${params.duration} days\n`
    }
    textResult += `\n---\n\n`

    // Sort by price
    const sortedData = [...data].sort((a, b) => {
      const priceA = parseFloat(a.price?.total || '999999')
      const priceB = parseFloat(b.price?.total || '999999')
      return priceA - priceB
    })

    textResult += `## Best Deals (${Math.min(
      sortedData.length,
      10
    )} results)\n\n`

    for (let i = 0; i < Math.min(sortedData.length, 10); i++) {
      const option = sortedData[i]
      textResult += `### ${i + 1}. ${option.price?.currency || ''} ${
        option.price?.total || 'N/A'
      }\n\n`

      if (option.departureDate) {
        textResult += `- **Departure:** ${option.departureDate}\n`
      }
      if (option.returnDate) {
        textResult += `- **Return:** ${option.returnDate}\n`
      }
      if (option.origin?.iataCode) {
        textResult += `- **From:** ${option.origin.iataCode}\n`
      }
      if (option.destination?.iataCode) {
        textResult += `- **To:** ${option.destination.iataCode}\n`
      }
      textResult += `\n`
    }

    if (sortedData.length > 10) {
      textResult += `\n*Showing 10 of ${sortedData.length} results*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { dates: sortedData, total: sortedData.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Cheapest Dates\n\n${errorMessage}`,
        },
      ],
    }
  }
}
