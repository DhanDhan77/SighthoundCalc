import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SIGHTHOUND_FAQS } from '../data/faqs';

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(SIGHTHOUND_FAQS[0].id);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20"
    >
      <div className="mb-6">
        <div className="text-xs font-mono tracking-[0.16em] uppercase text-[#FF8A00] mb-1.5">
          Nutrition &amp; Growth Reference
        </div>
        <h2
          id="faq-heading"
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7]"
        >
          Frequently Asked Questions
        </h2>
      </div>

      <div className="bg-[#121216] border border-[#232329] rounded-[4px] divide-y divide-[#232329]">
        {SIGHTHOUND_FAQS.map((item, index) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  id={`faq-trigger-${item.id}`}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#17171C] focus-visible:outline-none focus-visible:bg-[#17171C] transition-colors"
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span className="font-mono text-xs text-[#71717A] tabular-nums shrink-0">
                      0{index + 1}.
                    </span>
                    <span className="text-sm sm:text-[15px] font-medium text-[#F5F5F7] leading-snug">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A1A1AA] shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#FF8A00]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${item.id}`}
                  className="px-5 sm:px-6 pb-5 pt-0.5 pl-12 sm:pl-14"
                >
                  <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-3xl">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
