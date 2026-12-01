import propertiesData from '../data/properties.json'
import type { Property } from '../types/property'

export const propertyService = {
  async getAll(): Promise<Property[]> {
    return structuredClone(propertiesData) as Property[]
  },
  async getById(id: string): Promise<Property | undefined> {
    return (propertiesData as Property[]).find((property) => property.id === id)
  },
}
