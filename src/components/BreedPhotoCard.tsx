import { useEffect, useState } from 'react';
import { ExternalLink, ImageOff } from 'lucide-react';
import { type SighthoundBreed } from '../data/breeds';
import { kgToLbs, roundTo, type Sex, type WeightUnit } from '../utils/calculator';

interface BreedPhotoData {
  primaryUrl: string;
  fallbackUrl: string | null;
  pageUrl: string;
  title: string;
  isLowRes: boolean;
}

const photoCache = new Map<string, BreedPhotoData | null>();

async function fetchWikiSummaryPhoto(
  title: string,
  signal: AbortSignal
): Promise<BreedPhotoData | null> {
  const endpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(endpoint, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    title?: string;
    thumbnail?: { source?: string; width?: number; height?: number };
    originalimage?: { source?: string; width?: number; height?: number };
    content_urls?: { desktop?: { page?: string } };
  };

  const origSource = data.originalimage?.source ?? null;
  const origWidth = data.originalimage?.width ?? 0;
  const thumbSource = data.thumbnail?.source ?? null;

  // Prefer crisp original image when available (skip extreme multi-megapixel files).
  const useOriginal = Boolean(origSource && (origWidth === 0 || origWidth <= 2800));
  const primaryUrl = useOriginal ? origSource! : thumbSource ?? origSource;
  if (!primaryUrl) return null;

  const fallbackUrl =
    useOriginal && thumbSource && thumbSource !== origSource
      ? thumbSource
      : !useOriginal && origSource && origSource !== thumbSource
      ? origSource
      : null;

  return {
    primaryUrl,
    fallbackUrl,
    pageUrl:
      data.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    title: data.title ?? title.replace(/_/g, ' '),
    isLowRes: origWidth > 0 && origWidth < 480,
  };
}

interface BreedPhotoCardProps {
  breed: SighthoundBreed;
  sex: Sex;
  unit: WeightUnit;
}

