/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {RotateCcw, Trash2, X} from 'lucide-react';
import {useEffect} from 'react';

interface ResetModalProps {
  /** Controls modal visibility. */
  isOpen: boolean;
  /** Number of locations currently saved in the poll. */
  locationCount: number;
  /** Total votes currently cast. */
  totalVotes: number;
  /** Closes the modal without modifying the poll. */
  onClose: () => void;
  /** Sets all location vote counts back to zero while keeping the list intact. */
  onResetVotes: () => void;
  /** Removes every location and vote from the poll and local storage. */
  onClearAll: () => void;
}

/**
 * Accessible confirmation dialog giving users a clear choice between
 * resetting vote counts only or clearing all suggested restaurants.
 */
export function ResetModal({
  isOpen,
  locationCount,
  totalVotes,
  onClose,
  onResetVotes,
  onClearAll,
}: ResetModalProps) {
  // Close on Escape key for keyboard accessibility.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      aria-describedby="reset-modal-description"
      onClick={onClose}
    >
      <div
        className="animate-lv-enter w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="reset-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Reset this poll?
            </h2>
            <p
              id="reset-modal-description"
              className="mt-1 text-sm text-slate-500"
            >
              Choose whether to clear only the{' '}
              <span className="font-semibold text-slate-700 tabular-nums">{totalVotes}</span>{' '}
              {totalVotes === 1 ? 'vote' : 'votes'} or remove all{' '}
              <span className="font-semibold text-slate-700 tabular-nums">{locationCount}</span>{' '}
              {locationCount === 1 ? 'location' : 'locations'}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResetVotes}
            disabled={totalVotes === 0}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Votes Only (Keep Locations)</span>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            disabled={locationCount === 0}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear All Locations &amp; Votes</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-10 mt-1 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
