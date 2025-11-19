export const normalizeLocation = (location) => {
  return location.trim().toUpperCase();
};

export const filterPostsByLocation = (posts, filterLocation) => {
  if (!filterLocation) return posts;
  const normalized = normalizeLocation(filterLocation);
  return posts.filter(post => normalizeLocation(post.location).includes(normalized));
};

export const getUniqueLocations = (posts) => {
  const locations = posts.map(post => normalizeLocation(post.location));
  return [...new Set(locations)].sort();
};
