import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { HotelRating } from '../types/amadeus.types.js'

export const getHotelRatingsInputSchema = {
  hotelIds: z
    .string()
    .describe('Hotel IDs (comma-separated, e.g., "MCLONGHM,ADNYCCTB")'),
}

const inputSchemaObject = z.object(getHotelRatingsInputSchema)

export const getHotelRatingsTool = {
  name: 'get_hotel_ratings',
  title: 'Get Hotel Ratings',
  description:
    'Get customer ratings and reviews sentiment for hotels. Returns overall ratings and specific category scores.',
  inputSchema: getHotelRatingsInputSchema,
}

export async function handleGetHotelRatings(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getHotelRatings(params.hotelIds)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Ratings Available\n\nNo ratings data found for the specified hotels.`,
          },
        ],
      }
    }

    const ratings = data as HotelRating[]
    let textResult = `# Hotel Ratings & Reviews\n\n`
    textResult += `Found ratings for ${ratings.length} hotel(s)\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < ratings.length; i++) {
      const rating = ratings[i]
      textResult += `## Hotel: ${rating.hotelId}\n\n`

      if (rating.overallRating !== undefined) {
        const stars = Math.round(rating.overallRating / 20) // Convert 0-100 to 0-5
        textResult += `**Overall Rating:** ${'⭐'.repeat(stars)} (${
          rating.overallRating
        }/100)\n`
      }

      if (rating.numberOfReviews) {
        textResult += `**Number of Reviews:** ${rating.numberOfReviews}\n`
      }
      if (rating.numberOfRatings) {
        textResult += `**Number of Ratings:** ${rating.numberOfRatings}\n`
      }
      textResult += `\n`

      if (rating.sentiments) {
        textResult += `### Category Ratings\n\n`

        const sentimentLabels: { [key: string]: string } = {
          sleepQuality: '😴 Sleep Quality',
          service: '🤝 Service',
          facilities: '🏨 Facilities',
          roomComforts: '🛏️ Room Comfort',
          valueForMoney: '💰 Value for Money',
          catering: '🍽️ Catering',
          location: '📍 Location',
          internet: '📶 Internet',
        }

        for (const [key, value] of Object.entries(rating.sentiments)) {
          if (value !== undefined) {
            const label = sentimentLabels[key] || key
            const stars = Math.round(value / 20)
            textResult += `- ${label}: ${'⭐'.repeat(stars)} (${value}/100)\n`
          }
        }
        textResult += `\n`
      }

      textResult += `---\n\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { ratings, total: ratings.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Hotel Ratings\n\n${errorMessage}\n\nPlease check:\n- Hotel IDs are valid\n- Ratings data is available for these hotels`,
        },
      ],
    }
  }
}
