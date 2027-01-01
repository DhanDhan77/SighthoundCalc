import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  BREED_GROUPS,
  SIGHTHOUND_BREEDS,
  type SighthoundBreed,
} from '../data/breeds';
import { kgToLbs, roundTo, type Sex, type WeightUnit } from '../utils/calculator';

interface BreedSelectorProps {
  selectedBreed: SighthoundBreed;
  onSelect: (breed: SighthoundBreed) => void;
  sex: Sex;
  unit: WeightUnit;
}

export function BreedSelector({
  selectedBreed,
  onSelect,
  sex,
  unit,
}: BreedSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    } else {
      setQuery('');
    }
  }, [open]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BREED_GROUPS.map((group) => ({
      group,
      breeds: SIGHTHOUND_BREEDS.filter((breed) => {
        if (breed.group !== group) return false;
        if (!q) return true;
        return (
          breed.name.toLowerCase().includes(q) ||
          breed.origin.toLowerCase().includes(q) ||
          breed.coatType.toLowerCase().includes(q) ||
          group.toLowerCase().includes(q)
        );
      }),
    })).filter((item) => item.breeds.length > 0);
  }, [query]);

  const totalMatches = filteredGroups.reduce((acc, g) => acc + g.breeds.length, 0);

  const formatRange = (rangeKg: [number, number]) => {
    if (unit === 'lbs') {
      return `${roundTo(kgToLbs(rangeKg[0]), 0)}–${roundTo(kgToLbs(rangeKg[1]), 0)} lbs`;
    }
    return `${rangeKg[0]}–${rangeKg[1]} kg`;
  };

  const activeWeightRange =
    sex === 'male' ? selectedBreed.maleWeightKg : selectedBreed.femaleWeightKg;

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center justify-between mb-2">
        <label
          htmlFor="breed-selector-trigger"
          className="text-xs font-medium tracking-[0.14em] uppercase text-[#A1A1AA]"
        >
          Breed Profile
        </label>
        <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
          {SIGHTHOUND_BREEDS.length} breeds indexed
        </span>
      </div>

      <button
        id="breed-selector-trigger"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[48px] px-4 py-3 bg-[#0E0E12] border border-[#232329] hover:border-[#3A3A44] focus-visible:border-[#FF8A00] focus-visible:outline-none rounded-[4px] flex items-center justify-between gap-3 text-left transition-colors"
      >
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-[#F5F5F7] truncate">
            {selectedBreed.name}
          </div>
          <div className="text-xs text-[#71717A] truncate mt-0.5">
            {selectedBreed.origin} · {selectedBreed.group.replace(' Sighthounds', '')}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#A1A1AA] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#FF8A00]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Search and select a sighthound breed"
          className="absolute left-0 right-0 z-40 mt-2 bg-[#121216] border border-[#32323B] rounded-[4px] shadow-2xl shadow-black/80 overflow-hidden"
        >
          <div className="p-2.5 border-b border-[#232329] flex items-center gap-2 bg-[#0E0E12]">
            <Search className="w-4 h-4 text-[#71717A] shrink-0 ml-1" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Rampur, Mudhol, Saluki, Borzoi..."
              aria-label="Search sighthound breeds"
              className="w-full bg-transparent text-sm text-[#F5F5F7] placeholder:text-[#52525B] focus:outline-none py-1.5"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear breed search"
                className="p-1.5 text-[#71717A] hover:text-[#F5F5F7] rounded transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="listbox"
            aria-label="Sighthound breeds"
            className="max-h-80 overflow-y-auto carbon-scroll divide-y divide-[#1C1C22]"
          >
            {totalMatches === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-[#71717A]">
                No sighthound matched &ldquo;{query}&rdquo;. Try another breed or origin.
              </div>
            ) : (
              filteredGroups.map(({ group, breeds }) => (
                <div key={group}>
                  <div className="sticky top-0 z-10 px-4 py-2 bg-[#16161B] border-b border-[#232329] text-[11px] font-mono tracking-[0.12em] uppercase text-[#FF8A00]">
                    {group} ({breeds.length})
                  </div>
                  <ul>
                    {breeds.map((breed) => {
                      const isSelected = breed.id === selectedBreed.id;
                      const range =
                        sex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
                      return (
                        <li key={breed.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onSelect(breed);
                              setOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                              isSelected
                                ? 'bg-[#FF8A00]/12 text-[#F5F5F7]'
                                : 'text-[#D4D4D8] hover:bg-[#1B1B22]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium truncate flex items-center gap-2">
                                <span>{breed.name}</span>
                              </div>
                              <div className="text-[11px] text-[#71717A] truncate mt-0.5">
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
        </div>
      )}

      {/* Instant Breed Spec Strip */}
      <div className="mt-3 pt-3 border-t border-[#1E1E24] grid grid-cols-3 gap-3 text-left">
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
        <p className="mt-2.5 text-xs text-[#A1A1AA] leading-relaxed bg-[#0E0E12] border border-[#232329] rounded-[3px] px-3 py-2">
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#FF8A00] mr-2">
            Note
          </span>
          {selectedBreed.classificationNote}
        </p>
      )}
    </div>
  );
}
