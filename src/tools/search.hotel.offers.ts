import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { HotelOffer } from '../types/amadeus.types.js'

export const searchHotelOffersInputSchema = {
  hotelIds: z.string().describe('Hotel IDs (comma-separated, up to 3 hotels)'),
  adults: z
    .number()
    .int()
    .min(1)
    .max(9)
    .default(1)
    .describe('Number of adult guests per room'),
  checkInDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe('Check-in date in YYYY-MM-DD format'),
  checkOutDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe('Check-out date in YYYY-MM-DD format'),
  roomQuantity: z
    .number()
    .int()
    .min(1)
    .max(9)
    .optional()
    .describe('Number of rooms'),
  priceRange: z.string().optional().describe('Price range (e.g., "100-500")'),
  currency: z
    .string()
    .length(3)
    .optional()
    .describe('Currency code (e.g., USD, EUR)'),
  paymentPolicy: z
    .enum(['NONE', 'DEPOSIT', 'GUARANTEE'])
    .optional()
    .describe('Payment policy filter'),
  boardType: z
    .enum([
      'ROOM_ONLY',
      'BREAKFAST',
      'HALF_BOARD',
      'FULL_BOARD',
      'ALL_INCLUSIVE',
    ])
    .optional()
    .describe('Board type (meal plan)'),
}

const inputSchemaObject = z.object(searchHotelOffersInputSchema)

export const searchHotelOffersTool = {
  name: 'search_hotel_offers',
  title: 'Search Hotel Offers',
  description:
    'Get available room offers for specific hotels with prices and details. Use hotel IDs from search_hotels tool.',
  inputSchema: searchHotelOffersInputSchema,
}

export async function handleSearchHotelOffers(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchHotelOffers(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Hotel Offers Available\n\nNo rooms available for the selected hotels on these dates.\n\nTry:\n- Different dates\n- Different hotels\n- Fewer guests per room`,
          },
        ],
      }
    }

    const offers = data as HotelOffer[]
    let textResult = `# Hotel Offers\n\n`
    textResult += `**Check-in:** ${params.checkInDate}\n`
    textResult += `**Check-out:** ${params.checkOutDate}\n`
    textResult += `**Guests:** ${params.adults} adult(s) per room\n`
    if (params.roomQuantity) {
      textResult += `**Rooms:** ${params.roomQuantity}\n`
    }
    textResult += `\n---\n\n`

    for (let i = 0; i < offers.length; i++) {
      const hotelOffer = offers[i]
      textResult += `## ${hotelOffer.hotel.name}\n\n`

      if (hotelOffer.hotel.rating) {
        textResult += `**Rating:** ${'⭐'.repeat(
          parseInt(hotelOffer.hotel.rating)
        )} (${hotelOffer.hotel.rating} stars)\n`
      }
      if (hotelOffer.hotel.hotelId) {
        textResult += `**Hotel ID:** ${hotelOffer.hotel.hotelId}\n`
      }
      if (hotelOffer.hotel.address?.countryCode) {
        textResult += `**Country:** ${hotelOffer.hotel.address.countryCode}\n`
      }
      textResult += `\n`

      if (!hotelOffer.available) {
        textResult += `❌ **Not Available**\n\n`
        continue
      }

      textResult += `✅ **Available**\n\n`

      if (hotelOffer.offers && hotelOffer.offers.length > 0) {
        textResult += `### Room Offers (${hotelOffer.offers.length})\n\n`

        for (let j = 0; j < Math.min(hotelOffer.offers.length, 5); j++) {
          const offer = hotelOffer.offers[j]
          textResult += `#### Offer ${j + 1}\n\n`
          textResult += `**Price:** ${offer.price.currency} ${offer.price.total}\n`

          if (offer.room.type) {
            textResult += `**Room Type:** ${offer.room.type}\n`
          }
          if (offer.room.typeEstimated) {
            textResult += `**Category:** ${offer.room.typeEstimated.category}\n`
            textResult += `**Beds:** ${offer.room.typeEstimated.beds} ${offer.room.typeEstimated.bedType}\n`
          }
          if (offer.room.description?.text) {
            textResult += `**Description:** ${offer.room.description.text.substring(
              0,
              150
            )}...\n`
          }
          if (offer.policies?.paymentType) {
            textResult += `**Payment:** ${offer.policies.paymentType}\n`
          }
          if (offer.policies?.cancellation) {
            textResult += `**Cancellation Deadline:** ${offer.policies.cancellation.deadline}\n`
          }
          textResult += `\n`
        }

        if (hotelOffer.offers.length > 5) {
          textResult += `*Showing 5 of ${hotelOffer.offers.length} offers for this hotel*\n\n`
        }
      }

      textResult += `---\n\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { offers, total: offers.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Hotel Offers\n\n${errorMessage}\n\nPlease check:\n- Hotel IDs are valid\n- Dates are in the future\n- Check-out date is after check-in date`,
        },
      ],
    }
  }
}
