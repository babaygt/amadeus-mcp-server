import { z } from 'zod'
import { AmadeusService } from '../services/amadeus.service.js'

export const getFlightPriceAnalysisInputSchema = {
  originIataCode: z
    .string()
    .length(3)
    .describe('Origin airport IATA code (e.g., NYC)'),
  destinationIataCode: z
    .string()
    .length(3)
    .describe('Destination airport IATA code (e.g., LON)'),
  departureDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe('Departure date in YYYY-MM-DD format'),
  returnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe('Return date in YYYY-MM-DD format (for round-trip)'),
  currencyCode: z
    .string()
    .length(3)
    .optional()
    .describe('Currency code (e.g., USD, EUR)'),
}

const inputSchemaObject = z.object(getFlightPriceAnalysisInputSchema)

export const getFlightPriceAnalysisTool = {
  name: 'get_flight_price_analysis',
  title: 'Get Flight Price Analysis',
  description:
    'Analyze if a flight price is high or low compared to historical data. Returns quartile ranking to help determine if it is a good deal.',
  inputSchema: getFlightPriceAnalysisInputSchema,
}

export async function handleGetFlightPriceAnalysis(
  params: z.infer<typeof inputSchemaObject>
) {
  try {
    const service = new AmadeusService()
    const data = await service.getFlightPriceAnalysis(params)

    if (!data || data.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `# No Price Data Available\n\nNo historical price data found for this route.`,
          },
        ],
      }
    }

    const analysis = data[0]
    let textResult = `# Flight Price Analysis\n\n`
    textResult += `**Route:** ${params.originIataCode} → ${params.destinationIataCode}\n`
    textResult += `**Departure:** ${params.departureDate}\n`
    if (params.returnDate) {
      textResult += `**Return:** ${params.returnDate}\n`
    }
    textResult += `\n---\n\n`

    if (analysis.priceMetrics && analysis.priceMetrics.length > 0) {
      for (const metric of analysis.priceMetrics) {
        textResult += `## Price Metric\n\n`
        textResult += `**Amount:** ${metric.amount}\n`
        textResult += `**Quartile Ranking:** ${metric.quartileRanking}\n\n`

        // Interpret quartile ranking
        const ranking = metric.quartileRanking
        if (ranking === 'MINIMUM' || ranking === 'FIRST') {
          textResult += `✅ **Great Deal!** This price is in the lowest 25% of historical prices.\n\n`
        } else if (ranking === 'MEDIUM') {
          textResult += `📊 **Average Price** - This price is around the median of historical prices.\n\n`
        } else if (ranking === 'THIRD') {
          textResult += `⚠️ **Above Average** - This price is in the upper 25% of historical prices.\n\n`
        } else if (ranking === 'MAXIMUM') {
          textResult += `❌ **High Price** - This price is in the highest quartile. Consider waiting or checking other dates.\n\n`
        }
      }
    }

    return {
      content: [{ type: 'text' as const, text: textResult }],
      structuredContent: { analysis: data },
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'
    return {
      content: [
        {
          type: 'text' as const,
          text: `# Error Getting Price Analysis\n\n${errorMessage}`,
        },
      ],
    }
  }
}
