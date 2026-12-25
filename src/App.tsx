/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {ArrowUpDown, Lock, Search, Sparkles, Trash2, Unlock, UtensilsCrossed, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {AddLocationForm} from './components/AddLocationForm';
import {DeletePollModal} from './components/DeletePollModal';
import {Header} from './components/Header';
import {LocationCard} from './components/LocationCard';
import {PollSummary} from './components/PollSummary';
import {ResetModal} from './components/ResetModal';
import {WinnerBanner} from './components/WinnerBanner';
import {
  getCategoryMeta,
  type FoodCategoryId,
  type LunchLocation,
  type PollStatus,
  type SortMode,
} from './types/lunch';
import {
  createStarterLocations,
  deletePollData,
  isPollDeleted,
  loadLocations,
  loadPollStatus,
  loadUserVote,
  saveLocations,
  savePollStatus,
  saveUserVote,
} from './utils/storage';

interface ToastState {
  message: string;
  undoAction?: () => void;
}

/**
 * LunchVote — Local Lunch Polling Dashboard
 *
 * Single-vote-per-user logic overview:
 * - `userVoteId` holds the ID of the one restaurant this browser/user has voted
 *   for in the current poll, or `null` if they have not cast a vote yet.
 * - Clicking Vote on a restaurant when `userVoteId === null` adds +1 vote and
 *   saves that restaurant's ID to `userVoteId` (persisted in localStorage).
 * - Clicking Vote on the restaurant where `userVoteId === id` is ignored so
 *   repeated clicks can never inflate its vote count.
 * - Clicking Switch Vote on a different restaurant atomically subtracts 1 vote
 *   from the previous selection (`userVoteId`), adds 1 vote to the new
 *   selection (`id`), and updates `userVoteId` in state and localStorage.
 * - Removing a vote or resetting the poll clears `userVoteId` back to `null`.
 */
export default function App() {
  // Hydrate initial restaurants once so loadUserVote validates against the exact same list.
  const initialLocationsRef = useRef<LunchLocation[] | null>(null);
  if (initialLocationsRef.current === null) {
    initialLocationsRef.current = loadLocations();
  }
  const [locations, setLocations] = useState<LunchLocation[]>(initialLocationsRef.current);
  const [pollStatus, setPollStatus] = useState<PollStatus>(() => loadPollStatus());
  const [userVoteId, setUserVoteId] = useState<string | null>(() =>
    loadUserVote(initialLocationsRef.current ?? []),
  );
  const [sortMode, setSortMode] = useState<SortMode>('votes');
  const [searchQuery, setSearchQuery] = useState('');
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  /**
   * Tracks whether the poll was just deleted so the persistence effects below
   * do not immediately recreate empty localStorage keys right after deletion.
   */
  const skipPersistRef = useRef<boolean>(isPollDeleted());

  const isPollClosed = pollStatus === 'closed';

  // Persist locations and vote counts whenever they change (unless the poll was deleted).
  useEffect(() => {
    if (skipPersistRef.current && locations.length === 0) return;
    skipPersistRef.current = false;
    saveLocations(locations);
  }, [locations]);

  // Persist poll open/closed status whenever it changes (unless the poll was deleted).
  useEffect(() => {
    if (skipPersistRef.current && locations.length === 0) return;
    savePollStatus(pollStatus);
  }, [pollStatus, locations.length]);

  // Persist the user's single selected vote ID (or clear it when null).
  useEffect(() => {
    saveUserVote(userVoteId);
  }, [userVoteId]);

  // Clean up any active toast timer on unmount.
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  /** Displays a brief, non-blocking toast notification with optional Undo action. */
  const showToast = (message: string, undoAction?: () => void) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({message, undoAction});
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, undoAction ? 5000 : 2800);
  };

  // Compute live aggregate totals and leading restaurant(s).
  const totalVotes = useMemo(
    () => locations.reduce((sum, item) => sum + item.votes, 0),
    [locations],
  );

  const highestVotes = useMemo(
    () => locations.reduce((max, item) => Math.max(max, item.votes), 0),
    [locations],
  );

  const leaders = useMemo(() => {
    if (highestVotes === 0) return [];
    return locations.filter((item) => item.votes === highestVotes);
  }, [locations, highestVotes]);

  const leaderIds = useMemo(() => new Set(leaders.map((item) => item.id)), [leaders]);
  const isTie = leaders.length > 1;

  // Lowercased names set used by AddLocationForm to block duplicates.
  const existingNames = useMemo(
    () => new Set(locations.map((item) => item.name.trim().toLowerCase())),
    [locations],
  );

  // Filter and sort displayed restaurant cards.
  const visibleLocations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? locations.filter((loc) => {
          const categoryLabel = getCategoryMeta(loc.category).label.toLowerCase();
          return (
            loc.name.toLowerCase().includes(query) ||
            loc.note.toLowerCase().includes(query) ||
            categoryLabel.includes(query)
          );
        })
      : locations;

    return [...filtered].sort((a, b) => {
      if (sortMode === 'votes') {
        if (b.votes !== a.votes) return b.votes - a.votes;
        return b.createdAt - a.createdAt;
      }
      if (sortMode === 'newest') {
        return b.createdAt - a.createdAt;
      }
      return a.name.localeCompare(b.name);
    });
  }, [locations, searchQuery, sortMode]);

  /** Adds a new restaurant suggestion with 0 starting votes. */
  const handleAddLocation = (name: string, category: FoodCategoryId, note: string) => {
    if (isPollClosed) return;
    const newLocation: LunchLocation = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `loc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      category,
      note,
      votes: 0,
      createdAt: Date.now(),
    };
    setLocations((prev) => [newLocation, ...prev]);
    setSearchQuery('');
    showToast(`Added "${name}" to the poll.`);
  };

  /**
   * Casts the user's single allowed vote or moves it to another restaurant.
   *
   * Guardrails enforced:
   * 1. Closed polls reject all voting changes.
   * 2. Clicking the already-selected restaurant is a strict no-op, preventing
   *    repeated clicks from inflating its vote count.
   * 3. Switching restaurants decrements the previous choice (floored at 0) and
   *    increments the new choice inside one immutable state update so totals
   *    always stay consistent.
   */
  const handleVote = (targetId: string) => {
    if (isPollClosed) return;

    // Guard: prevent duplicate votes on the currently selected restaurant.
    if (userVoteId === targetId) return;

    const previousVoteId = userVoteId;
    const targetLocation = locations.find((loc) => loc.id === targetId);
    if (!targetLocation) return;

    // Atomically move the vote from previousVoteId (if any) to targetId.
    setLocations((prev) =>
      prev.map((loc) => {
        if (loc.id === previousVoteId) {
          return {...loc, votes: Math.max(0, loc.votes - 1)};
        }
        if (loc.id === targetId) {
          return {...loc, votes: loc.votes + 1};
        }
        return loc;
      }),
    );

    // Record the new single vote selection (auto-persisted via useEffect).
    setUserVoteId(targetId);

    if (previousVoteId) {
      showToast(`Moved your vote to "${targetLocation.name}".`);
    } else {
      showToast(`Voted for "${targetLocation.name}".`);
    }
  };

  /**
   * Withdraws the user's active vote from the selected restaurant so they can
   * unselect their choice without casting another vote right away.
   */
  const handleRemoveVote = (targetId: string) => {
    if (isPollClosed) return;

    // Guard: only allow removing the vote currently owned by this user.
    if (userVoteId !== targetId) return;

    const targetLocation = locations.find((loc) => loc.id === targetId);
    setLocations((prev) =>
      prev.map((loc) =>
        loc.id === targetId ? {...loc, votes: Math.max(0, loc.votes - 1)} : loc,
      ),
    );
    setUserVoteId(null);

    if (targetLocation) {
      showToast(`Removed your vote from "${targetLocation.name}".`);
    }
  };

  /**
   * Deletes a restaurant from the poll. If the user had voted for the deleted
   * spot, their saved selection is cleared so they are free to vote again.
   * Offers an Undo action that restores both the restaurant and their vote.
   */
  const handleDelete = (id: string) => {
    if (isPollClosed) return;
    const target = locations.find((loc) => loc.id === id);
    if (!target) return;

    const wasUsersVote = userVoteId === id;

    setLocations((prev) => prev.filter((loc) => loc.id !== id));
    if (wasUsersVote) {
      setUserVoteId(null);
    }

    showToast(`Removed "${target.name}".`, () => {
      setLocations((prev) => {
        if (prev.some((item) => item.id === target.id)) return prev;
        return [...prev, target];
      });
      // Only restore the user's vote if they haven't picked a different spot in the meantime.
      if (wasUsersVote) {
        setUserVoteId((current) => (current === null ? target.id : current));
      }
      setToast(null);
    });
  };

  /** Toggles the poll between open and closed, announcing the winner on close. */
  const handleTogglePollStatus = () => {
    if (locations.length === 0 && !isPollClosed) return;
    const nextStatus: PollStatus = isPollClosed ? 'open' : 'closed';
    setPollStatus(nextStatus);
    showToast(
      nextStatus === 'closed'
        ? leaders.length > 0
          ? `Poll closed. Winner: ${leaders.map((l) => l.name).join(' & ')}.`
          : 'Poll closed with no votes cast.'
        : 'Poll reopened for voting.',
    );
  };

  /**
   * Resets all votes to zero, clears the user's selected vote from state and
   * localStorage, and reopens the poll while keeping every restaurant.
   */
  const handleResetVotes = () => {
    setLocations((prev) => prev.map((loc) => ({...loc, votes: 0})));
    setUserVoteId(null);
    saveUserVote(null);
    setPollStatus('open');
    setIsResetModalOpen(false);
    showToast('All votes reset. You can vote again.');
  };

  /**
   * Clears every location, all votes, and the user's saved selection, then
   * reopens the poll.
   */
  const handleClearAll = () => {
    setLocations([]);
    setUserVoteId(null);
    saveUserVote(null);
    setPollStatus('open');
    setSearchQuery('');
    setIsResetModalOpen(false);
    showToast('Poll cleared. Add a new restaurant to start fresh.');
  };

  /**
   * Permanently deletes the active poll:
   * 1. Sets `skipPersistRef` so React's persistence effects do not re-create
   *    empty location or status keys after they are cleared.
   * 2. Calls `deletePollData()` to remove all restaurant suggestions, vote
   *    counts, the saved single-vote selection, and poll status from localStorage
   *    while recording the deleted flag so refreshes stay empty.
   * 3. Resets in-memory state to zero restaurants, zero votes, no selection,
   *    and an open status so adding a restaurant immediately starts a new poll.
   */
  const handleDeletePoll = () => {
    skipPersistRef.current = true;
    deletePollData();
    setLocations([]);
    setUserVoteId(null);
    setPollStatus('open');
    setSearchQuery('');
    setIsDeleteModalOpen(false);
    setIsResetModalOpen(false);
    showToast('Poll deleted. Add a restaurant to start a new poll.');
  };

  /** Loads sample starter spots when the poll is empty. */
  const handleLoadSamples = () => {
    skipPersistRef.current = false;
    setLocations(createStarterLocations());
    setUserVoteId(null);
    setPollStatus('open');
    showToast('Loaded sample lunch spots.');
  };

  // A poll is considered active/existing whenever at least one restaurant or vote exists.
  const hasPoll = locations.length > 0 || totalVotes > 0;

  const selectedLocationName = useMemo(
    () => locations.find((loc) => loc.id === userVoteId)?.name ?? null,
    [locations, userVoteId],
  );

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Header
        onOpenReset={() => setIsResetModalOpen(true)}
        canReset={locations.length > 0 || totalVotes > 0}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Hero Intro with Close / Reopen Poll Control */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Where should we eat today?
            </h1>
            <p className="mt-2.5 text-base text-indigo-100/90 leading-relaxed">
              Suggest favorite lunch spots, cast your one vote, or switch your pick anytime before the poll closes. Everything saves automatically in your browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handleTogglePollStatus}
            disabled={locations.length === 0 && !isPollClosed}
            className={`inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-sm font-semibold active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isPollClosed
                ? 'bg-white text-indigo-900 shadow-lg hover:bg-indigo-50'
                : 'bg-amber-400 text-amber-950 shadow-lg shadow-amber-950/20 hover:bg-amber-300'
            }`}
          >
            {isPollClosed ? (
              <>
                <Unlock className="w-4 h-4" aria-hidden="true" />
                <span>Reopen Poll</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Close Poll</span>
              </>
            )}
          </button>
        </div>

        {/* Winner Announcement Banner when the poll is closed */}
        {isPollClosed && (
          <WinnerBanner
            winners={leaders}
            totalVotes={totalVotes}
            onReopen={() => handleTogglePollStatus()}
          />
        )}

        {/* Live Poll Summary Strip */}
        <PollSummary
          totalVotes={totalVotes}
          locationCount={locations.length}
          leaders={leaders}
        />

        {/* Primary Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* Left Column: Ranked Locations List */}
          <section
            id="locations"
            aria-labelledby="locations-heading"
            className="lg:col-span-8 space-y-4 order-2 lg:order-1"
          >
            {/* List Toolbar: Heading, Your Vote hint, Sort & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2
                  id="locations-heading"
                  className="text-xl font-bold text-white tracking-tight"
                >
                  Suggested locations
                </h2>
                <p className="text-xs text-indigo-100/85 mt-0.5 tabular-nums">
                  {visibleLocations.length === locations.length
                    ? `Showing ${locations.length} ${locations.length === 1 ? 'option' : 'options'}`
                    : `Showing ${visibleLocations.length} of ${locations.length} options`}
                  {selectedLocationName && (
                    <>
                      {' · '}
                      <span className="font-medium text-emerald-200">
                        Your vote: {selectedLocationName}
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {locations.length > 0 && (
                  <div className="relative flex-1 sm:flex-initial">
                    <Search
                      className="w-4 h-4 text-indigo-200 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter spots..."
                      aria-label="Filter suggested locations"
                      className="w-full sm:w-44 h-9 pl-9 pr-3 rounded-xl bg-white/12 text-sm text-white placeholder:text-indigo-200/80 border border-white/15 focus:bg-white/20 focus:border-white/40 focus:outline-none transition-colors"
                    />
                  </div>
                )}

                <div
                  role="group"
                  aria-label="Sort locations"
                  className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-white/12 border border-white/15"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-indigo-200 mx-1.5 hidden sm:block" aria-hidden="true" />
                  {(
                    [
                      {id: 'votes', label: 'Votes'},
                      {id: 'newest', label: 'Newest'},
                      {id: 'name', label: 'A–Z'},
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSortMode(option.id)}
                      aria-pressed={sortMode === option.id}
                      className={`h-7 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        sortMode === option.id
                          ? 'bg-white text-indigo-900 shadow-sm'
                          : 'text-indigo-100 hover:text-white'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Locations List or Empty States */}
            {locations.length === 0 ? (
              <div className="lv-card rounded-2xl p-10 text-center">
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 mb-4">
                  <UtensilsCrossed className="w-7 h-7" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-slate-900">No lunch spots yet</h3>
                <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
                  Add your first restaurant using the form, or load a few sample spots to try out the voting dashboard.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleLoadSamples}
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Load Sample Spots</span>
                  </button>
                </div>
              </div>
            ) : visibleLocations.length === 0 ? (
              <div className="lv-card rounded-2xl p-8 text-center">
                <h3 className="text-base font-bold text-slate-900">No matching locations</h3>
                <p className="mt-1 text-sm text-slate-500">
                  No restaurants matched &ldquo;{searchQuery.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 inline-flex items-center h-9 px-4 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Clear Filter
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {visibleLocations.map((location, index) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    rank={index + 1}
                    totalVotes={totalVotes}
                    isLeading={leaderIds.has(location.id)}
                    isTie={isTie}
                    isUserVote={userVoteId === location.id}
                    hasOtherVote={userVoteId !== null && userVoteId !== location.id}
                    isPollClosed={isPollClosed}
                    onVote={handleVote}
                    onRemoveVote={handleRemoveVote}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Column: Sticky Add Location Form */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 order-1 lg:order-2 space-y-5">
            {isPollClosed ? (
              <div className="lv-card rounded-2xl p-6 text-center">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mb-3">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-bold text-slate-900">Poll is closed</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Voting and new suggestions are paused so everyone can see the final results.
                </p>
                <button
                  type="button"
                  onClick={handleTogglePollStatus}
                  className="mt-4 w-full h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  <span>Reopen Poll</span>
                </button>
              </div>
            ) : (
              <AddLocationForm existingNames={existingNames} onAdd={handleAddLocation} />
            )}
          </aside>
        </div>

        {/* Delete Poll Action — displayed at the bottom of the dashboard only when a poll exists */}
        {hasPoll && (
          <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-indigo-100/80">
              Need a completely clean slate? Deleting this poll removes all restaurants, votes, and your saved selection.
            </p>
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-rose-600 text-white text-sm font-semibold shadow-md shadow-rose-950/25 hover:bg-rose-700 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-900"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Delete Poll</span>
            </button>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-4 border-t border-white/10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-indigo-100/75">
          <p>LunchVote · One vote per poll</p>
          <p>Saved locally in your browser</p>
        </div>
      </footer>

      {/* Reset Poll Confirmation Modal */}
      <ResetModal
        isOpen={isResetModalOpen}
        locationCount={locations.length}
        totalVotes={totalVotes}
        onClose={() => setIsResetModalOpen(false)}
        onResetVotes={handleResetVotes}
        onClearAll={handleClearAll}
      />

      {/* Delete Poll Confirmation Modal */}
      <DeletePollModal
        isOpen={isDeleteModalOpen}
        locationCount={locations.length}
        totalVotes={totalVotes}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirmDelete={handleDeletePoll}
      />

      {/* Non-blocking Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 animate-lv-toast w-[calc(100%-2rem)] max-w-md"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 text-white shadow-xl border border-white/10">
            <p className="text-sm font-medium truncate">{toast.message}</p>
            <div className="flex items-center gap-2 shrink-0">
              {toast.undoAction && (
                <button
                  type="button"
                  onClick={toast.undoAction}
                  className="text-xs font-semibold text-amber-300 hover:text-amber-200 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
