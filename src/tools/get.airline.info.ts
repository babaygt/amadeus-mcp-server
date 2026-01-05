import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'
import type { Airline } from '../types/amadeus.types.js'

export const getAirlineInfoInputSchema = {
  airlineCodes: z
    .string()
    .describe('Airline IATA codes (comma-separated, e.g., "BA,AA,LH")'),
}

const inputSchemaObject = z.object(getAirlineInfoInputSchema)

export const getAirlineInfoTool = {
  name: 'get_airline_info',
  title: 'Get Airline Information',
  description:
    'Get information about airlines by their IATA codes. Returns airline names, ICAO codes, and business names.',
  inputSchema: getAirlineInfoInputSchema,
}

export async function handleGetAirlineInfo(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getAirlines(params.airlineCodes)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Airline Data Found\n\nNo information found for airline code(s): ${params.airlineCodes}`,
          },
        ],
      }
    }

    const airlines = data as Airline[]
    let textResult = `# Airline Information\n\n`
    textResult += `Found ${airlines.length} airline(s)\n\n`
    textResult += `---\n\n`

    for (const airline of airlines) {
      textResult += `## ${airline.businessName}\n\n`
      textResult += `**IATA Code:** ${airline.iataCode}\n`
      if (airline.icaoCode) {
        textResult += `**ICAO Code:** ${airline.icaoCode}\n`
      }
      if (airline.commonName) {
        textResult += `**Common Name:** ${airline.commonName}\n`
      }
      textResult += `\n`
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { airlines, total: airlines.length },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Airline Info\n\n${errorMessage}`,
        },
      ],
    }
  }
}
