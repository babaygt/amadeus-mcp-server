import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { PointOfInterest } from '../types/amadeus.types.js'

export const searchPointsOfInterestInputSchema = {
  latitude: z.number().min(-90).max(90).describe('Latitude coordinate'),
  longitude: z.number().min(-180).max(180).describe('Longitude coordinate'),
  radius: z
    .number()
    .positive()
    .optional()
    .describe('Search radius in kilometers (default: 1)'),
  categories: z
    .array(z.string())
    .optional()
    .describe('Filter by categories (e.g., ["SIGHTS", "RESTAURANT"])'),
}

const inputSchemaObject = z.object(searchPointsOfInterestInputSchema)

export const searchPointsOfInterestTool = {
  name: 'search_points_of_interest',
  title: 'Search Points of Interest',
  description:
    'Find points of interest (attractions, restaurants, landmarks) near a geographic location. Returns names, categories, and rankings.',
  inputSchema: searchPointsOfInterestInputSchema,
}

export async function handleSearchPointsOfInterest(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchPointsOfInterest(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Points of Interest Found\n\nNo attractions or landmarks found near (${params.latitude}, ${params.longitude}).\n\nTry increasing the search radius.`,
          },
        ],
      }
    }

    const pois = data as PointOfInterest[]
    let textResult = `# Points of Interest\n\n`
    textResult += `**Location:** ${params.latitude}, ${params.longitude}\n`
    if (params.radius) {
      textResult += `**Search Radius:** ${params.radius} km\n`
    }
    textResult += `\n`
    textResult += `Found ${pois.length} point(s) of interest\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < Math.min(pois.length, 20); i++) {
      const poi = pois[i]
      textResult += `## ${i + 1}. ${poi.name}\n\n`

      if (poi.category) {
        textResult += `**Category:** ${poi.category}\n`
      }
      if (poi.rank) {
        textResult += `**Rank:** ${poi.rank}\n`
      }
      if (poi.geoCode) {
        textResult += `**Location:** ${poi.geoCode.latitude}, ${poi.geoCode.longitude}\n`
      }
      if (poi.tags && poi.tags.length > 0) {
        textResult += `**Tags:** ${poi.tags.slice(0, 5).join(', ')}\n`
      }
      textResult += `\n`
    }

    if (pois.length > 20) {
      textResult += `\n*Showing 20 of ${pois.length} results*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: {
        pointsOfInterest: pois.slice(0, 20),
        total: pois.length,
      },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Searching Points of Interest\n\n${errorMessage}`,
        },
      ],
    }
  }
}
