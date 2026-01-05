import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { Activity } from '../types/amadeus.types.js'

export const searchActivitiesInputSchema = {
  latitude: z.number().min(-90).max(90).describe('Latitude coordinate'),
  longitude: z.number().min(-180).max(180).describe('Longitude coordinate'),
  radius: z
    .number()
    .positive()
    .optional()
    .describe('Search radius in kilometers (default: 1)'),
}

const inputSchemaObject = z.object(searchActivitiesInputSchema)

export const searchActivitiesTool = {
  name: 'search_activities',
  title: 'Search Tours and Activities',
  description:
    'Find tours, activities, and experiences near a location. Returns activity details, prices, and booking information.',
  inputSchema: searchActivitiesInputSchema,
}

export async function handleSearchActivities(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchActivities(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Activities Found\n\nNo tours or activities found near (${params.latitude}, ${params.longitude}).\n\nTry increasing the search radius.`,
          },
        ],
      }
    }

    const activities = data as Activity[]
    let textResult = `# Tours & Activities\n\n`
    textResult += `**Location:** ${params.latitude}, ${params.longitude}\n`
    if (params.radius) {
      textResult += `**Search Radius:** ${params.radius} km\n`
    }
    textResult += `\n`
    textResult += `Found ${activities.length} activit${
      activities.length === 1 ? 'y' : 'ies'
    }\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < Math.min(activities.length, 15); i++) {
      const activity = activities[i]
      textResult += `## ${i + 1}. ${activity.name}\n\n`

      if (activity.shortDescription) {
        textResult += `${activity.shortDescription}\n\n`
      }

      if (activity.price) {
        textResult += `**Price:** ${activity.price.currencyCode} ${activity.price.amount}\n`
      }
      if (activity.rating) {
        const numRating = parseFloat(activity.rating)
        if (!isNaN(numRating)) {
          const stars = Math.round(numRating)
          textResult += `**Rating:** ${'⭐'.repeat(stars)} (${
            activity.rating
          })\n`
        }
      }
      if (activity.minimumDuration) {
        textResult += `**Duration:** ${activity.minimumDuration}\n`
      }
      if (activity.geoCode) {
        textResult += `**Location:** ${activity.geoCode.latitude}, ${activity.geoCode.longitude}\n`
      }
      if (activity.bookingLink) {
        textResult += `**Booking:** Available\n`
      }
      textResult += `\n`
    }

    if (activities.length > 15) {
      textResult += `\n*Showing 15 of ${activities.length} results*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: {
        activities: activities.slice(0, 15),
        total: activities.length,
      },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Searching Activities\n\n${errorMessage}`,
        },
      ],
    }
  }
}
