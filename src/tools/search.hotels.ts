import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { Hotel } from '../types/amadeus.types.js'

export const searchHotelsInputSchema = {
  cityCode: z
    .string()
    .length(3)
    .describe('City IATA code (e.g., PAR for Paris, NYC for New York)'),
  radius: z.number().positive().optional().describe('Search radius in km'),
  radiusUnit: z.enum(['KM', 'MILE']).optional().describe('Unit for radius'),
  chainCodes: z
    .string()
    .optional()
    .describe('Hotel chain codes (comma-separated, e.g., "MC,RT")'),
  amenities: z
    .array(z.string())
    .optional()
    .describe('Required amenities (e.g., ["WIFI", "POOL", "GYM"])'),
  ratings: z
    .array(z.string())
    .optional()
    .describe('Hotel star ratings (e.g., ["4", "5"])'),
}

const inputSchemaObject = z.object(searchHotelsInputSchema)

export const searchHotelsTool = {
  name: 'search_hotels',
  title: 'Search Hotels',
  description:
    'Search for hotels in a specific city. Returns a list of hotels with their basic information, location, and amenities.',
  inputSchema: searchHotelsInputSchema,
}

export async function handleSearchHotels(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchHotels(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Hotels Found\n\nNo hotels found in ${params.cityCode}.\n\nTry:\n- Different city code\n- Larger search radius\n- Fewer filters`,
          },
        ],
      }
    }

    const hotels = data as Hotel[]
    let textResult = `# Hotels in ${params.cityCode}\n\n`
    textResult += `Found ${hotels.length} hotel(s)\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < Math.min(hotels.length, 20); i++) {
      const hotel = hotels[i]
      textResult += `## ${i + 1}. ${hotel.name}\n\n`

      if (hotel.hotelId) {
        textResult += `**Hotel ID:** ${hotel.hotelId}\n`
      }
      if (hotel.rating) {
        textResult += `**Rating:** ${'⭐'.repeat(parseInt(hotel.rating))} (${
          hotel.rating
        } stars)\n`
      }
      if (hotel.chainCode) {
        textResult += `**Chain:** ${hotel.chainCode}\n`
      }
      if (hotel.latitude && hotel.longitude) {
        textResult += `**Location:** ${hotel.latitude}, ${hotel.longitude}\n`
      }
      if (hotel.hotelDistance) {
        textResult += `**Distance from center:** ${hotel.hotelDistance.distance} ${hotel.hotelDistance.distanceUnit}\n`
      }
      if (hotel.amenities && hotel.amenities.length > 0) {
        textResult += `**Amenities:** ${hotel.amenities
          .slice(0, 10)
          .join(', ')}\n`
      }
      textResult += `\n`
    }

    if (hotels.length > 20) {
      textResult += `\n*Showing 20 of ${hotels.length} results. Use hotel IDs to get offers.*\n`
    } else {
      textResult += `\n*Use hotel IDs with search_hotel_offers to check availability and prices.*\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { hotels: hotels.slice(0, 20), total: hotels.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Searching Hotels\n\n${errorMessage}\n\nPlease check:\n- City code is valid\n- API credentials are correct`,
        },
      ],
    }
  }
}