export function BreedPhotoCard({ breed, sex, unit }: BreedPhotoCardProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [photo, setPhoto] = useState<BreedPhotoData | null>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    const cacheKey = breed.id;
    if (photoCache.has(cacheKey)) {
      const cached = photoCache.get(cacheKey) ?? null;
      setPhoto(cached);
      setActiveSrc(cached?.primaryUrl ?? null);
      setImgLoaded(false);
      setStatus(cached ? 'loaded' : 'error');
      return;
    }

    const controller = new AbortController();
    setStatus('loading');
    setPhoto(null);
    setActiveSrc(null);
    setImgLoaded(false);

    const candidates = [breed.wikiTitle, ...(breed.wikiFallbacks ?? [])];

    (async () => {
      for (const title of candidates) {
        try {
          const result = await fetchWikiSummaryPhoto(title, controller.signal);
          if (controller.signal.aborted) return;
          if (result) {
            photoCache.set(cacheKey, result);
            setPhoto(result);
            setActiveSrc(result.primaryUrl);
            setStatus('loaded');
            return;
          }
        } catch (err) {
          if (
            controller.signal.aborted ||
            (err instanceof DOMException && err.name === 'AbortError')
          ) {
            return;
          }
        }
      }
      if (!controller.signal.aborted) {
        photoCache.set(cacheKey, null);
        setStatus('error');
      }
    })();

    return () => {
      controller.abort();
    };
  }, [breed.id, breed.wikiTitle, breed.wikiFallbacks]);

  const handleImageError = () => {
    if (photo?.fallbackUrl && activeSrc !== photo.fallbackUrl) {
      setActiveSrc(photo.fallbackUrl);
      return;
    }
    setStatus('error');
  };

  const rangeKg = sex === 'male' ? breed.maleWeightKg : breed.femaleWeightKg;
  const formattedWeight =
    unit === 'lbs'
      ? `${roundTo(kgToLbs(rangeKg[0]), 0)}–${roundTo(kgToLbs(rangeKg[1]), 0)} lbs`
      : `${rangeKg[0]}–${rangeKg[1]} kg`;

  return (
    <figure
      aria-busy={status === 'loading' || (status === 'loaded' && !imgLoaded)}
      className="relative overflow-hidden bg-[#0A0A0D] border border-[#D4A24C]/30 rounded-[4px] aspect-[16/9] sm:aspect-[21/10] w-full group shadow-[0_18px_48px_-24px_rgba(212,162,76,0.22)]"
    >
      {/* Loading skeleton shimmer */}
      {(status === 'loading' || (status === 'loaded' && !imgLoaded)) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#141419] photo-shimmer overflow-hidden z-10"
        />
      )}

      {/* Real Wikipedia / Wikimedia breed photo with royal editorial color grading */}
      {status === 'loaded' && activeSrc && (
        <>
          {photo?.isLowRes && (
            <img
              src={activeSrc}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover scale-115 blur-2xl opacity-35 saturate-[0.7] brightness-[0.75] transition-opacity duration-300 ${
                imgLoaded ? 'opacity-35' : 'opacity-0'
              }`}
            />
          )}
          <img
            key={activeSrc}
            src={activeSrc}
            alt={`${breed.name} dog photo`}
            referrerPolicy="no-referrer"
            loading="eager"
            onLoad={() => setImgLoaded(true)}
            onError={handleImageError}
            className={`relative z-[1] w-full h-full transition-opacity duration-300 brightness-[0.94] contrast-[1.09] saturate-[0.92] ${
              photo?.isLowRes
                ? 'object-contain object-center pb-8 pt-4'
                : 'object-cover object-[50%_28%]'
            } ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
          {/* Subtle warm royal radial vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(8,8,10,0.68)_100%)]"
          />
          {/* Faint warm golden sheen for cohesive mood across varied source photos */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-tr from-[#08080A]/55 via-transparent to-[#D4A24C]/[0.08]"
          />
        </>
      )}

      {/* Royal engraved fallback plate */}
      {status === 'error' && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1C1710_0%,#0B0B0F_58%,#08080A_100%)] flex flex-col items-center justify-center p-6 text-center pb-20">
          <svg
            viewBox="0 0 180 72"
            aria-hidden="true"
            className="w-40 h-16 text-[#D4A24C]/45 mb-2"
            fill="currentColor"
          >
            <path d="M18 22c6-2 14-3 22-2 5 1 11-2 15-4 4-2 8-1 10 3l4 6c9 1 20 0 32-2 14-3 28-4 41 1 8 3 15 9 20 17l8 16h-5l-7-14c-3-5-8-10-13-12l-3 18 4 12h-5l-6-13 2-18c-8-1-17 1-24 6-7 5-14 8-22 8-9 0-17-3-25-7l-7 15 2 11h-5l-3-12 5-17c-4-4-8-8-13-9-5-1-11 0-16-2l-5-4c-2-1-2-4 1-5 3-1 6-1 8 1z" />
          </svg>
          <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#D4A24C]/50 to-transparent mb-2.5" aria-hidden="true" />
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A1A1AA]">
            <ImageOff className="w-3.5 h-3.5 text-[#D4A24C]/70" aria-hidden="true" />
            <span>Breed photo unavailable offline</span>
          </div>
        </div>
      )}

      {/* Subtle antique-gold inset gallery border & top glint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 z-[15] border border-[#D4A24C]/18 rounded-[2px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[16] h-px bg-gradient-to-r from-transparent via-[#E5B869]/70 to-transparent"
      />

      {/* Subtle top badge / attribution */}
      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2 z-20 pointer-events-none">
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#E5B869] bg-[#08080A]/82 backdrop-blur-sm border border-[#D4A24C]/35 px-2.5 py-0.5 rounded-[2px]">
          {breed.group.replace(' Sighthounds', '')}
        </span>

        {status === 'loaded' && photo && (
          <a
            href={photo.pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto inline-flex items-center gap-1 font-mono text-[10px] text-[#C8C0B0] hover:text-[#E5B869] bg-[#08080A]/82 backdrop-blur-sm border border-[#3A352C] px-2 py-0.5 rounded-[2px] transition-colors"
            title={`Source: Wikipedia — ${photo.title}`}
          >
            <span>Wikipedia</span>
            <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Velvety dark bottom gradient scrim with breed name & spec tags */}
      <figcaption className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#08080A] via-[#08080A]/85 to-transparent pt-14 pb-4 px-4 sm:px-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="text-[10px] font-mono tracking-[0.16em] uppercase text-[#E5B869] truncate">
            {breed.origin}
          </div>
          <div className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#F5F5F7] leading-tight truncate">
            {breed.name}
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-[#E6DFD3] tabular-nums shrink-0">
          <span className="bg-[#0E0D0B]/90 border border-[#D4A24C]/35 px-2 py-0.5 rounded-[2px]">
            {formattedWeight}
          </span>
          <span className="bg-[#0E0D0B]/90 border border-[#D4A24C]/35 px-2 py-0.5 rounded-[2px]">
            {breed.heightCm[0]}–{breed.heightCm[1]} cm
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
