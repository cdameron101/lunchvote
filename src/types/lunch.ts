/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {LucideIcon} from 'lucide-react';
import {
  Beef,
  Coffee,
  Cookie,
  Fish,
  Flame,
  Pizza,
  Salad,
  Sandwich,
  Soup,
  UtensilsCrossed,
} from 'lucide-react';

/** Supported cuisine / food icon categories for lunch suggestions. */
export type FoodCategoryId =
  | 'general'
  | 'pizza'
  | 'burgers'
  | 'tacos'
  | 'sushi'
  | 'ramen'
  | 'salads'
  | 'sandwiches'
  | 'cafe'
  | 'bakery';

/** Sort ordering modes for the suggested locations list. */
export type SortMode = 'votes' | 'newest' | 'name';

/** Lifecycle status of the lunch poll. */
export type PollStatus = 'open' | 'closed';

/** Represents a single restaurant or lunch spot inside the poll. */
export interface LunchLocation {
  /** Unique identifier generated when the location is added. */
  id: string;
  /** Display name of the restaurant or spot. */
  name: string;
  /** Selected cuisine/food icon category. */
  category: FoodCategoryId;
  /** Optional short note (e.g., walking time, neighborhood, price range). */
  note: string;
  /** Current live vote count for this location. */
  votes: number;
  /** Unix timestamp (ms) when the location was suggested. */
  createdAt: number;
}

/** Visual metadata describing a food category option and its icon styles. */
export interface FoodCategoryMeta {
  id: FoodCategoryId;
  label: string;
  Icon: LucideIcon;
  /** Soft background tint for the category icon frame. */
  surfaceClass: string;
  /** Matching high-contrast icon foreground color. */
  iconClass: string;
}

/**
 * Registry of cuisine categories paired with crisp Lucide food icons
 * and restrained, accessible surface colors.
 */
export const FOOD_CATEGORIES: FoodCategoryMeta[] = [
  {
    id: 'general',
    label: 'Restaurant',
    Icon: UtensilsCrossed,
    surfaceClass: 'bg-indigo-50',
    iconClass: 'text-indigo-600',
  },
  {
    id: 'pizza',
    label: 'Pizza',
    Icon: Pizza,
    surfaceClass: 'bg-rose-50',
    iconClass: 'text-rose-600',
  },
  {
    id: 'burgers',
    label: 'Grill & Burgers',
    Icon: Beef,
    surfaceClass: 'bg-amber-50',
    iconClass: 'text-amber-700',
  },
  {
    id: 'tacos',
    label: 'Tacos & Spicy',
    Icon: Flame,
    surfaceClass: 'bg-orange-50',
    iconClass: 'text-orange-600',
  },
  {
    id: 'sushi',
    label: 'Sushi & Seafood',
    Icon: Fish,
    surfaceClass: 'bg-sky-50',
    iconClass: 'text-sky-600',
  },
  {
    id: 'ramen',
    label: 'Ramen & Soup',
    Icon: Soup,
    surfaceClass: 'bg-violet-50',
    iconClass: 'text-violet-600',
  },
  {
    id: 'salads',
    label: 'Salads & Bowls',
    Icon: Salad,
    surfaceClass: 'bg-emerald-50',
    iconClass: 'text-emerald-700',
  },
  {
    id: 'sandwiches',
    label: 'Deli & Subs',
    Icon: Sandwich,
    surfaceClass: 'bg-yellow-50',
    iconClass: 'text-yellow-700',
  },
  {
    id: 'cafe',
    label: 'Coffee & Cafe',
    Icon: Coffee,
    surfaceClass: 'bg-stone-100',
    iconClass: 'text-stone-700',
  },
  {
    id: 'bakery',
    label: 'Bakery & Treats',
    Icon: Cookie,
    surfaceClass: 'bg-fuchsia-50',
    iconClass: 'text-fuchsia-700',
  },
];

/** Quick lookup helper returning metadata for any category id. */
export function getCategoryMeta(id: FoodCategoryId): FoodCategoryMeta {
  return FOOD_CATEGORIES.find((cat) => cat.id === id) ?? FOOD_CATEGORIES[0];
}
