export type PropertyType = 'Apartment' | 'Villa' | 'House' | 'Commercial'
export type ListingType = 'Buy' | 'Rent'

export interface Property {
  id: string
  title: string
  description: string
  price: number
  currency: 'USD' | 'EUR' | 'TRY'
  city: string
  neighborhood: string
  address: string
  type: PropertyType
  listing: ListingType
  area: number
  bedrooms: number
  bathrooms: number
  floor: number
  year: number
  amenities: string[]
  images: string[]
  video?: string
  sourceUrl?: string
  floorPlan: string
  panorama?: string
  modelPath?: string
  status: 'Available' | 'Reserved'
  featured: boolean
  accent: string
  roomNames: string[]
}
