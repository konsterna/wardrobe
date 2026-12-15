export const en = {
  siteTitle: 'Wardrobe',
  tagline: 'Weekday outfits and the item register, in one static site.',
  nav: { outfits: 'Outfits', items: 'Items' },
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
    searchLabel: 'Search items', searchPlaceholder: 'Type a code, brand, or name',
    allCategories: 'All categories', allStatuses: 'All statuses',
    noResults: 'No items match your filters.', resultCount: 'items found',
  },
  statuses: { owned: 'Owned', ordered: 'Ordered', considering: 'Considering', candidate: 'Candidate' },
  categories: {
    outerwear: 'Outerwear', tops: 'Tops', bottoms: 'Bottoms', footwear: 'Footwear', accessories: 'Accessories',
  },
  spare: { included: 'Included', notIncluded: 'Not included', unknown: 'Unknown' },
} as const;
