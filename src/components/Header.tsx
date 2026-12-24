/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {RotateCcw, UtensilsCrossed} from 'lucide-react';

interface HeaderProps {
  /** Opens the poll reset confirmation dialog. */
  onOpenReset: () => void;
  /** Disables the reset button when there are no locations and no votes. */
  canReset: boolean;
}

/**
 * Clean single-row top navigation bar:
 * Zone 1: LunchVote brand wordmark
 * Zone 2: Minimal anchor links for fast jumping
 * Zone 3: Primary Reset Poll action button
 */
export function Header({onOpenReset, canReset}: HeaderProps) {
  return (
    <header className="w-full border-b border-white/15 lv-glass sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-white font-bold text-lg tracking-tight whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg"
          style={{fontFamily: 'var(--font-display)'}}
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 text-white">
            <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>LunchVote</span>
        </a>

        {/* Zone 2: Clean single-line anchor links */}
        <nav aria-label="Dashboard sections" className="hidden md:flex items-center gap-7 text-sm font-medium text-indigo-100/90">
          <a
            href="#overview"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:underline"
          >
            Overview
          </a>
          <a
            href="#locations"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:underline"
          >
            Locations
          </a>
          <a
            href="#suggest"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:underline"
          >
            Add Location
          </a>
        </nav>

        {/* Zone 3: Reset Poll action */}
        <button
          type="button"
          onClick={onOpenReset}
          disabled={!canReset}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-white/15 text-white hover:bg-white/25 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset Poll</span>
        </button>
      </div>
    </header>
  );
}
