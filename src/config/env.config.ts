import dotenv from 'dotenv'

dotenv.config()

export const config = {
  // Amadeus API configuration
  amadeus: {
    clientId: process.env.AMADEUS_CLIENT_ID,
    clientSecret: process.env.AMADEUS_CLIENT_SECRET,
    hostname: process.env.AMADEUS_HOSTNAME || 'test', // 'test' or 'production'
  },

  // Server configuration
  port: parseInt(process.env.PORT || '3040'),
  nodeEnv: process.env.NODE_ENV || 'development',

  // Server metadata
  server: {
    name: 'amadeus-mcp-server',
    version: '1.0.0',
  },
} as const

export function validateConfig(): void {
  const required = [
    { key: 'AMADEUS_CLIENT_ID', value: config.amadeus.clientId },
    { key: 'AMADEUS_CLIENT_SECRET', value: config.amadeus.clientSecret },
  ]

  for (const { key, value } of required) {
    if (!value) {
      throw new Error(
        `${key} environment variable not set. Please check your .env file.`
      )
    }
  }

  // Validate hostname value
  if (!['test', 'production'].includes(config.amadeus.hostname)) {
    throw new Error('AMADEUS_HOSTNAME must be either "test" or "production"')
  }
}
