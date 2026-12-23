'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stripEmoji } from '@/lib/share/stripEmoji';
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { V2Lang } from '@/shared/v2/types';
import { Dress } from './hud/Dress';
import { CountPanel, GlobeSign, LandBand, Shouts, SpellPad, percent } from './hud/Globe';
import { LobbyPanel } from './hud/Lounge';
import { CrowdNote, FinaleHead, FinalePanel, RevealHud, Standings, rarityLine } from './hud/Results';
import { AnswerPanel, ClueSign, TimeBar } from './hud/Round';
import { Tags } from './hud/Tags';
import { Icon } from './hud/icons';
import { useReveal } from './hud/useReveal';
import { useSecondsLeft } from './hud/useTimer';
import type { Dial } from './link/link';
import { drawCard, drawMap, sharePicture } from './share';
import { closeSound, isMuted, setMuted, sfx, wakeSound } from './sound';
import type { Spelling } from './stage/planet/Finger';
import type { Stage } from './stage/Stage';
import { StringsContext, fill, loadStrings, type V2Strings } from './strings';
import { useRoom } from './useRoom';
import css from './v2.module.css';

export interface V2AppProps {
  locale: string;
  /** Room code from the link, if any. */
  code: string;
  dial: Dial;
  onExit: () => void;
}

const NOTHING: Spelling = { letters: '', good: false };

export default function V2App(props: V2AppProps) {
  const [t, setT] = useState<V2Strings | null>(null);
  useEffect(() => {
    let on = true;
    void loadStrings(props.locale).then((s) => on && setT(s));
    return () => { on = false; };
  }, [props.locale]);
  if (!t) return <div className={css.root} aria-busy="true" />;
  return <StringsContext.Provider value={t}><Game {...props} t={t} /></StringsContext.Provider>;
}

