# Amadeus MCP Server

A comprehensive Model Context Protocol (MCP) server for Amadeus travel APIs. Search flights, hotels, activities, and get travel information through a standardized interface for AI assistants.

## Features

### Flight Operations

- **Search Flight Offers** - Find available flights with prices and details
- **Flight Price Analysis** - Analyze if a flight price is a good deal
- **Cheapest Flight Dates** - Find the best dates to fly for budget travelers
- **Flight Inspiration** - Get destination suggestions with prices

### Hotel Operations

- **Search Hotels** - Find hotels in a city with amenities and ratings
- **Search Hotel Offers** - Get room availability and prices
- **Hotel Ratings** - View customer ratings and sentiment analysis

### Reference Data

- **Airline Information** - Lookup airline details by IATA code
- **Airline Destinations** - Find all destinations served by an airline
- **Location Search** - Search for airports and cities

### Travel & Activities

- **Points of Interest** - Find attractions and landmarks near a location
- **Tours & Activities** - Search for tours and experiences
- **Travel Recommendations** - Get similar destination suggestions
- **Location Scores** - Evaluate areas by category (dining, shopping, etc.)

## Prerequisites

- Node.js 23+ (recommended) or 20+
- npm or yarn
- Amadeus API credentials (free at [developers.amadeus.com](https://developers.amadeus.com/))

## Quick Start

### 1. Get Amadeus API Credentials

1. Visit [Amadeus for Developers](https://developers.amadeus.com/)
2. Create a free account
3. Create a new app to get your API credentials
4. Copy your **Client ID** and **Client Secret**

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy the example environment file and add your credentials:

```bash
cp .env.example .env
```

Edit `.env` and add your Amadeus credentials:

```env
AMADEUS_CLIENT_ID=your_client_id_here
AMADEUS_CLIENT_SECRET=your_client_secret_here
PORT=3040
NODE_ENV=development
```

**Important:** The default environment is `test` (free tier). To use production:

```env
AMADEUS_HOSTNAME=production
```

### 4. Run the Server

**Development mode** (with hot reload):

```bash
npm run dev
```

**Production mode:**

```bash
npm run build
npm start
```

The server will start on `http://localhost:3040`

## Testing the Server

### Health Check

```bash
curl http://localhost:3040/health
```

### Server Info

```bash
curl http://localhost:3040/
```

### Example MCP Request

Search for flights from New York to Paris:

```bash
curl -X POST http://localhost:3040/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "search_flight_offers",
      "arguments": {
        "originLocationCode": "NYC",
        "destinationLocationCode": "PAR",
        "departureDate": "2025-06-01",
        "adults": 1
      }
    }
  }'
```

## 🛠️ Available Tools

### Flight Tools

#### `search_flight_offers`

Search for flight offers between two locations.

**Parameters:**

- `originLocationCode` (string, required) - Origin airport IATA code (e.g., "NYC")
- `destinationLocationCode` (string, required) - Destination airport IATA code (e.g., "PAR")
- `departureDate` (string, required) - Departure date (YYYY-MM-DD)
- `returnDate` (string, optional) - Return date for round-trip
- `adults` (number, default: 1) - Number of adult passengers (1-9)
- `children` (number, optional) - Number of children (2-11 years)
- `infants` (number, optional) - Number of infants (under 2)
- `travelClass` (string, optional) - ECONOMY, PREMIUM_ECONOMY, BUSINESS, FIRST
- `nonStop` (boolean, optional) - Only non-stop flights
- `currencyCode` (string, optional) - Currency for prices (e.g., "USD")
- `maxPrice` (number, optional) - Maximum price filter
- `max` (number, default: 10) - Maximum results (1-250)

#### `get_flight_price_analysis`

Analyze if a flight price is a good deal based on historical data.

**Parameters:**

- `originIataCode` (string, required) - Origin airport code
- `destinationIataCode` (string, required) - Destination airport code
- `departureDate` (string, required) - Departure date (YYYY-MM-DD)
- `returnDate` (string, optional) - Return date
- `currencyCode` (string, optional) - Currency code

#### `get_cheapest_flight_dates`

Find the cheapest dates to fly between two locations.

**Parameters:**

- `origin` (string, required) - Origin airport code
- `destination` (string, required) - Destination airport code
- `departureDate` (string, optional) - Preferred departure date
- `oneWay` (boolean, optional) - Search one-way flights
- `duration` (string, optional) - Trip duration in days
- `nonStop` (boolean, optional) - Only non-stop flights
- `maxPrice` (number, optional) - Maximum price

#### `get_flight_inspiration`

Get destination suggestions with prices from an origin.

**Parameters:**

- `origin` (string, required) - Origin airport code
- `departureDate` (string, optional) - Departure date
- `oneWay` (boolean, optional) - One-way flights only
- `duration` (string, optional) - Trip duration in days
- `nonStop` (boolean, optional) - Only non-stop flights
- `maxPrice` (number, optional) - Maximum price

### Hotel Tools

#### `search_hotels`

Search for hotels in a city.

**Parameters:**

- `cityCode` (string, required) - City IATA code (e.g., "PAR", "NYC")
- `radius` (number, optional) - Search radius in km
- `radiusUnit` (string, optional) - KM or MILE
- `chainCodes` (string, optional) - Hotel chain codes (comma-separated)
- `amenities` (array, optional) - Required amenities
- `ratings` (array, optional) - Hotel star ratings

#### `search_hotel_offers`

Get available room offers for specific hotels.

**Parameters:**

- `hotelIds` (string, required) - Hotel IDs (comma-separated, max 3)
- `adults` (number, default: 1) - Number of adults per room
- `checkInDate` (string, required) - Check-in date (YYYY-MM-DD)
- `checkOutDate` (string, required) - Check-out date (YYYY-MM-DD)
- `roomQuantity` (number, optional) - Number of rooms
- `priceRange` (string, optional) - Price range (e.g., "100-500")
- `currency` (string, optional) - Currency code
- `paymentPolicy` (string, optional) - NONE, DEPOSIT, GUARANTEE
- `boardType` (string, optional) - Meal plan type

#### `get_hotel_ratings`

Get customer ratings and reviews for hotels.

**Parameters:**

- `hotelIds` (string, required) - Hotel IDs (comma-separated)

### Reference Data Tools

#### `get_airline_info`

Get information about airlines by IATA code.

**Parameters:**

- `airlineCodes` (string, required) - Airline codes (comma-separated)

#### `get_airline_destinations`

Get all destinations served by an airline.

**Parameters:**

- `airlineCode` (string, required) - Airline IATA code (2 letters)

#### `search_locations`

Search for airports and cities by keyword.

**Parameters:**

- `keyword` (string, required) - Search keyword
- `subType` (array, optional) - Filter by AIRPORT or CITY
- `pageLimit` (number, default: 10) - Maximum results (1-100)

### Travel & Activity Tools

#### `search_points_of_interest`

Find attractions and landmarks near a location.

**Parameters:**

- `latitude` (number, required) - Latitude (-90 to 90)
- `longitude` (number, required) - Longitude (-180 to 180)
- `radius` (number, optional) - Search radius in km
- `categories` (array, optional) - Filter by categories

#### `search_activities`

Find tours and activities near a location.

**Parameters:**

- `latitude` (number, required) - Latitude
- `longitude` (number, required) - Longitude
- `radius` (number, optional) - Search radius in km

#### `get_travel_recommendations`

Get similar destination recommendations.

**Parameters:**

- `cityCodes` (string, required) - City codes (comma-separated)

#### `get_location_score`

Get scores for different categories at a location.

**Parameters:**

- `latitude` (number, required) - Latitude
- `longitude` (number, required) - Longitude
- `category` (string, optional) - SIGHTS, RESTAURANTS, SHOPPING, NIGHTLIFE

## Project Structure

```
amadeus-mcp-server/
├── src/
│   ├── config/
│   │   └── env.config.ts          # Environment configuration
│   ├── types/
│   │   └── amadeus.types.ts       # TypeScript type definitions
│   ├── utils/
│   │   └── logger.ts              # Logging utility
│   ├── services/
│   │   └── amadeus.service.ts     # Amadeus API client
│   ├── tools/                     # MCP tool implementations
│   │   ├── search.flight.offers.ts
│   │   ├── get.flight.price.analysis.ts
│   │   ├── search.hotels.ts
│   │   ├── search.hotel.offers.ts
│   │   ├── get.airline.info.ts
│   │   ├── search.locations.ts
│   │   ├── search.points.of.interest.ts
│   │   └── ... (more tools)
│   ├── routes/
│   │   └── mcp.routes.ts          # MCP endpoint routes
│   └── index.ts                   # Application entry point
├── .env.example                   # Example environment variables
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Configuration

### Environment Variables

| Variable                | Required | Default       | Description                             |
| ----------------------- | -------- | ------------- | --------------------------------------- |
| `AMADEUS_CLIENT_ID`     | Yes      | -             | Your Amadeus API client ID              |
| `AMADEUS_CLIENT_SECRET` | Yes      | -             | Your Amadeus API client secret          |
| `AMADEUS_HOSTNAME`      | No       | `test`        | API environment: `test` or `production` |
| `PORT`                  | No       | `3040`        | Server port                             |
| `NODE_ENV`              | No       | `development` | Node environment                        |

### Test vs Production

- **Test Environment** (default): Free tier with test data, perfect for development
- **Production Environment**: Requires paid plan, real booking data

To use production, set in `.env`:

```env
AMADEUS_HOSTNAME=production
```

## 🐛 Troubleshooting

### Authentication Errors

If you see `401 Authentication failed`:

- Verify your `AMADEUS_CLIENT_ID` and `AMADEUS_CLIENT_SECRET` in `.env`
- Ensure credentials are from the correct environment (test/production)
- Check if your API credentials are active in the Amadeus dashboard

### No Results Returned

- Verify IATA codes are correct (3-letter codes like "NYC", "PAR")
- Check dates are in the future and in YYYY-MM-DD format
- Ensure location coordinates are valid (-90 to 90 for latitude, -180 to 180 for longitude)
- Try broader search criteria (remove filters, increase radius)

### Module Not Found Errors

Make sure you've installed all dependencies:

```bash
npm install
```

If using `.js` imports in TypeScript files, ensure `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext"
  }
}
```

## 📚 Resources

- [Amadeus for Developers](https://developers.amadeus.com/)
- [Amadeus API Documentation](https://developers.amadeus.com/self-service)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/typescript-sdk)

## Contributing

Contributions are welcome!

## License

MIT License - feel free to use this in your projects!

---
