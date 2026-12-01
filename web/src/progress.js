import {cleanRoutes,cleanSavedRoutes,routeLimit,validRoute} from './routes.js';

export const backupLimit = 1024 * 1024;
const backupFormat = 'gta6espa-atlas-progress';
const validId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function validIds(items) {
  return Array.isArray(items) && items.every((id) => typeof id === 'string' && validId.test(id));
}

export function readBackup(text) {
  const data = JSON.parse(text);
  if (data?.format !== backupFormat || ![1,2].includes(data.version) || !validIds(data.saved) || !validIds(data.visited)) {
    throw new Error('Copia de seguridad incompatible');
  }
  if (data.version === 1) return {...data,routes:[],savedRoutes:[]};
  if (!Array.isArray(data.routes) || data.routes.length > routeLimit || !data.routes.every(validRoute) || !validIds(data.savedRoutes)) {
    throw new Error('Copia de rutas incompatible');
  }
  return {...data,routes:cleanRoutes(data.routes),savedRoutes:cleanSavedRoutes(data.savedRoutes)};
}

export function createBackup({saved,visited,routes,savedRoutes}) {
  return JSON.stringify({format:backupFormat,version:2,saved,visited,routes,savedRoutes}, null, 2);
}

export function mergeBackup(current, backup) {
  const ids = new Set(current.routes.map((route) => route.id));
  return {
    saved: [...new Set([...current.saved, ...backup.saved])],
    visited: [...new Set([...current.visited, ...backup.visited])],
    routes: cleanRoutes([...current.routes,...backup.routes.filter((route) => !ids.has(route.id))]),
    savedRoutes: cleanSavedRoutes([...current.savedRoutes,...backup.savedRoutes])
  };
}
