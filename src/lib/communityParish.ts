export const getCommunityParish = (community: string): 'St. James' | 'Trelawny' =>
  community === 'rhyne_park' ? 'St. James' : 'Trelawny';
