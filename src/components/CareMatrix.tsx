import { useState } from 'react';
import { Check, CheckCircle2, Layers, ShieldAlert, Wind } from 'lucide-react';
import { type DogBreed } from '../data/breeds';

const SPRINT_IMAGE = '/src/assets/images/sighthound_sprint_royal_1798793133356.jpg';

const GDV_CHECKLIST = [
  {
    id: 'rest-window',
    text: 'Strict rest 30–45 minutes before and after every meal.',
  },
  {
    id: 'slow-eating',
    text: 'Use a slow-feeder bowl or scatter mat to prevent heavy gulping.',
  },
  {
    id: 'split-portions',
    text: 'Split daily food into 2+ smaller meals (3–4 for puppies).',
  },
  {
    id: 'water-pacing',
    text: 'Offer room-temperature water in moderate sips right after exercise.',
  },
];

interface CareMatrixProps {
  breed: DogBreed;
  mealsPerDay: number;
}

export function CareMatrix({ breed, mealsPerDay }: CareMatrixProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(['rest-window']);
  const [imgFailed, setImgFailed] = useState(false);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasConfirmedBloatRisk =
    breed.bloatRisk === 'Elevated' ||
    breed.bloatRisk === 'High' ||
    breed.bloatRisk === 'Very High';
  const showGdv = Boolean(breed.showGdvChecklist && hasConfirmedBloatRisk);
  const warnings = breed.healthWarnings ?? [];
  const isSighthound = breed.group === 'Sighthounds';

  const maturityLabel =
    breed.maturityClass.charAt(0).toUpperCase() + breed.maturityClass.slice(1);

  return (
    <section
      id="care-matrix"
      aria-labelledby="care-matrix-heading"
      className="scroll-mt-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono tracking-[0.16em] uppercase text-[#FF8A00] mb-1.5">
            Breed Spec &amp; Care Matrix
          </div>
          <h2
            id="care-matrix-heading"
            className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7]"
          >
            {breed.name} Protocol
          </h2>
        </div>
        <p className="text-xs font-mono text-[#71717A] tabular-nums">
          {breed.origin} · {breed.group}
          {hasConfirmedBloatRisk && (
            <>
              {' '}
              · Bloat Risk: <span className="text-[#FF8A00]">{breed.bloatRisk}</span>
            </>
          )}
        </p>
      </div>

      {/* Movement & Profile Banner */}
      <div className="relative overflow-hidden bg-[#121216] border border-[#232329] rounded-[4px] mb-5 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
          <div className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#A1A1AA] mb-2">
            {isSighthound ? 'Locomotion & Sprint Profile' : 'Activity & Movement Profile'}
          </div>
          <p className="text-base sm:text-lg text-[#F5F5F7] leading-relaxed font-medium">
            {breed.sprintProfile}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[#A1A1AA]">
            <span>Maturity: {breed.maturityMonths} mo</span>
            <span aria-hidden="true" className="text-[#32323B]">·</span>
            <span>Height: {breed.heightCm[0]}–{breed.heightCm[1]} cm</span>
            <span aria-hidden="true" className="text-[#32323B]">·</span>
            <span>Recommended Split: {mealsPerDay} meals/day</span>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[180px] bg-[#08080A] border-t lg:border-t-0 lg:border-l border-[#232329] overflow-hidden">
          {!imgFailed ? (
            <>
              <img
                src={SPRINT_IMAGE}
                alt="Royal dark brindle sighthound soaring in full double-suspension sprint through warm golden mist"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center brightness-[0.98] contrast-[1.06]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#121216] via-[#121216]/15 to-transparent hidden lg:block"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(8,8,10,0.5)_100%)]"
              />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#0C0C10] text-xs font-mono text-[#71717A] p-6">
              Athletic Conditioning Profile
            </div>
          )}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4A24C]/45 to-transparent"
        />
      </div>

      {/* 3 Compact Spec Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article className="bg-[#121216] border border-[#232329] hover:border-[#32323B] transition-colors rounded-[4px] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-semibold text-[#F5F5F7]">
              Coat Care
            </h3>
            <Layers className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-xs font-mono text-[#A1A1AA] mb-3">
            {breed.coatType}
          </div>
          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            {breed.coatCare}
          </p>
        </article>

        <article className="bg-[#121216] border border-[#232329] hover:border-[#32323B] transition-colors rounded-[4px] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-semibold text-[#F5F5F7]">
              {isSighthound ? 'Sprint & Exercise' : 'Exercise & Conditioning'}
            </h3>
            <Wind className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
          </div>
          <div className="text-xs font-mono text-[#A1A1AA] mb-3">
            Size Class: {maturityLabel}
            {breed.subGroup ? ` · ${breed.subGroup.replace(' Sighthounds', '')}` : ''}
          </div>
          <p className="text-sm text-[#D4D4D8] leading-relaxed">
            {breed.exerciseNeeds}
          </p>
        </article>

        {/* 3rd card: ONLY displays confirmed breed-specific health warnings or GDV checklist */}
        <article className="bg-[#121216] border border-[#232329] hover:border-[#32323B] transition-colors rounded-[4px] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base font-semibold text-[#F5F5F7]">
              {showGdv
                ? 'Bloat (GDV) Checklist'
                : warnings.length > 0
                ? 'Breed Health Notes'
                : 'General Wellness'}
            </h3>
            {showGdv || warnings.length > 0 ? (
              <ShieldAlert className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0" aria-hidden="true" />
            )}
          </div>

          {showGdv ? (
            <>
              <div className="text-xs font-mono text-[#A1A1AA] mb-3 tabular-nums">
                {checkedIds.length}/{GDV_CHECKLIST.length} meal habits checked
              </div>
              <ul className="space-y-2.5">
                {GDV_CHECKLIST.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-pressed={checked}
                        onClick={() => toggleItem(item.id)}
                        className="w-full flex items-start gap-2.5 text-left group"
                      >
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#FF8A00] border-[#FF8A00] text-[#08080A]'
                              : 'bg-[#0E0E12] border-[#32323B] group-hover:border-[#FF8A00]'
                          }`}
                        >
                          {checked && (
                            <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          className={`text-xs leading-relaxed transition-colors ${
                            checked
                              ? 'text-[#A1A1AA] line-through decoration-[#52525B]'
                              : 'text-[#D4D4D8]'
                          }`}
                        >
                          {item.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {warnings.length > 0 && (
                <ul className="mt-4 pt-3 border-t border-[#1E1E24] space-y-1.5">
                  {warnings.map((note, idx) => (
                    <li key={idx} className="text-xs text-[#A1A1AA] leading-relaxed">
                      • {note}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : warnings.length > 0 ? (
            <>
              <div className="text-xs font-mono text-[#A1A1AA] mb-3">
                Confirmed considerations for {breed.name}
              </div>
              <ul className="space-y-2.5">
                {warnings.map((note, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-[#D4D4D8] leading-relaxed flex items-start gap-2"
                  >
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#FF8A00] shrink-0" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="text-xs font-mono text-[#A1A1AA] mb-3">
                Standard preventive care
              </div>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">
                No elevated breed-specific bloat warning flagged. Keep meals measured, provide fresh water daily, and schedule routine annual wellness checks with your veterinarian.
              </p>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
