/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Crown, MapPin, Vote} from 'lucide-react';
import {type LunchLocation} from '../types/lunch';

interface PollSummaryProps {
  /** Total votes cast across all locations. */
  totalVotes: number;
  /** Number of restaurant locations currently in the poll. */
  locationCount: number;
  /** List of current top-voted locations (multiple items when tied). */
  leaders: LunchLocation[];
}

/**
 * Full-width KPI summary row presenting live poll totals and the leading
 * restaurant indicator with tabular numerals to avoid layout jitter.
 */
export function PollSummary({totalVotes, locationCount, leaders}: PollSummaryProps) {
  const hasLeader = leaders.length > 0 && totalVotes > 0;
  const isTie = leaders.length > 1;
  const leaderVotes = hasLeader ? leaders[0].votes : 0;
  const leaderShare = hasLeader && totalVotes > 0 ? Math.round((leaderVotes / totalVotes) * 100) : 0;

  return (
    <section
      id="overview"
      aria-label="Poll summary"
      className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5"
    >
      {/* Total Votes Counter */}
      <div className="lv-card rounded-2xl p-5 sm:p-6 flex items-start justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500">Total votes</p>
          <p
            className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums leading-none"
            style={{fontFamily: 'var(--font-mono)'}}
            aria-live="polite"
          >
            {totalVotes}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {totalVotes === 0 ? 'Waiting for the first vote' : 'Updates live as you vote'}
          </p>
        </div>
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
          <Vote className="w-5 h-5" aria-hidden="true" />
        </span>
      </div>

      {/* Suggested Locations Count */}
      <div className="lv-card rounded-2xl p-5 sm:p-6 flex items-start justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500">Locations</p>
          <p
            className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums leading-none"
            style={{fontFamily: 'var(--font-mono)'}}
            aria-live="polite"
          >
            {locationCount}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {locationCount === 1 ? '1 restaurant in the poll' : `${locationCount} restaurants in the poll`}
          </p>
        </div>
        <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-sky-50 text-sky-600 shrink-0">
          <MapPin className="w-5 h-5" aria-hidden="true" />
        </span>
      </div>

      {/* Leading Restaurant Indicator */}
      <div className="lv-card rounded-2xl p-5 sm:p-6 flex items-start justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            {isTie ? 'Tied for lead' : 'Leading restaurant'}
          </p>
          <p
            className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 truncate leading-tight"
            style={{fontFamily: 'var(--font-display)'}}
            title={hasLeader ? leaders.map((l) => l.name).join(', ') : 'No leader yet'}
            aria-live="polite"
          >
            {!hasLeader
              ? 'No leader yet'
              : isTie
                ? `${leaders[0].name} +${leaders.length - 1}`
                : leaders[0].name}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {!hasLeader ? (
              'Cast a vote to break the blank slate'
            ) : isTie ? (
              <span>
                {leaders.length}-way tie · {leaderVotes} {leaderVotes === 1 ? 'vote' : 'votes'} each
              </span>
            ) : (
              <span>
                {leaderVotes} {leaderVotes === 1 ? 'vote' : 'votes'} · {leaderShare}% of total
              </span>
            )}
          </p>
        </div>
        <span
          className={`inline-flex items-center justify-center w-11 h-11 rounded-xl shrink-0 transition-colors ${
            hasLeader ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-400'
          }`}
        >
          <Crown className="w-5 h-5" aria-hidden="true" />
        </span>
      </div>
    </section>
  );
}
