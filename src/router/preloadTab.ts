import { MainTab } from './router';

const chunkCache = new Map<MainTab, Promise<void>>();

/**
 * Preloads the lazy-loaded JS chunk for a handbook tab so View Transitions
 * render the destination section synchronously behind the WebGL Distortion Wave.
 */
export function preloadTabChunk(tab: MainTab): Promise<void> {
  const existing = chunkCache.get(tab);
  if (existing) return existing;

  let loader: Promise<unknown>;
  switch (tab) {
    case 'extra':
      loader = import('../components/extra_advances/ExtraAdvancesList');
      break;
    case 'map':
      loader = import('../components/districts/DistrictMap');
      break;
    case 'lore':
      loader = import('../components/lore/LoreCompendium');
      break;
    case 'equipment':
      loader = import('../components/equipment/EquipmentTable');
      break;
    case 'rules':
      loader = import('../components/rules/RulesAndTools');
      break;
    case 'classes':
    case 'landing':
    default:
      loader = Promise.resolve();
      break;
  }

  const promise = loader.then(() => undefined, () => undefined);
  chunkCache.set(tab, promise);
  return promise;
}
