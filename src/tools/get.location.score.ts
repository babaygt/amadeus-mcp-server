import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { LocationScore } from '../types/amadeus.types.js'

export const getLocationScoreInputSchema = {
  latitude: z.number().min(-90).max(90).describe('Latitude coordinate'),
  longitude: z.number().min(-180).max(180).describe('Longitude coordinate'),
  category: z
    .enum(['SIGHTS', 'RESTAURANTS', 'SHOPPING', 'NIGHTLIFE'])
    .optional()
    .describe('Specific category to score'),
}

const inputSchemaObject = z.object(getLocationScoreInputSchema)

export const getLocationScoreTool = {
  name: 'get_location_score',
  title: 'Get Location Score',
  description:
    'Get scores for different categories at a location (sights, restaurants, shopping, nightlife). Helps evaluate areas.',
  inputSchema: getLocationScoreInputSchema,
}

export async function handleGetLocationScore(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getLocationScore(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Location Data Available\n\nNo scoring data found for location (${params.latitude}, ${params.longitude})`,
          },
        ],
      }
    }

    const scores = data as LocationScore[]
    let textResult = `# Location Scores\n\n`
    textResult += `**Location:** ${params.latitude}, ${params.longitude}\n`
    if (params.category) {
      textResult += `**Category:** ${params.category}\n`
    }
    textResult += `\n---\n\n`

    for (let i = 0; i < scores.length; i++) {
      const score = scores[i]

      if (score.name) {
        textResult += `## ${score.name}\n\n`
      } else {
        textResult += `## Location ${i + 1}\n\n`
      }

      if (score.categoryScores) {
        textResult += `### Category Scores\n\n`

        if (score.categoryScores.sight) {
          textResult += `**🏛️ Sights**\n`
          textResult += `- Overall: ${score.categoryScores.sight.overall}/100\n`
          if (score.categoryScores.sight.historical) {
            textResult += `- Historical: ${score.categoryScores.sight.historical}/100\n`
          }
          if (score.categoryScores.sight.beachAndPark) {
            textResult += `- Beach & Park: ${score.categoryScores.sight.beachAndPark}/100\n`
          }
          textResult += `\n`
        }

        if (score.categoryScores.restaurant) {
          textResult += `**🍽️ Restaurants**\n`
          textResult += `- Overall: ${score.categoryScores.restaurant.overall}/100\n`
          if (score.categoryScores.restaurant.vegetarian) {
            textResult += `- Vegetarian Options: ${score.categoryScores.restaurant.vegetarian}/100\n`
          }
          textResult += `\n`
        }

        if (score.categoryScores.shopping) {
          textResult += `**🛍️ Shopping**\n`
          textResult += `- Overall: ${score.categoryScores.shopping.overall}/100\n`
          if (score.categoryScores.shopping.luxury) {
            textResult += `- Luxury: ${score.categoryScores.shopping.luxury}/100\n`
          }
          textResult += `\n`
        }

        if (score.categoryScores.nightLife) {
          textResult += `**🎉 Nightlife**\n`
          textResult += `- Overall: ${score.categoryScores.nightLife.overall}/100\n`
          textResult += `\n`
        }
      }

      textResult += `---\n\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { scores, total: scores.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Location Score\n\n${errorMessage}`,
        },
      ],
    }
  }
}
