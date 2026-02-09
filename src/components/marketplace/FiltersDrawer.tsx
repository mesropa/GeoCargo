'use client';

import type { FeedFilters } from './types';
import { TRAILER_TYPES } from './types';

type FiltersDrawerProps = {
  open: boolean;
  filters: FeedFilters;
  onClose: () => void;
  onChange: (next: FeedFilters) => void;
  isDriversTab: boolean;
};

function FilterFields({
  filters,
  onChange,
  isDriversTab,
}: {
  filters: FeedFilters;
  onChange: (next: FeedFilters) => void;
  isDriversTab: boolean;
}) {
  return (
    <div className="grid gap-3">
      <input
        value={filters.from}
        onChange={(event) => onChange({ ...filters, from: event.target.value })}
        placeholder={isDriversTab ? 'Base city' : 'From city'}
        className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />
      {!isDriversTab ? (
        <input
          value={filters.to}
          onChange={(event) => onChange({ ...filters, to: event.target.value })}
          placeholder="To city"
          className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
      ) : null}
      <input
        type="date"
        value={filters.date}
        onChange={(event) => onChange({ ...filters, date: event.target.value })}
        className="gc-date h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />
      <select
        value={filters.trailerType}
        onChange={(event) => onChange({ ...filters, trailerType: event.target.value })}
        className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      >
        <option value="">Any trailer</option>
        {TRAILER_TYPES.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
      <input
        value={filters.weightOrCapacity}
        onChange={(event) => onChange({ ...filters, weightOrCapacity: event.target.value })}
        placeholder={isDriversTab ? 'Min capacity tons' : 'Min weight'}
        className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      />
      <select
        value={filters.sort}
        onChange={(event) =>
          onChange({ ...filters, sort: event.target.value as FeedFilters['sort'] })
        }
        className="h-12 w-full rounded-2xl border border-gray-300 bg-white px-4 text-lg text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
      >
        <option value="boosted_newest">Boosted first</option>
        <option value="newest">Newest</option>
        <option value="soonest">Soonest date</option>
      </select>
    </div>
  );
}

export default function FiltersDrawer({
  open,
  filters,
  onClose,
  onChange,
  isDriversTab,
}: FiltersDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/40 p-3 sm:hidden">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Close filters" />
      <div className="relative z-10 w-full rounded-3xl bg-white p-4 dark:bg-gray-950">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Filters</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-300 px-4 py-2 text-base font-medium text-gray-800 dark:border-gray-700 dark:text-gray-200"
          >
            Close
          </button>
        </div>
        <FilterFields filters={filters} onChange={onChange} isDriversTab={isDriversTab} />
      </div>
    </div>
  );
}

export function InlineFilters({
  filters,
  onChange,
  isDriversTab,
}: {
  filters: FeedFilters;
  onChange: (next: FeedFilters) => void;
  isDriversTab: boolean;
}) {
  return (
    <div className="hidden rounded-3xl border border-gray-200 bg-white p-4 sm:block dark:border-gray-800 dark:bg-gray-900">
      <FilterFields filters={filters} onChange={onChange} isDriversTab={isDriversTab} />
    </div>
  );
}
