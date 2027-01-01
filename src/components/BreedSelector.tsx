import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import {
  DOG_BREEDS,
  deriveBreedGroups,
  type DogBreed,
} from '../data/breeds';
import { kgToLbs, roundTo, type Sex, type WeightUnit } from '../utils/calculator';

interface BreedSelectorProps {
  selectedBreed: DogBreed;
  onSelect: (breed: DogBreed) => void;
  sex: Sex;
  unit: WeightUnit;
  breeds?: DogBreed[];
}

export function BreedSelector({
  selectedBreed,
  onSelect,
  sex,
  unit,
  breeds = DOG_BREEDS,
}: BreedSelectorProps) {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('All');

  // Dynamically compute unique groups and counts directly from breed data
  const groupSummaries = useMemo(() => deriveBreedGroups(breeds), [breeds]);

  const trimmedQuery = query.trim().toLowerCase();
  const isSearchingGlobally = trimmedQuery.length > 0;

  const filteredBreeds = useMemo(() => {
    return breeds.filter((breed) => {
      if (isSearchingGlobally) {
        return (
          breed.name.toLowerCase().includes(trimmedQuery) ||
          breed.origin.toLowerCase().includes(trimmedQuery) ||
          breed.coatType.toLowerCase().includes(trimmedQuery) ||
          breed.group.toLowerCase().includes(trimmedQuery) ||
          (breed.subGroup?.toLowerCase().includes(trimmedQuery) ?? false)
        );
      }
      if (activeGroup === 'All') return true;
      return breed.group === activeGroup;
    });
  }, [breeds, activeGroup, isSearchingGlobally, trimmedQuery]);

  const groupedResults = useMemo(() => {
    const map = new Map<string, DogBreed[]>();
    for (const breed of filteredBreeds) {
      const list = map.get(breed.group) ?? [];
      list.push(breed);
      map.set(breed.group, list);
    }
    return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
  }, [filteredBreeds]);

  const formatRange = (rangeKg: [number, number]) => {
    if (unit === 'lbs') {
      return `${roundTo(kgToLbs(rangeKg[0]), 0)}–${roundTo(kgToLbs(rangeKg[1]), 0)} lbs`;
    }
    return `${rangeKg[0]}–${rangeKg[1]} kg`;
  };

  const activeWeightRange =
    sex === 'male' ? selectedBreed.maleWeightKg : selectedBreed.femaleWeightKg;

  const handleGroupClick = (group: string) => {
    setActiveGroup(group);
    if (query) {
      setQuery('');
    }
  };

  return (
    <div className="space-y-3">
      {/* Header label & index count */}
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="breed-global-search"
          className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA]"
        >
          Breed Profile
        </label>
        <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
          {breeds.length} breeds · {groupSummaries.length} groups
        </span>
      </div>

      {/* Fast Global Search Input above group pills */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717A]"
          aria-hidden="true"
        />
        <input
          id="breed-global-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              setQuery('');
            }
          }}
          placeholder="Search any breed across all groups..."
          aria-label="Search breeds across all groups"
          className="w-full min-h-[44px] pl-10 pr-10 bg-[#0E0E12] border border-[#232329] hover:border-[#3A3A44] focus:border-[#FF8A00] focus:outline-none rounded-[4px] text-sm text-[#F5F5F7] placeholder:text-[#52525B] transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear breed search"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#71717A] hover:text-[#F5F5F7] rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Horizontal Scrollable Dynamic Group Toggle Pills */}
      <div
        role="tablist"
        aria-label="Dog breed groups"
        className="flex items-center gap-1.5 overflow-x-auto carbon-scroll pb-1.5 -mx-1 px-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isSearchingGlobally && activeGroup === 'All'}
          onClick={() => handleGroupClick('All')}
          className={`min-h-[34px] px-3 py-1 rounded-[3px] text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 border transition-colors ${
            !isSearchingGlobally && activeGroup === 'All'
              ? 'bg-[#FF8A00] border-[#FF8A00] text-[#08080A] font-semibold'
              : 'bg-[#0E0E12] border-[#232329] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#3A3A44]'
          }`}
        >
          All ({breeds.length})
        </button>

        {groupSummaries.map(({ group, count }) => {
          const isActive = !isSearchingGlobally && activeGroup === group;
          return (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleGroupClick(group)}
              className={`min-h-[34px] px-3 py-1 rounded-[3px] text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 border transition-colors ${
                isActive
                  ? 'bg-[#FF8A00] border-[#FF8A00] text-[#08080A] font-semibold'
                  : 'bg-[#0E0E12] border-[#232329] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#3A3A44]'
              }`}
            >
              {group} ({count})
            </button>
          );
        })}
      </div>

      {/* Live status line when filtering/searching */}
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#71717A] tabular-nums">
        <span className="truncate">
          {isSearchingGlobally
            ? `Searching all groups: ${filteredBreeds.length} match${filteredBreeds.length === 1 ? '' : 'es'}`
            : activeGroup === 'All'
            ? `Selected: ${selectedBreed.name}`
            : `${activeGroup}: ${filteredBreeds.length} breed${filteredBreeds.length === 1 ? '' : 's'}`}
        </span>
        <span className="text-[#A1A1AA] shrink-0">{selectedBreed.group}</span>
      </div>

      {/* Compact Scrollable Filtered Breed Picker */}
      <div
        role="listbox"
        aria-label="Matching dog breeds"
        className="max-h-[212px] overflow-y-auto carbon-scroll bg-[#0E0E12] border border-[#232329] rounded-[4px] divide-y divide-[#1A1A20]"
      >
        {filteredBreeds.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-[#71717A]">
            No breed matched &ldquo;{query}&rdquo;. Try another name, group, or origin.
          </div>
        ) : (
          groupedResults.map(({ group, items }) => (
            <div key={group}>
              {(isSearchingGlobally || activeGroup === 'All') && (
                <div className="sticky top-0 z-10 px-3.5 py-1.5 bg-[#15151A] border-b border-[#232329] text-[10px] font-mono tracking-[0.14em] uppercase text-[#FF8A00]">
                  {group} ({items.length})
                </div>
              )}
              <ul className="divide-y divide-[#17171D]">
                {items.map((breed) => {
                  const isSelected = breed.id === selectedBreed.id;
                  const range =
                    sex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
                  return (
                    <li key={breed.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => onSelect(breed)}
                        className={`w-full px-3.5 py-2 flex items-center justify-between gap-2.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-[#FF8A00]/14 text-[#F5F5F7]'
                            : 'text-[#D4D4D8] hover:bg-[#18181F]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium truncate">
                            {breed.name}
                          </div>
                          <div className="text-[11px] text-[#71717A] truncate mt-0.5 tabular-nums">
                            {breed.origin} · {breed.heightCm[0]}–{breed.heightCm[1]} cm ·{' '}
                            {formatRange(range)}
                          </div>
                        </div>
                        {isSelected && (
                          <Check
                            className="w-4 h-4 text-[#FF8A00] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </div>

      {/* Instant Selected Breed Spec Strip */}
      <div className="pt-3 border-t border-[#1E1E24] grid grid-cols-3 gap-3 text-left">
        <div>
          <div className="text-[11px] tracking-[0.08em] uppercase text-[#71717A]">
            Adult {sex === 'male' ? 'Male' : 'Female'}
          </div>
          <div className="text-xs font-mono font-medium text-[#F5F5F7] tabular-nums mt-0.5">
            {formatRange(activeWeightRange)}
          </div>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.08em] uppercase text-[#71717A]">
            Height
          </div>
          <div className="text-xs font-mono font-medium text-[#F5F5F7] tabular-nums mt-0.5">
            {selectedBreed.heightCm[0]}–{selectedBreed.heightCm[1]} cm
          </div>
        </div>
        <div>
          <div className="text-[11px] tracking-[0.08em] uppercase text-[#71717A]">
            Coat
          </div>
          <div
            className="text-xs font-medium text-[#F5F5F7] truncate mt-0.5"
            title={selectedBreed.coatType}
          >
            {selectedBreed.coatType}
          </div>
        </div>
      </div>

      {selectedBreed.classificationNote && (
        <p className="text-xs text-[#A1A1AA] leading-relaxed bg-[#0E0E12] border border-[#232329] rounded-[3px] px-3 py-2">
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#FF8A00] mr-2">
            Note
          </span>
          {selectedBreed.classificationNote}
        </p>
      )}
    </div>
  );
}
