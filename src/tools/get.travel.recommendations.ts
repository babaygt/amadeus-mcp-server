import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { TravelRecommendation } from '../types/amadeus.types.js'

export const getTravelRecommendationsInputSchema = {
  cityCodes: z
    .string()
    .describe('City IATA codes (comma-separated, e.g., "PAR,LON,NYC")'),
}

const inputSchemaObject = z.object(getTravelRecommendationsInputSchema)

export const getTravelRecommendationsTool = {
  name: 'get_travel_recommendations',
  title: 'Get Travel Recommendations',
  description:
    'Get similar destination recommendations based on provided cities. Useful for suggesting alternative destinations.',
  inputSchema: getTravelRecommendationsInputSchema,
}

export async function handleGetTravelRecommendations(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getTravelRecommendations(params.cityCodes)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Recommendations Available\n\nNo recommendations found for: ${params.cityCodes}`,
          },
        ],
      }
    }

    const recommendations = data as TravelRecommendation[]
    let textResult = `# Travel Recommendations\n\n`
    textResult += `Based on: ${params.cityCodes}\n\n`
    textResult += `Found ${recommendations.length} recommendation(s)\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < recommendations.length; i++) {
      const rec = recommendations[i]
      textResult += `## ${i + 1}. ${rec.name}\n\n`

      if (rec.iataCode) {
        textResult += `**IATA Code:** ${rec.iataCode}\n`
      }
      if (rec.subtype) {
        textResult += `**Type:** ${rec.subtype}\n`
      }
      textResult += `\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { recommendations, total: recommendations.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Recommendations\n\n${errorMessage}`,
        },
      ],
    }
  }
}
