import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { Location } from '../types/amadeus.types.js'

export const searchLocationsInputSchema = {
  keyword: z
    .string()
    .min(1)
    .describe('Search keyword (city name, airport name, or IATA code)'),
  subType: z
    .array(z.enum(['AIRPORT', 'CITY']))
    .optional()
    .describe('Filter by location type'),
  pageLimit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe('Maximum number of results'),
}

const inputSchemaObject = z.object(searchLocationsInputSchema)

export const searchLocationsTool = {
  name: 'search_locations',
  title: 'Search Airports and Cities',
  description:
    'Search for airports and cities by keyword. Returns IATA codes, names, and location details. Useful for finding airport codes.',
  inputSchema: searchLocationsInputSchema,
}

export async function handleSearchLocations(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.searchLocations({
      keyword: params.keyword,
      subType: params.subType,
      page: { limit: params.pageLimit },
    })

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Locations Found\n\nNo airports or cities found matching: "${params.keyword}"`,
          },
        ],
      }
    }

    const locations = data as Location[]
    let textResult = `# Location Search Results: "${params.keyword}"\n\n`
    textResult += `Found ${locations.length} location(s)\n\n`
    textResult += `---\n\n`

    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i]
      textResult += `## ${i + 1}. ${loc.name}\n\n`

      if (loc.iataCode) {
        textResult += `**IATA Code:** ${loc.iataCode}\n`
      }
      if (loc.subType) {
        textResult += `**Type:** ${loc.subType}\n`
      }
      if (loc.detailedName) {
        textResult += `**Full Name:** ${loc.detailedName}\n`
      }
      if (loc.address) {
        const parts = []
        if (loc.address.cityName) parts.push(loc.address.cityName)
        if (loc.address.countryName) parts.push(loc.address.countryName)
        if (parts.length > 0) {
          textResult += `**Location:** ${parts.join(', ')}\n`
        }
      }
      if (loc.geoCode) {
        textResult += `**Coordinates:** ${loc.geoCode.latitude}, ${loc.geoCode.longitude}\n`
      }
      textResult += `\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { locations, total: locations.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Searching Locations\n\n${errorMessage}`,
        },
      ],
    }
  }
}
