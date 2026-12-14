export const en = {
  siteTitle: 'Wardrobe',
  tagline: 'Weekday outfits and the item register, in one static site.',
  nav: { outfits: 'Outfits', items: 'Items', search: 'Search by code' },
  weekdays: {
    monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday',
    friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
  },
  seasons: { winter: 'Winter', spring: 'Spring', summer: 'Summer', autumn: 'Autumn' },
  outfits: {
    title: 'Weekday outfits', subtitle: 'Combinations by season and weekday, resolved from the item register.',
    empty: 'No outfit registered for this day.', noteLabel: 'Note',
  },
  items: {
    title: 'Items', subtitle: 'Every item is tracked individually by its management code.',
    code: 'Code', brand: 'Brand', name: 'Name', category: 'Category', color: 'Color',
    size: 'Size', serial: 'Serial', status: 'Status', price: 'Price',
    spareButtons: 'Spare buttons', notes: 'Notes', product: 'Product', image: 'Image', none: '-',
  },
  statuses: { owned: 'Owned', ordered: 'Ordered', considering: 'Considering', candidate: 'Candidate' },
  categories: {
    outerwear: 'Outerwear', tops: 'Tops', bottoms: 'Bottoms', footwear: 'Footwear', accessories: 'Accessories',
  },
  spare: { included: 'Included', notIncluded: 'Not included', unknown: 'Unknown' },
  search: {
    title: 'Search by management code', subtitle: 'Find the item that a physical label refers to.',
    placeholder: 'Type a code, brand, or name', noResults: 'No items match.', resultCount: 'items found',
  },
} as const;
