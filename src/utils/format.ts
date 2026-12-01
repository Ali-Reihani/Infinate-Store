export function formatPrice(property: { price: number; currency: 'USD' | 'EUR' | 'TRY'; listing: 'Buy' | 'Rent' }) {
  const value = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price)
  return property.listing === 'Rent' ? `${value}/mo` : value
}
