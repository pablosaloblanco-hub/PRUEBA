export const routeLimit = 75;
export const stopLimit = 40;
const pattern = /^(?:[a-z0-9]+-)*[a-z0-9]+$/;

export function validRoute(route) {
  return Boolean(route && typeof route.id === 'string' && /^personal-[a-f0-9-]{10,50}$/.test(route.id) &&
    typeof route.title === 'string' && route.title.trim().length >= 3 && route.title.length <= 60 &&
    Array.isArray(route.stops) && route.stops.length > 0 && route.stops.length <= stopLimit &&
    new Set(route.stops).size === route.stops.length &&
    route.stops.every((id) => typeof id === 'string' && id.length <= 90 && pattern.test(id)));
}

export function cleanRoutes(routes) {
  if (!Array.isArray(routes)) return [];
  return [...new Map(routes.filter(validRoute).map(({id,title,stops}) => [id,{id,title:title.trim(),stops}])).values()].slice(0,routeLimit);
}

export function cleanSavedRoutes(items) {
  return Array.isArray(items)
    ? [...new Set(items.filter((id) => typeof id === 'string' && id.length <= 75 && pattern.test(id)))].slice(0,routeLimit)
    : [];
}

export function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
