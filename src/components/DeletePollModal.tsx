/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {AlertTriangle, Trash2, X} from 'lucide-react';
import {useEffect} from 'react';

interface DeletePollModalProps {
  /** Controls dialog visibility. */
  isOpen: boolean;
  /** Number of restaurants that will be permanently removed. */
  locationCount: number;
  /** Total votes that will be permanently removed. */
  totalVotes: number;
  /** Closes the dialog without deleting anything. */
  onClose: () => void;
  /** Confirms permanent deletion of the poll and all localStorage data. */
  onConfirmDelete: () => void;
}

/**
 * Confirmation dialog shown before permanently deleting the active poll.
 * Ensures users intentionally remove all restaurant suggestions, vote counts,
 * and saved vote selections from browser localStorage.
 */
export function DeletePollModal({
  isOpen,
  locationCount,
  totalVotes,
  onClose,
  onConfirmDelete,
}: DeletePollModalProps) {
  // Allow dismissing the dialog with the Escape key for accessibility.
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-poll-title"
      aria-describedby="delete-poll-description"
      onClick={onClose}
    >
      <div
        className="animate-lv-enter w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 text-rose-600 shrink-0"
              aria-hidden="true"
            >
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="delete-poll-title"
                className="text-lg font-bold text-slate-900"
              >
                Delete this poll?
              </h2>
              <p
                id="delete-poll-description"
                className="mt-1 text-sm text-slate-500 leading-relaxed"
              >
                This permanently removes{' '}
                <span className="font-semibold text-slate-700 tabular-nums">{locationCount}</span>{' '}
                {locationCount === 1 ? 'restaurant' : 'restaurants'},{' '}
                <span className="font-semibold text-slate-700 tabular-nums">{totalVotes}</span>{' '}
                {totalVotes === 1 ? 'vote' : 'votes'}, and your saved selection from this browser.
                This cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirmDelete}
            className="h-10 px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 text-white text-sm font-semibold shadow-sm hover:bg-rose-700 active:scale-[0.98] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-1"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Delete Poll</span>
          </button>
        </div>
      </div>
    </div>
  );
}
