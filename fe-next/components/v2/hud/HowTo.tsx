'use client';
import type { GameId, V2Lang } from '@/shared/v2/types';
import { useStrings } from '../strings';
import css from '../v2.module.css';

/** How a game goes, in three pictures. Shown where it is picked and once more while it counts down. */
export function HowTo({ game, lang, live = false }: { game: GameId; lang: V2Lang; live?: boolean }) {
  const t = useStrings();
  return (
    <ol className={css.steps} data-live={live || undefined}>
      {PICTURES[game].map((picture, i) => (
        <li key={`${game}${i}`} style={live ? { animationDelay: `${200 + i * 850}ms` } : undefined}>
          <svg viewBox="0 0 96 60" stroke="#12121f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{picture(lang)}</svg>
          <span>{t.steps[game][i]}</span>
        </li>
      ))}
    </ol>
  );
}

type Picture = (lang: V2Lang) => React.ReactNode;
const LIME = '#bfff00';
const CREAM = '#fff6e0';
const PINK = '#ff5cab';
const YELLOW = '#ffd84d';
const CYAN = '#3fe3f2';
const STONE = '#8b91aa';

const Tile = ({ x, y, ch = '', fill = CREAM }: { x: number; y: number; ch?: string; fill?: string }) => (
  <g><rect x={x} y={y} width="22" height="22" rx="6" fill={fill} />{ch && <text x={x + 11} y={y + 16.5} textAnchor="middle" fontSize="15" fontWeight="700" stroke="none" fill="#12121f">{ch}</text>}</g>
);
const Finger = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y}q0-4 4-4t4 4v10h8q6 0 6 6v5q0 7-8 7h-7q-4 0-7-5l-6-9q3-4 6 0z`} fill="#fff" />
);
const Star = ({ x, y }: { x: number; y: number }) => <path transform={`translate(${x} ${y})`} d="M0-14l4 9 10 1-7.500 6.500 2.300 10L0 7.500-8.800 12.500l2.300-10L-14-4l10-1z" fill={YELLOW} />;
const Person = ({ x, y, fill = '#fff' }: { x: number; y: number; fill?: string }) => (
  <g><rect x={x} y={y} width="26" height="24" rx="8" fill={fill} /><path d={`M${x + 8} ${y + 10}v2M${x + 18} ${y + 10}v2M${x + 10} ${y + 17}q3 2 6 0`} fill="none" /></g>
);
const word = (lang: V2Lang) => (lang === 'he' ? ['ב', 'ל', 'כ'] : ['C', 'A', 'T']);

const swipe: Picture = (lang) => (
  <>{word(lang).map((c, i) => <Tile key={c} x={9 + i * 27} y={8} ch={c} fill={LIME} />)}<path d="M20 38h40" stroke="#fff" strokeWidth="4" /><Finger x={lang === 'he' ? 14 : 60} y={32} /></>
);

const PICTURES: Record<GameId, readonly [Picture, Picture, Picture]> = {
  classic: [
    swipe,
    () => <><rect x="29" y="15" width="38" height="38" rx="10" fill={YELLOW} /><path d="M39 40q-1-9 6-9t5 6-10 9h11M57 36l6 8M63 36l-6 8" transform="translate(-3 -4)" fill="none" strokeWidth="3.500" /><Star x={70} y={17} /></>,
    () => <><Person x={6} y={33} /><Person x={35} y={33} fill={LIME} /><Person x={64} y={33} /><rect x="28" y="7" width="40" height="17" rx="6" fill={LIME} /><path d="M37 16h22" strokeWidth="4" /><path d="M46 24l2 5 2-5" fill={LIME} /></>,
  ],
  hunt: [
    () => <><path d="M6 50q42-14 84 0v8H6z" fill="#d8b27c" />{[0, 1, 2].map((i) => <rect key={i} x={13 + i * 25} y={i === 1 ? 26 : 31} width="20" height="20" rx="5" fill={i === 1 ? YELLOW : '#f0deb8'} />)}<path d="M66 7l14 14M62 20l12-14 8 8-14 12q-6 0-6-6z" fill={STONE} /></>,
    (lang) => <>{word(lang).map((c, i) => <rect key={c} x={8 + i * 28} y="20" width="24" height="26" rx="6" fill={i === 1 ? '#241d4d' : YELLOW} strokeDasharray={i === 1 ? '5 5' : undefined} stroke={i === 1 ? CREAM : '#12121f'} />)}{word(lang).map((c, i) => i !== 1 && <text key={c} x={(lang === 'he' ? 76 : 20) + (lang === 'he' ? -i : i) * 28} y="38" textAnchor="middle" fontSize="16" fontWeight="700" stroke="none" fill="#12121f">{c}</text>)}<circle cx="48" cy="12" r="5" fill={LIME} /><path d="M39 5l5 4M57 5l-5 4" /></>,
    () => <><path d="M20 30h56v22H20z" fill="#a8602f" /><path d="M22 20q26-18 52 0l-4 6H26z" fill="#a8602f" /><path d="M26 30q22-13 44 0z" fill={YELLOW} /><rect x="41" y="28" width="14" height="12" rx="3" fill={YELLOW} /></>,
  ],
  rarest: [
    () => <><rect x="16" y="9" width="64" height="40" rx="10" fill={CREAM} /><path d="M28 22h40M28 34h24" stroke="#12121f" strokeWidth="5" /></>,
    () => <>{Array.from({ length: 21 }, (_, i) => <circle key={i} cx={12 + (i % 7) * 12} cy={14 + Math.floor(i / 7) * 16} r={i === 10 ? 7 : 4} fill={i === 10 ? LIME : '#8e82d6'} strokeWidth={i === 10 ? 3 : 0} />)}</>,
    () => <><rect x="12" y="36" width="18" height="16" rx="4" fill={STONE} /><rect x="39" y="25" width="18" height="27" rx="4" fill={CYAN} /><rect x="66" y="9" width="18" height="43" rx="4" fill={LIME} /></>,
  ],
  globe: [
    swipe,
    () => <><circle cx="48" cy="30" r="25" fill={CYAN} /><path d="M48 5l17 9-3 19-17 6-14-11 3-18z" fill={PINK} /><path d="M45 39l3 16M62 33l10 4M31 28l-7 6" fill="none" /></>,
    () => <><circle cx="48" cy="56" r="26" fill={PINK} /><Star x={48} y={22} /></>,
  ],
  blast: [
    swipe,
    () => <><Tile x={12} y={30} /><Tile x={62} y={30} /><path d="M48 24l4 9 9-3-4 9 9 5-10 2 1 9-9-5-9 5 1-9-10-2 9-5-4-9 9 3z" fill={YELLOW} transform="translate(0 -3)" /><path d="M48 3v11m-5-5l5 5 5-5" stroke="#fff" strokeWidth="4" fill="none" /></>,
    () => <><Person x={62} y={29} /><path d="M64 27V15l6 6 5-8 5 8 6-6v12z" fill={YELLOW} /><path d="M12 46Q28 8 50 24" stroke="#fff" strokeWidth="3" strokeDasharray="1 7" fill="none" /><rect x="40" y="16" width="16" height="16" rx="4" fill={STONE} /></>,
  ],
  run: [
    swipe,
    () => <><rect x="8" y="12" width="80" height="16" rx="8" fill="#241d4d" /><path d="M16 20h40" stroke={LIME} strokeWidth="10" />{[0, 1, 2, 3].map((i) => <circle key={i} cx={27 + i * 14} cy="44" r="5" fill={i < 3 ? CREAM : '#5a4cb0'} />)}</>,
    () => <>{[YELLOW, CYAN, PINK].map((c, i) => <rect key={c} x={9 + i * 27} y={i === 1 ? 7 : 14} width="24" height="36" rx="6" fill={c} />)}<path d="M33 20h0" /><Star x={48} y={25} /></>,
  ],
};
