/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {FOOD_CATEGORIES, type FoodCategoryId, type LunchLocation, type PollStatus} from '../types/lunch';

/** Versioned localStorage keys used to persist lunch locations, votes, and poll status. */
const STORAGE_KEY = 'lunchvote_locations_v1';
const STATUS_KEY = 'lunchvote_status_v1';
/** Stores the single location ID currently selected by this user in the active poll. */
const USER_VOTE_KEY = 'lunchvote_user_vote_v1';

/** Valid category IDs for safe deserialization from localStorage. */
const VALID_CATEGORIES = new Set<FoodCategoryId>(FOOD_CATEGORIES.map((c) => c.id));

/**
 * Starter suggestions displayed only on a user's very first visit
 * (before any data has been written to localStorage).
 */
export function createStarterLocations(): LunchLocation[] {
  const now = Date.now();
  return [
    {
      id: 'starter-nori-house',
      name: 'Nori House Sushi',
      category: 'sushi',
      note: '6 min walk · Fresh poke & rolls',
      votes: 4,
      createdAt: now - 1000 * 60 * 35,
    },
    {
      id: 'starter-hearth-pizza',
      name: 'Hearth & Crust Pizza',
      category: 'pizza',
      note: '4 min walk · Wood-fired slices',
      votes: 3,
      createdAt: now - 1000 * 60 * 28,
    },
    {
      id: 'starter-verde-bowls',
      name: 'Verde Grain Bowls',
      category: 'salads',
      note: '3 min walk · Seasonal salads',
      votes: 2,
      createdAt: now - 1000 * 60 * 19,
    },
    {
      id: 'starter-fuego-tacos',
      name: 'Taqueria El Fuego',
      category: 'tacos',
      note: '8 min walk · Street tacos & salsas',
      votes: 2,
      createdAt: now - 1000 * 60 * 12,
    },
  ];
}

/**
 * Validates and sanitizes an unknown parsed JSON entry into a LunchLocation.
 * Returns null if the entry is malformed.
 */
function sanitizeLocation(raw: unknown): LunchLocation | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const candidate = raw as Record<string, unknown>;
  const id = typeof candidate.id === 'string' && candidate.id.trim() ? candidate.id : null;
  const name = typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name.trim() : null;
  if (!id || !name) {
    return null;
  }
  const category =
    typeof candidate.category === 'string' && VALID_CATEGORIES.has(candidate.category as FoodCategoryId)
      ? (candidate.category as FoodCategoryId)
      : 'general';
  const note = typeof candidate.note === 'string' ? candidate.note.trim().slice(0, 80) : '';
  const votes =
    typeof candidate.votes === 'number' && Number.isFinite(candidate.votes) && candidate.votes >= 0
      ? Math.floor(candidate.votes)
      : 0;
  const createdAt =
    typeof candidate.createdAt === 'number' && Number.isFinite(candidate.createdAt)
      ? candidate.createdAt
      : Date.now();

  return {id, name: name.slice(0, 60), category, note, votes, createdAt};
}

/**
 * Loads saved locations from localStorage.
 * If no key exists yet, seeds with starter suggestions so the dashboard
 * immediately demonstrates live voting and the leading indicator.
 */
export function loadLocations(): LunchLocation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starters = createStarterLocations();
      saveLocations(starters);
      return starters;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(sanitizeLocation).filter((item): item is LunchLocation => item !== null);
  } catch {
    // Gracefully recover if storage is unavailable or corrupted.
    return [];
  }
}

/**
 * Persists the full locations list and live vote totals to localStorage.
 */
export function saveLocations(locations: LunchLocation[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
  } catch {
    // Ignore quota or privacy-mode storage failures without breaking the UI.
  }
}

/**
 * Loads the persisted poll open/closed status from localStorage.
 */
export function loadPollStatus(): PollStatus {
  try {
    const raw = window.localStorage.getItem(STATUS_KEY);
    return raw === 'closed' ? 'closed' : 'open';
  } catch {
    return 'open';
  }
}

/**
 * Persists the poll open/closed status to localStorage.
 */
export function savePollStatus(status: PollStatus): void {
  try {
    window.localStorage.setItem(STATUS_KEY, status);
  } catch {
    // Ignore storage failures without breaking the UI.
  }
}

/**
 * Loads the ID of the single restaurant this user voted for from localStorage.
 * Returns null if the user has not voted yet or if the saved ID no longer
 * matches an existing restaurant (e.g., after manual storage edits or deletions).
 */
export function loadUserVote(validLocations: LunchLocation[]): string | null {
  try {
    const savedId = window.localStorage.getItem(USER_VOTE_KEY);
    if (!savedId) return null;
    const stillExists = validLocations.some((location) => location.id === savedId);
    if (!stillExists) {
      // Remove stale vote references so the user can cast a fresh vote.
      window.localStorage.removeItem(USER_VOTE_KEY);
      return null;
    }
    return savedId;
  } catch {
    return null;
  }
}

/**
 * Saves or clears the user's single selected vote ID in localStorage.
 * Passing null removes the key so resetting the poll leaves no stale selection.
 */
export function saveUserVote(locationId: string | null): void {
  try {
    if (locationId === null) {
      window.localStorage.removeItem(USER_VOTE_KEY);
    } else {
      window.localStorage.setItem(USER_VOTE_KEY, locationId);
    }
  } catch {
    // Ignore storage failures without breaking the UI.
  }
}
