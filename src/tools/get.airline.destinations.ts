import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { Location } from '../types/amadeus.types.js'

export const getAirlineDestinationsInputSchema = {
  airlineCode: z
    .string()
    .length(2)
    .describe('Airline IATA code (e.g., "BA", "AA")'),
}

const inputSchemaObject = z.object(getAirlineDestinationsInputSchema)

export const getAirlineDestinationsTool = {
  name: 'get_airline_destinations',
  title: 'Get Airline Destinations',
  description:
    'Get all destinations served by a specific airline. Useful for finding where an airline flies.',
  inputSchema: getAirlineDestinationsInputSchema,
}

export async function handleGetAirlineDestinations(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getAirlineDestinations(params.airlineCode)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Destinations Found\n\nNo destination data found for airline: ${params.airlineCode}`,
          },
        ],
      }
    }

    const destinations = data as Location[]
    let textResult = `# Destinations Served by ${params.airlineCode}\n\n`
    textResult += `Found ${destinations.length} destination(s)\n\n`
    textResult += `---\n\n`

    // Group destinations by first letter for better readability
    const grouped: { [key: string]: Location[] } = {}

    for (const dest of destinations) {
      const firstLetter = dest.name.charAt(0).toUpperCase()
      if (!grouped[firstLetter]) {
        grouped[firstLetter] = []
      }
      grouped[firstLetter].push(dest)
    }

    for (const letter of Object.keys(grouped).sort()) {
      textResult += `## ${letter}\n\n`
      for (const dest of grouped[letter]) {
        textResult += `- **${dest.name}** (${dest.iataCode})`
        if (dest.subType) {
          textResult += ` - ${dest.subType}`
        }
        textResult += `\n`
      }
      textResult += `\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { destinations, total: destinations.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Airline Destinations\n\n${errorMessage}`,
        },
      ],
    }
  }
}
