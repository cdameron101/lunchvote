/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Check, Crown, ThumbsUp, Trash2, Undo2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {getCategoryMeta, type LunchLocation} from '../types/lunch';

interface LocationCardProps {
  /** Location record to render. */
  location: LunchLocation;
  /** 1-based visual rank inside the current list ordering. */
  rank: number;
  /** Total votes across all locations, used to compute percentage share. */
  totalVotes: number;
  /** Whether this location currently holds (or shares) the highest vote count. */
  isLeading: boolean;
  /** Whether the lead is shared by two or more locations. */
  isTie: boolean;
  /** True if this specific restaurant is the user's single active vote. */
  isUserVote: boolean;
  /** True if the user has already voted for a different restaurant. */
  hasOtherVote: boolean;
  /** True when the poll has been closed to display final results. */
  isPollClosed: boolean;
  /** Handler to cast or switch the user's single vote to this location. */
  onVote: (id: string) => void;
  /** Handler to withdraw the user's current vote from this location. */
  onRemoveVote: (id: string) => void;
  /** Handler to remove this location from the poll. */
  onDelete: (id: string) => void;
}

/**
 * Displays a single restaurant suggestion with its food icon, leading/winner
 * indicator, a clear "Your Vote" highlight when selected, live tabular vote
 * count, percentage-based progress bar, and single-vote controls.
 */
export function LocationCard({
  location,
  rank,
  totalVotes,
  isLeading,
  isTie,
  isUserVote,
  hasOtherVote,
  isPollClosed,
  onVote,
  onRemoveVote,
  onDelete,
}: LocationCardProps) {
  const {Icon, label, surfaceClass, iconClass} = getCategoryMeta(location.category);
  const rawPercent = totalVotes > 0 ? (location.votes / totalVotes) * 100 : 0;
  const percentage = totalVotes > 0 ? Math.round(rawPercent) : 0;
  const barRatio = Math.min(1, Math.max(0, rawPercent / 100));

  // Trigger a short compositor-only pop animation whenever the vote count changes.
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    if (location.votes === 0) return;
    setPopping(true);
    const timer = window.setTimeout(() => setPopping(false), 260);
    return () => window.clearTimeout(timer);
  }, [location.votes]);

  // Visual ring priority: selected "Your Vote" highlight stays unmistakable even when another spot leads.
  const cardSurfaceClass = isUserVote
    ? 'bg-emerald-50/40 ring-2 ring-emerald-500 shadow-[0_18px_38px_-16px_rgba(16,185,129,0.30)]'
    : isLeading
      ? 'bg-white ring-2 ring-amber-400/90 shadow-[0_18px_38px_-16px_rgba(245,158,11,0.34)]'
      : 'lv-card hover:shadow-[0_24px_48px_-20px_rgba(15,23,42,0.34)]';

  return (
    <article
      aria-current={isUserVote ? 'true' : undefined}
      className={`animate-lv-enter relative rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 ${cardSurfaceClass}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Food icon and restaurant details */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="relative shrink-0">
            <span
              className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl ${surfaceClass} ${iconClass}`}
              aria-hidden="true"
            >
              <Icon className="w-6 h-6" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            {/* Quiet inline indicators for leader/winner and the user's selected vote */}
            {(isLeading || isUserVote) && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold mb-0.5">
                {isLeading && (
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isPollClosed
                        ? isTie
                          ? 'Tied winner'
                          : 'Winning restaurant'
                        : isTie
                          ? 'Tied for lead'
                          : 'Leading choice'}
                    </span>
                  </span>
                )}
                {isLeading && isUserVote && (
                  <span aria-hidden="true" className="text-slate-300">·</span>
                )}
                {isUserVote && (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Your Vote</span>
                  </span>
                )}
              </div>
            )}

            <div className="flex items-baseline gap-2 min-w-0">
              <span
                className="text-xs font-semibold text-slate-400 tabular-nums shrink-0"
                style={{fontFamily: 'var(--font-mono)'}}
              >
                {String(rank).padStart(2, '0')}.
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {location.name}
              </h3>
            </div>

            {/* Clean unboxed metadata separated by typographic dots */}
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              <span>{label}</span>
              {location.note && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[260px]">{location.note}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Live vote counter & single-vote controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <div className="flex items-center gap-1.5 sm:mr-1">
            <span
              className={`text-2xl font-bold text-slate-900 tabular-nums min-w-[2rem] text-left sm:text-right inline-block ${
                popping ? 'animate-lv-pop' : ''
              }`}
              style={{fontFamily: 'var(--font-mono)'}}
              aria-label={`${location.votes} ${location.votes === 1 ? 'vote' : 'votes'} for ${location.name}`}
            >
              {location.votes}
            </span>
            <span className="text-xs font-medium text-slate-400">
              {location.votes === 1 ? 'vote' : 'votes'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Only show the undo button on the restaurant carrying the user's own vote */}
            {isUserVote && !isPollClosed && (
              <button
                type="button"
                onClick={() => onRemoveVote(location.id)}
                aria-label={`Remove your vote from ${location.name}`}
                title="Remove your vote"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Undo2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {/* Primary Vote button: prevents repeated votes on the already-selected card */}
            <button
              type="button"
              onClick={() => onVote(location.id)}
              disabled={isPollClosed || isUserVote}
              aria-pressed={isUserVote}
              aria-label={
                isUserVote
                  ? `You already voted for ${location.name}`
                  : hasOtherVote
                    ? `Switch your vote to ${location.name}`
                    : `Vote for ${location.name}`
              }
              className={`inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl text-sm font-semibold active:scale-[0.96] disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                isUserVote
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 opacity-100'
                  : isPollClosed
                    ? 'bg-slate-200 text-slate-500 opacity-70'
                    : isLeading
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25 hover:from-amber-600 hover:to-orange-600 cursor-pointer focus-visible:ring-amber-500'
                      : 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 cursor-pointer focus-visible:ring-indigo-500'
              }`}
            >
              {isUserVote ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Your Vote</span>
                </>
              ) : (
                <>
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                  <span>{hasOtherVote ? 'Switch Vote' : 'Vote'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onDelete(location.id)}
              disabled={isPollClosed}
              aria-label={`Delete ${location.name} from poll`}
              title="Remove location"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Percentage-based Voting Progress Bar */}
      <div className="mt-4 flex items-center gap-3">
        <div
          className={`h-2.5 flex-1 rounded-full overflow-hidden ${
            isUserVote ? 'bg-emerald-100/80' : 'bg-slate-100'
          }`}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${location.name} vote share: ${percentage}%`}
        >
          <div
            className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-out ${
              isUserVote
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                : isLeading
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                  : 'bg-gradient-to-r from-violet-500 to-blue-500'
            }`}
            style={{transform: `scaleX(${barRatio})`}}
          />
        </div>
        <span
          className={`text-xs font-bold tabular-nums min-w-[2.75rem] text-right ${
            isUserVote ? 'text-emerald-700' : isLeading ? 'text-amber-700' : 'text-slate-600'
          }`}
          style={{fontFamily: 'var(--font-mono)'}}
        >
          {percentage}%
        </span>
      </div>
    </article>
  );
}
