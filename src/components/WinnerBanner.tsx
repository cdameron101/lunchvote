/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Trophy, Unlock} from 'lucide-react';
import {type LunchLocation} from '../types/lunch';

interface WinnerBannerProps {
  /** Winning location(s) once the poll has closed. */
  winners: LunchLocation[];
  /** Total votes recorded across the poll. */
  totalVotes: number;
  /** Reopens the poll so users can continue adding spots or voting. */
  onReopen: () => void;
}

/**
 * Prominent winner announcement displayed at the top of the dashboard when
 * the poll is closed. Handles single winners, ties, and zero-vote closures.
 */
export function WinnerBanner({winners, totalVotes, onReopen}: WinnerBannerProps) {
  const hasWinner = winners.length > 0 && totalVotes > 0;
  const isTie = winners.length > 1;
  const winningVotes = hasWinner ? winners[0].votes : 0;
  const share = hasWinner ? Math.round((winningVotes / totalVotes) * 100) : 0;

  return (
    <section
      aria-live="polite"
      aria-label="Poll winner announcement"
      className="animate-lv-enter rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 ring-2 ring-amber-400/90 p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 min-w-0">
        <span
          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-500 text-white shrink-0 shadow-sm"
          aria-hidden="true"
        >
          <Trophy className="w-6 h-6" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-amber-800 tracking-wide">
            {!hasWinner
              ? 'Poll closed'
              : isTie
                ? 'Poll closed · Tie for winner'
                : 'Poll closed · Winner'}
          </p>
          <h2 className="mt-0.5 text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
            {!hasWinner
              ? 'No votes were cast'
              : winners.map((item) => item.name).join(' & ')}
          </h2>
          <p className="mt-0.5 text-sm text-amber-900/90 tabular-nums">
            {!hasWinner
              ? 'Reopen the poll to cast votes or start a fresh round.'
              : `${winningVotes} ${winningVotes === 1 ? 'vote' : 'votes'} · ${share}% of ${totalVotes} total ${totalVotes === 1 ? 'vote' : 'votes'}`}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onReopen}
        className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-white text-amber-900 text-sm font-semibold border border-amber-200 hover:bg-amber-100/70 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
      >
        <Unlock className="w-4 h-4" aria-hidden="true" />
        <span>Reopen Poll</span>
      </button>
    </section>
  );
}
