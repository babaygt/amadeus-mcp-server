import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'

export const getFlightInspirationInputSchema = {
  origin: z.string().length(3).describe('Origin airport IATA code (e.g., NYC)'),
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Departure date in YYYY-MM-DD format'),
  oneWay: z.boolean().optional().describe('Search for one-way flights only'),
  duration: z.string().optional().describe('Trip duration in days (e.g., "7")'),
  nonStop: z.boolean().optional().describe('Only show non-stop flights'),
  maxPrice: z.number().positive().optional().describe('Maximum price filter'),
}

const inputSchemaObject = z.object(getFlightInspirationInputSchema)

export const getFlightInspirationTool = {
  name: 'get_flight_inspiration',
  title: 'Get Flight Inspiration',
  description:
    'Get destination suggestions from an origin with prices. Perfect for travelers who want to explore options without a specific destination in mind.',
  inputSchema: getFlightInspirationInputSchema,
}

export async function handleGetFlightInspiration(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getFlightInspiration(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Destination Suggestions\n\nNo destinations found from ${params.origin}.`,
          },
        ],
      }
    }

    let textResult = `# Flight Inspiration from ${params.origin}\n\n`
    if (params.departureDate) {
      textResult += `**Departure Date:** ${params.departureDate}\n`
    }
    if (params.duration) {
      textResult += `**Trip Duration:** ${params.duration} days\n`
    }
    if (params.maxPrice) {
      textResult += `**Max Price:** ${params.maxPrice}\n`
    }
    textResult += `\n---\n\n`

    // Sort by price
    const sortedData = [...data].sort((a, b) => {
      const priceA = parseFloat(a.price?.total || '999999')
      const priceB = parseFloat(b.price?.total || '999999')
      return priceA - priceB
    })

    textResult += `## Destination Suggestions (${Math.min(
      sortedData.length,
      15
    )} destinations)\n\n`

    for (let i = 0; i < Math.min(sortedData.length, 15); i++) {
      const dest = sortedData[i]
      textResult += `### ${i + 1}. ${dest.destination?.iataCode || 'Unknown'}`

      if (dest.destination?.name) {
        textResult += ` - ${dest.destination.name}`
      }
      textResult += `\n\n`

      if (dest.price) {
        textResult += `**Price:** ${dest.price.currency || ''} ${
          dest.price.total || 'N/A'
        }\n`
      }
      if (dest.departureDate) {
        textResult += `**Departure:** ${dest.departureDate}\n`
      }
      if (dest.returnDate) {
        textResult += `**Return:** ${dest.returnDate}\n`
      }
      textResult += `\n`
    }

    if (sortedData.length > 15) {
      textResult += `\n*Showing 15 of ${sortedData.length} destinations*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { destinations: sortedData, total: sortedData.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Flight Inspiration\n\n${errorMessage}`,
        },
      ],
    }
  }
}
