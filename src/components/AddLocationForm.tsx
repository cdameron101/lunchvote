/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Plus} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {FOOD_CATEGORIES, type FoodCategoryId} from '../types/lunch';

interface AddLocationFormProps {
  /** Existing location names (lowercased) used to warn about duplicates. */
  existingNames: Set<string>;
  /** Callback invoked with validated restaurant details. */
  onAdd: (name: string, category: FoodCategoryId, note: string) => void;
}

/**
 * Side-panel form allowing users to suggest new restaurants or lunch locations,
 * attach an optional short note, and pick a matching food icon.
 */
export function AddLocationForm({existingNames, onAdd}: AddLocationFormProps) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<FoodCategoryId>('general');
  const [error, setError] = useState('');

  /** Validates form fields before adding the new lunch location. */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a restaurant or lunch location name.');
      return;
    }
    if (trimmedName.length < 2) {
      setError('Location name must be at least 2 characters.');
      return;
    }
    if (existingNames.has(trimmedName.toLowerCase())) {
      setError(`"${trimmedName}" is already in the poll.`);
      return;
    }

    onAdd(trimmedName, category, note.trim());
    setName('');
    setNote('');
    setCategory('general');
    setError('');
  };

  return (
    <section
      id="suggest"
      aria-labelledby="suggest-heading"
      className="lv-card rounded-2xl p-6"
    >
      <div className="mb-5">
        <h2
          id="suggest-heading"
          className="text-lg font-bold text-slate-900 tracking-tight"
        >
          Add a lunch spot
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Suggest a restaurant and it appears right in the live poll.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Restaurant Name */}
        <div>
          <label
            htmlFor="location-name"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Restaurant name
          </label>
          <input
            id="location-name"
            type="text"
            value={name}
            maxLength={60}
            placeholder="e.g. Ramen District"
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'location-name-error' : undefined}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {error && (
            <p
              id="location-name-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {error}
            </p>
          )}
        </div>

        {/* Optional Note */}
        <div>
          <label
            htmlFor="location-note"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Short note <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="location-note"
            type="text"
            value={note}
            maxLength={80}
            placeholder="e.g. 5 min walk · Great lunch combo"
            onChange={(e) => setNote(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Cuisine / Food Icon Selector */}
        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">
            Food icon
          </span>
          <div
            role="group"
            aria-label="Choose a food category icon"
            className="grid grid-cols-5 gap-2"
          >
            {FOOD_CATEGORIES.map((item) => {
              const Icon = item.Icon;
              const isSelected = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  aria-pressed={isSelected}
                  title={item.label}
                  aria-label={item.label}
                  className={`h-11 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-sm scale-[1.04]'
                      : `${item.surfaceClass} ${item.iconClass} hover:scale-[1.05]`
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Selected:{' '}
            <span className="font-medium text-slate-700">
              {FOOD_CATEGORIES.find((c) => c.id === category)?.label}
            </span>
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full h-11 mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold shadow-md shadow-indigo-600/25 hover:from-violet-700 hover:to-blue-700 active:scale-[0.98] transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add to Poll</span>
        </button>
      </form>
    </section>
  );
}