function Game({ locale, code, dial, onExit, t }: V2AppProps & { t: V2Strings }) {
  const lang: V2Lang = locale === 'he' ? 'he' : 'en';
  const room = useRoom(dial, useMemo(() => ({ code, lang, names: t.names }), [code, lang, t]));
  const { view, status, clock, act, onFx } = room;
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const [stageState, setStageState] = useState<'loading' | 'on' | 'off'>('loading');
  const [dressing, setDressing] = useState(false);
  const [quiet, setQuiet] = useState(isMuted);
  const [toast, setToast] = useState('');
  const [spell, setSpell] = useState<Spelling>(NOTHING);

  /* ---------- the 3D island ---------- */
  useEffect(() => {
    let gone = false;
    void import('./stage/Stage').then(({ Stage: Make }) => {
      if (gone || !canvas.current || !tags.current || !root.current) return;
      const font = getComputedStyle(root.current).getPropertyValue('--v2-display').trim() || 'system-ui, sans-serif';
      stage.current = new Make(canvas.current, tags.current, font, {
        onFloor: (x, z) => { stage.current?.walkMe(x, z); void act({ t: 'move', x, z }); },
        onLetter: (id) => void act({ t: 'grab', id }),
        onTrace: (path) => act({ t: 'trace', path }).then((r) => r.ok && !!r.word),
        onSwipe: (path) => act({ t: 'swipe', path }).then((r) => (r.ok ? null : r.why)),
        onSpell: setSpell,
      });
      setStageState('on');
    }).catch(() => !gone && setStageState('off'));
    return () => {
      gone = true;
      stage.current?.dispose();
      stage.current = null;
    };
    // `act` reads the live link by itself, so the stage never needs a new one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (view && stageState === 'on') stage.current?.sync(view, clock() - view.phase.startedAt);
  }, [view, stageState, clock]);
  useEffect(() => onFx((f, me) => stage.current?.fx(f, me)), [onFx]);

  const onBeat = useCallback((b: Beat, r: Reveal, late: boolean) => stage.current?.beat(b, r, late), []);
  const show = useReveal(view, clock, onBeat);

  // Tell the stage how much the panels cover, whenever they change size.
  const head = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const measure = () => stage.current?.setInsets(head.current?.offsetHeight ?? 0, foot.current?.offsetHeight ?? 0);
    const size = () => { stage.current?.resize(); measure(); };
    const seen = new ResizeObserver(measure);
    if (head.current) seen.observe(head.current);
    if (foot.current) seen.observe(foot.current);
    window.addEventListener('resize', size);
    size();
    return () => { seen.disconnect(); window.removeEventListener('resize', size); };
  }, [stageState]);

  /* ---------- sound and keys ---------- */
  useEffect(() => {
    window.addEventListener('pointerdown', wakeSound);
    window.addEventListener('keydown', wakeSound);
    return () => {
      window.removeEventListener('pointerdown', wakeSound);
      window.removeEventListener('keydown', wakeSound);
      closeSound();
    };
  }, []);
  const phase = view?.phase.name;
  const lounge = phase === 'lobby' || phase === 'finale';
  const me = view?.seats.find((s) => s.id === view.you);
  useEffect(() => {
    if (!lounge || !me) return;
    const walk = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input')) return;
      const step = { ArrowLeft: [-1.6, 0], ArrowRight: [1.6, 0], ArrowUp: [0, -1.6], ArrowDown: [0, 1.6] }[e.key];
      if (!step) return;
      e.preventDefault();
      stage.current?.walkMe(me.x + step[0], me.z + step[1]);
      void act({ t: 'move', x: me.x + step[0], z: me.z + step[1] });
    };
    window.addEventListener('keydown', walk);
    return () => window.removeEventListener('keydown', walk);
  }, [lounge, me, act]);
  useEffect(() => {
    if (phase === 'clue') sfx.win();
    if (phase === 'finale') sfx.cheer();
    if (phase !== 'lobby' && phase !== 'finale') setDressing(false);
    setSpell(NOTHING);
  }, [phase]);
  useEffect(() => {
    if (spell.end === undefined) return;
    const id = setTimeout(() => setSpell(NOTHING), 1300);
    return () => clearTimeout(id);
  }, [spell]);

  /* ---------- small messages ---------- */
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 4200);
    return () => clearTimeout(id);
  }, [toast]);
  const roomLang = view?.lang;
  useEffect(() => {
    if (room.reopened && view) setToast(fill(t.reopened, { code: view.code }));
    else if (roomLang && roomLang !== lang) setToast(fill(t.otherLang, { lang: t.langs[roomLang] }));
    // Said once per room, not on every change in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.reopened, view?.code]);

  const link = () => {
    const url = new URL(window.location.href);
    url.search = view ? `?r=${view.code}` : '';
    url.hash = '';
    return url.toString();
  };
  const invite = async () => {
    try {
      if (navigator.share) await navigator.share({ title: stripEmoji(t.title), text: stripEmoji(t.inviteText), url: link() });
      else {
        await navigator.clipboard.writeText(link());
        setToast(t.copied);
      }
    } catch {
      /* they closed the share sheet */
    }
  };
  const share = async () => {
    if (!view || !root.current) return;
    const font = getComputedStyle(root.current).getPropertyValue('--v2-display').trim() || 'system-ui, sans-serif';
    const land = view.globe?.finale?.best[view.you];
    if (land) {
      const map = drawMap({ n: percent(land.land), word: land.best, planet: stage.current?.globePicture(view.you, 900) ?? null, font, rtl: view.lang === 'he', t });
      return void (await sharePicture(map, fill(t.globe.shareText, { n: percent(land.land) }), link(), 'lexiclash-world-clash.png'));
    }
    const best = view.rarest?.finale?.best[view.you];
    if (!best) return;
    const card = drawCard({
      ...best, t, rtl: view.lang === 'he',
      portrait: stage.current?.portrait(view.you, 720) ?? null,
      font,
    });
    await sharePicture(card, fill(t.shareText, { word: best.word, rarity: rarityLine(t, best.n) }), link(), 'lexiclash-rarest-word.png');
  };

  if (status === 'refused') return <Blocker title={t.closed} action={t.exit} onAction={onExit} />;
  return (
    <div ref={root} className={css.root} data-phase={phase ?? 'lobby'}>
      <canvas ref={canvas} className={css.stage} aria-hidden="true" />
      <div ref={tags} className={css.tags}>{view && <Tags view={view} show={show} />}</div>

      <div ref={head} className={css.head}>
        <div className={css.bar}>
          <button type="button" className={css.ico} aria-label={t.exit} onClick={() => { void sfx.del(); onExit(); }}><Icon name="back" /></button>
          {view && (phase === 'answer' || phase === 'grab') ? <TimeBar view={view} room={room} /> : (
            view && <button type="button" className={css.invite} onClick={() => void invite()}><Icon name="share" /><span>{t.invite}</span><b dir="ltr">{view.code}</b></button>
          )}
          <button type="button" className={css.ico} aria-label={quiet ? t.soundOn : t.soundOff} aria-pressed={quiet} onClick={() => { setMuted(!quiet); setQuiet(!quiet); }}><Icon name={quiet ? 'mute' : 'sound'} /></button>
        </div>
        {view && (phase === 'clue' || phase === 'answer') && <ClueSign view={view} />}
        {view && phase === 'countdown' && view.game === 'globe' && <GlobeSign />}
        {view && phase === 'grab' && <LandBand view={view} />}
        {view && phase === 'reveal' && <RevealHud view={view} show={show} />}
        {view && phase === 'finale' && <FinaleHead view={view} />}
        {stageState === 'off' && <p className={css.hint}>{view?.next === 'globe' ? t.globe.needs3d : t.noStage}</p>}
      </div>

      {view && phase === 'grab' && <Shouts view={view} room={room} />}
      {view && phase === 'countdown' && <Countdown endsAt={view.phase.endsAt} clock={clock} />}

      <div ref={foot} className={css.foot}>
        {view && me && dressing && lounge && (
          <Dress me={me} taken={new Set(view.seats.filter((s) => s.id !== me.id).map((s) => s.look.color))} onWear={room.dress} onClose={() => setDressing(false)} />
        )}
        {view && !dressing && phase === 'lobby' && <LobbyPanel view={view} room={room} onDress={() => setDressing(true)} />}
        {view && phase === 'answer' && <AnswerPanel key={view.phase.startedAt} view={view} room={room} />}
        {view && phase === 'grab' && <SpellPad view={view} spell={spell} onSpin={(dx, dy) => stage.current?.planet?.spin(dx, dy)} onStar={() => stage.current?.planet?.faceStar()} />}
        {view && phase === 'count' && <CountPanel view={view} clock={clock} />}
        {view && phase === 'reveal' && <CrowdNote view={view} />}
        {view && phase === 'standings' && <Standings view={view} />}
        {view && !dressing && phase === 'finale' && <FinalePanel view={view} room={room} onShare={share} />}
      </div>

      {toast && <p className={css.toast} role="status">{toast}</p>}
      {status === 'joining' && !view && <div className={css.wait} role="status">{t.loading}</div>}
      {status === 'lost' && <div className={css.wait} role="status"><b>{t.lost}</b>{t.lostHint}</div>}
      {status === 'full' && <Blocker title={t.full} text={t.fullHint} action={t.newRoom} onAction={() => void room.goTo('')} />}
      {status === 'moved' && <Blocker title={t.moved} action={t.playHere} onAction={() => void room.goTo(view?.code ?? '')} />}
    </div>
  );
}

function Countdown({ endsAt, clock }: { endsAt: number | null; clock: () => number }) {
  const n = useSecondsLeft(endsAt, clock);
  useEffect(() => {
    if (n !== null && n > 0 && n <= 3) sfx.count(n);
  }, [n]);
  return n !== null && n > 0 && n <= 3 ? <div key={n} className={css.number} role="status">{n}</div> : null;
}

function Blocker({ title, text, action, onAction }: { title: string; text?: string; action: string; onAction: () => void }) {
  return (
    <div className={css.block} role="alertdialog" aria-label={title}>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      <button type="button" className={css.big} onClick={onAction}>{action}</button>
    </div>
  );
}
