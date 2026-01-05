declare module 'amadeus' {
  interface AmadeusConfig {
    clientId: string
    clientSecret: string
    hostname?: string
  }

  interface AmadeusResponse<T> {
    data: T
    result?: {
      errors?: Array<{
        status?: number
        code?: number
        title?: string
        detail?: string
      }>
    }
    response?: {
      statusCode?: number
      body?: string
      result?: {
        errors?: Array<{
          status?: number
          code?: number
          title?: string
          detail?: string
        }>
      }
    }
  }

  class Amadeus {
    constructor(config: AmadeusConfig)

    referenceData: {
      airlines: {
        get(params: { airlineCodes: string }): Promise<AmadeusResponse<any>>
      }
      locations: {
        get(params: any): Promise<AmadeusResponse<any>>
        hotels: {
          byCity: {
            get(params: any): Promise<AmadeusResponse<any>>
          }
        }
        pointsOfInterest: {
          get(params: any): Promise<AmadeusResponse<any>>
        }
      }
      location(locationId: string): {
        get(): Promise<AmadeusResponse<any>>
      }
      recommendedLocations: {
        get(params: { cityCodes: string }): Promise<AmadeusResponse<any>>
      }
    }

    airline: {
      destinations: {
        get(params: { airlineCode: string }): Promise<AmadeusResponse<any>>
      }
    }

    shopping: {
      flightOffersSearch: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
      flightDates: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
      flightDestinations: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
      hotelOffersSearch: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
      activities: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
      activity(activityId: string): {
        get(): Promise<AmadeusResponse<any>>
      }
      transferOffers: {
        post(body: string): Promise<AmadeusResponse<any>>
      }
    }

    ereputation: {
      hotelSentiments: {
        get(params: { hotelIds: string }): Promise<AmadeusResponse<any>>
      }
    }

    analytics: {
      itineraryPriceMetrics: {
        get(params: any): Promise<AmadeusResponse<any>>
      }
    }

    travel: {
      predictions: {
        flightDelay: {
          get(params: any): Promise<AmadeusResponse<any>>
        }
        tripPurpose: {
          get(params: any): Promise<AmadeusResponse<any>>
        }
      }
      analytics: {
        airTraffic: {
          traveled: {
            get(params: any): Promise<AmadeusResponse<any>>
          }
          busiestPeriod: {
            get(params: any): Promise<AmadeusResponse<any>>
          }
        }
      }
    }

    location: {
      analytics: {
        categoryRatedAreas: {
          get(params: any): Promise<AmadeusResponse<any>>
        }
      }
    }
  }

  export = Amadeus
}
