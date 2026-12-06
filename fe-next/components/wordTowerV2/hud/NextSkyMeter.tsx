import { nextSky } from '@/lib/wordTowerV2/biomes';
import { landmarkSrc } from '@/lib/wordTowerV2/landmarks';

type T = (key: string, params?: Record<string, string | number>) => string;

export function NextSkyMeter({ t, floors }: { t: T; floors: number }) {
  const sky = nextSky(floors);
  if (!sky) return null;
  const name = t(`wordTowerV2.biome.${sky.id}`);
  return (
    <div
      data-wt2-next-sky
      role="img"
      aria-label={t('wordTowerV2.hud.nextSkyA11y', { name, n: sky.left })}
      className="relative w-max overflow-hidden rounded-neo border-neo border-neo-cream/40 bg-neo-navy/85 px-1.5 py-0.5 font-neo-display text-xs font-black leading-tight text-neo-cream lg:text-base"
    >
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-neo-cream/20">
        <span className="block h-full bg-neo-lime" style={{ width: `${Math.round(sky.progress * 100)}%` }} />
      </span>
      <span aria-hidden className="flex items-center gap-1 pb-0.5 tabular-nums">
        {/* A dark shape of what waits up there: the reason to find out. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={landmarkSrc(sky.id)} alt="" data-wt2-teaser className="h-6 w-6 object-contain brightness-0 invert opacity-80" />
        <span className="max-w-32 truncate">{name}</span>
        <span className="text-neo-lime">{sky.left}↑</span>
      </span>
    </div>
  );
}
