// Common types
export interface AmadeusResponse<T> {
  meta: {
    count: number
    links?: {
      self: string
      next?: string
      last?: string
    }
  }
  data: T
  dictionaries?: unknown
  warnings?: Array<{
    status: number
    code: number
    title: string
    detail: string
  }>
}

// Airline types
export interface Airline {
  type: 'airline'
  iataCode: string
  icaoCode?: string
  businessName: string
  commonName?: string
}

// Location types
export interface Location {
  type: 'location'
  subType?: 'AIRPORT' | 'CITY' | 'POINT_OF_INTEREST'
  name: string
  detailedName?: string
  id?: string
  iataCode?: string
  address?: {
    cityName?: string
    cityCode?: string
    countryName?: string
    countryCode?: string
    regionCode?: string
  }
  geoCode?: {
    latitude: number
    longitude: number
  }
}

// Flight types
export interface FlightOffer {
  type: 'flight-offer'
  id: string
  source: string
  instantTicketingRequired?: boolean
  nonHomogeneous?: boolean
  oneWay?: boolean
  lastTicketingDate?: string
  numberOfBookableSeats?: number
  itineraries: Itinerary[]
  price: Price
  pricingOptions?: {
    fareType?: string[]
    includedCheckedBagsOnly?: boolean
  }
  validatingAirlineCodes?: string[]
  travelerPricings?: TravelerPricing[]
}

export interface Itinerary {
  duration?: string
  segments: Segment[]
}

export interface Segment {
  departure: FlightEndPoint
  arrival: FlightEndPoint
  carrierCode: string
  number: string
  aircraft?: {
    code: string
  }
  operating?: {
    carrierCode: string
  }
  duration?: string
  id: string
  numberOfStops?: number
  blacklistedInEU?: boolean
}

export interface FlightEndPoint {
  iataCode: string
  terminal?: string
  at: string
}

export interface Price {
  currency: string
  total: string
  base: string
  fees?: Array<{
    amount: string
    type: string
  }>
  grandTotal: string
}

export interface TravelerPricing {
  travelerId: string
  fareOption: string
  travelerType: string
  price: Price
  fareDetailsBySegment: Array<{
    segmentId: string
    cabin: string
    fareBasis: string
    brandedFare?: string
    class: string
    includedCheckedBags?: {
      quantity: number
    }
  }>
}

// Hotel types
export interface Hotel {
  type: 'hotel'
  hotelId: string
  chainCode?: string
  dupeId?: string
  name: string
  rating?: string
  cityCode?: string
  latitude?: number
  longitude?: number
  hotelDistance?: {
    distance: number
    distanceUnit: string
  }
  address?: {
    countryCode: string
  }
  contact?: {
    phone?: string
    fax?: string
  }
  description?: {
    lang?: string
    text?: string
  }
  amenities?: string[]
  media?: Array<{
    uri: string
    category: string
  }>
}

export interface HotelOffer {
  type: 'hotel-offers'
  hotel: Hotel
  available: boolean
  offers: Array<{
    id: string
    checkInDate: string
    checkOutDate: string
    rateCode?: string
    rateFamilyEstimated?: {
      code: string
      type: string
    }
    room: {
      type: string
      typeEstimated?: {
        category: string
        beds: number
        bedType: string
      }
      description?: {
        text: string
        lang: string
      }
    }
    guests: {
      adults: number
    }
    price: {
      currency: string
      base?: string
      total: string
      variations?: {
        average?: {
          base: string
        }
        changes?: Array<{
          startDate: string
          endDate: string
          total: string
        }>
      }
    }
    policies?: {
      paymentType?: string
      cancellation?: {
        deadline: string
      }
    }
    self?: string
  }>
  self?: string
}

export interface HotelRating {
  hotelId: string
  overallRating?: number
  numberOfReviews?: number
  numberOfRatings?: number
  sentiments?: {
    sleepQuality?: number
    service?: number
    facilities?: number
    roomComforts?: number
    valueForMoney?: number
    catering?: number
    location?: number
    internet?: number
    [key: string]: number | undefined
  }
}

// Points of Interest
export interface PointOfInterest {
  type: 'location'
  subType?: string
  id: string
  self?: {
    href: string
    methods: string[]
  }
  geoCode: {
    latitude: number
    longitude: number
  }
  name: string
  category: string
  rank?: number
  tags?: string[]
}

// Activity
export interface Activity {
  type: 'activity'
  id: string
  self?: {
    href: string
    methods: string[]
  }
  name: string
  shortDescription?: string
  description?: string
  geoCode: {
    latitude: number
    longitude: number
  }
  rating?: string
  pictures?: string[]
  bookingLink?: string
  price?: {
    currencyCode: string
    amount: string
  }
  minimumDuration?: string
}

// Delay Prediction
export interface FlightDelay {
  id: string
  probability: string
  result: string
  subType: string
  type: 'prediction'
}

// Location Score
export interface LocationScore {
  type: string
  subtype?: string
  name?: string
  geoCode?: {
    latitude: number
    longitude: number
  }
  category?: string
  categoryScores?: {
    sight?: {
      overall: number
      historical: number
      beachAndPark: number
    }
    restaurant?: {
      overall: number
      vegetarian: number
    }
    shopping?: {
      overall: number
      luxury: number
    }
    nightLife?: {
      overall: number
    }
  }
}

// Transfer
export interface Transfer {
  type: 'transfer'
  id: string
  transferType: string
  start: TransferPoint
  end: TransferPoint
  duration?: string
  vehicle: {
    code: string
    category: string
    description: string
    seats?: Array<{
      count: number
    }>
    imageURL?: string
  }
  serviceProvider?: {
    code: string
    name: string
    logoUrl?: string
  }
  quotation: {
    monetaryAmount: string
    currencyCode: string
  }
  converted?: {
    monetaryAmount: string
    currencyCode: string
  }
  distance?: {
    value: number
    unit: string
  }
}

export interface TransferPoint {
  locationCode?: string
  address?: {
    line: string
    zip?: string
    countryCode: string
    cityName?: string
  }
  googlePlaceId?: string
  name?: string
  dateTime?: string
}

// Trip Purpose
export interface TripPurpose {
  type: 'prediction'
  subType: string
  id: string
  result: string
  probability: string
}

// Travel Recommendation
export interface TravelRecommendation {
  type: string
  subtype: string
  name: string
  iataCode?: string
}

// Flight Price Analysis
export interface FlightPriceAnalysis {
  type: 'flight-price'
  origin: {
    iataCode: string
  }
  destination: {
    iataCode: string
  }
  departureDate: string
  returnDate?: string
  priceMetrics: Array<{
    amount: string
    quartileRanking: string
  }>
}
