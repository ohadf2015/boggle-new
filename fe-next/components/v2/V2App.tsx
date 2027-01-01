'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { blastIsDaily } from '@/lib/dailyModes';
import { stripEmoji } from '@/lib/share/stripEmoji';
import type { Beat, Reveal } from '@/shared/v2/rarest/types';
import type { DailyGame, GameId, V2Lang } from '@/shared/v2/types';
import { DailyFinale, DailyHead, DailyPanel, dailyName } from './hud/Daily';
import { Dress } from './hud/Dress';
import { BlastPad } from './hud/Blast';
import { FindPad, OnlyHead } from './hud/Classic';
import { FinaleHead, FinalePanel } from './hud/Finale';
import { Flash } from './hud/Prank';
import { CountPanel, GameSign, LandBand, Shouts, SpellPad } from './hud/Globe';
import { HuntPad, SecretHead, SecretRow } from './hud/Hunt';
import { LobbyPanel } from './hud/Lounge';
import { CrowdNote, RevealHud, Standings } from './hud/Results';
import { AnswerPanel, ClueSign, TimeBar } from './hud/Round';
import { RunBar } from './hud/Run';
import { Trail, WaveSign } from './hud/Trail';
import { Tags } from './hud/Tags';
import { Icon } from './hud/icons';
import { bestOf, percent, rarityLine } from './hud/summary';
import { useReveal } from './hud/useReveal';
import { useSecondsLeft } from './hud/useTimer';
import type { Dial } from './link/link';
import { drawBoard, drawCard, drawPhoto, drawMap, sharePicture } from './share';
import { RUSH_MS } from '@/shared/v2/timing';
import { playMusic, trackFor } from './music';
import { closeSound, isMuted, restSound, setMuted, sfx, wakeSound } from './sound';
import type { Spelling } from './stage/planet/Finger';
import { hasWebGL } from './stage/webgl';
import type { Stage } from './stage/Stage';
import { StringsContext, fill, loadStrings, type V2Strings } from './strings';
import { usePlayLog } from './playLog';
import { useRoom } from './useRoom';
import css from './v2.module.css';

export interface V2AppProps {
  locale: string;
  /** Room code from the link, if any. */
  code: string;
  /** Play today's daily game instead of opening a room. */
  daily?: DailyGame;
  /** A room of my own opens with this game picked. */
  game?: GameId;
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

function Game({ locale, code, daily, game, dial, onExit, t }: V2AppProps & { t: V2Strings }) {
  const lang: V2Lang = locale === 'he' ? 'he' : 'en';
  const room = useRoom(dial, useMemo(() => ({ code, daily, game, lang, names: t.names }), [code, daily, game, lang, t]));
  const { view, status, clock, act, onFx } = room;
  usePlayLog(view);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const [stageState, setStageState] = useState<'loading' | 'on' | 'off'>('loading');
  const [dressing, setDressing] = useState(false);
  const [quiet, setQuiet] = useState(isMuted);
  const [toast, setToast] = useState('');
  const [photo, setPhoto] = useState<{ cv: HTMLCanvasElement; url: string } | null>(null);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);
  const [spell, setSpell] = useState<Spelling>(NOTHING);

  /* ---------- the 3D island ---------- */
  useEffect(() => {
    if (!hasWebGL()) { setStageState('off'); return; }
    let gone = false;
    const load = () => import('./stage/Stage');
    // One bad moment on a train should not cost the whole 3D world.
    void load().catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(load)).then(({ Stage: Make }) => {
      if (gone || !canvas.current || !tags.current || !root.current) return;
      const font = getComputedStyle(root.current).getPropertyValue('--v2-display').trim() || 'system-ui, sans-serif';
      stage.current = new Make(canvas.current, tags.current, font, {
        onFloor: (x, z) => { stage.current?.walkMe(x, z); void act({ t: 'move', x, z }); },
        onLetter: (id) => void act({ t: 'grab', id }),
        onTrace: (path) => act({ t: 'trace', path }).then((r) => r.ok && !!r.word),
        onSwipe: (path) => act({ t: 'swipe', path }).then((r) => (r.ok ? null : r.why)),
        onFeel: (ids) => act({ t: 'feel', ids }).then((r) => r.ok && !!r.word),
        onPop: (ids) => act({ t: 'pop', ids }).then((r) => (r.ok ? null : r.why)),
        onSpell: setSpell,
        onAim: (seat) => { sfx.boop(); void act({ t: 'aim', seat }); },
        onPhoto: (cv) => cv.toBlob((b) => b && setPhoto({ cv, url: URL.createObjectURL(b) }), 'image/jpeg', 0.86),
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

  // Word Hunt fills the same place in the day: nobody loses the streak to a phone without 3D or a network that blocks the game.
  const instead = daily === 'run' && blastIsDaily(locale) ? { href: `/${locale}/daily/word-hunt`, label: t.daily.hunt } : null;
  useEffect(() => {
    if (stageState === 'off' && daily === 'run' && view?.daily && view.daily.state !== 'loading' && !view.daily.mine && blastIsDaily(locale)) window.location.replace(`/${locale}/daily/word-hunt`);
  }, [stageState, daily, view, locale]);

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
    const rest = () => restSound(document.hidden);
    document.addEventListener('visibilitychange', rest);
    return () => {
      document.removeEventListener('visibilitychange', rest);
      window.removeEventListener('pointerdown', wakeSound);
      window.removeEventListener('keydown', wakeSound);
      closeSound();
    };
  }, []);
  const phase = view?.phase.name;
  const racing = phase === 'grab' || phase === 'blast' || phase === 'find' || phase === 'hunt';
  const run = phase === 'blast' ? view?.blast?.run : null;
  const lounge = phase === 'lobby' || phase === 'finale';
  const me = view?.seats.find((s) => s.id === view.you);
  const track = view && trackFor(view);
  const rushAt = racing && view?.phase.endsAt && !view.blast?.run && !view.hunt ? view.phase.endsAt - RUSH_MS : null;
  useEffect(() => {
    if (track) playMusic(track, rushAt === null ? undefined : rushAt - clock());
  }, [track, rushAt, clock]);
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
    setPhoto(null);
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
    else if (roomLang && roomLang !== locale) setToast(fill(t.otherLang, { lang: t.langs[roomLang] }));
    // Said once per room, not on every change in it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.reopened, view?.code]);

  const link = () => {
    const url = new URL(window.location.href);
    url.search = view?.daily ? `?daily=${view.daily.game}` : view ? `?r=${view.code}` : '';
    url.hash = '';
    return url.toString();
  };
  const invite = async () => {
    try {
      if (navigator.share) await navigator.share({ title: stripEmoji(t.title), text: stripEmoji(t.inviteText), url: link() });
      else await navigator.clipboard.writeText(link()).then(() => setToast(t.copied), () => setToast(link()));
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
    const found = view.classic?.finale?.best[view.you];
    if (found?.word) {
      const board = drawBoard({ word: found.word, path: found.path, letters: view.classic!.letters, only: found.only, font, rtl: view.lang === 'he', t });
      return void (await sharePicture(board, fill(found.only ? t.classic.shareOnly : t.classic.shareText, { word: found.word }), link(), 'lexiclash-classic.png'));
    }
    const dug = view.hunt?.finale?.best[view.you];
    if (dug?.word) {
      const n = Math.max(1, Math.round((dug.ms ?? 0) / 1000));
      const board = drawBoard({ ...dug, only: false, look: { title: dug.ms === null ? t.award.longest : t.hunt.shareTitle, line: t.hunt.shareLine, back: '#1c3f86', rim: '#a8683c', bed: '#c99a63', lit: '#ffc93c' }, font, rtl: view.lang === 'he', t });
      return void (await sharePicture(board, fill(dug.ms === null ? t.classic.shareText : t.hunt.shareText, { word: dug.word, n }), link(), 'lexiclash-word-hunt.png'));
    }
    const best = view.rarest?.finale?.best[view.you];
    const pop = view.blast?.finale && bestOf(t, view, view.you);
    if (!best && !pop) return;
    const card = drawCard({
      ...(best ? { word: best.word, n: best.n, clue: best.clue, line: rarityLine(t, best.n) } : { word: pop!.word, clue: '', line: pop!.line }), t, rtl: view.lang === 'he',
      portrait: stage.current?.portrait(view.you, 720) ?? null,
      font,
    });
    await sharePicture(card, best ? fill(t.shareText, { word: best.word, rarity: rarityLine(t, best.n) }) : fill(t.blast.shareText, { word: pop!.word }), link(), best ? 'lexiclash-rarest-word.png' : 'lexiclash-blast-arena.png');
  };

  const sharePhoto = async () => {
    if (!photo || !view?.prank || !root.current) return;
    const name = (id: string) => view.seats.find((s) => s.id === id)?.name ?? '';
    const font = getComputedStyle(root.current).getPropertyValue('--v2-display').trim() || 'system-ui, sans-serif';
    const card = drawPhoto(photo.cv, { caption: fill(t.prank.caption, { name: name(view.prank.on), last: name(view.prank.by) }), font, rtl: view.lang === 'he', t });
    await sharePicture(card, t.prank.shareText, link(), 'lexiclash-photo.png');
  };

  if (status === 'refused') return <Blocker title={t.closed} action={t.exit} onAction={onExit} />;
  return (
    <div ref={root} className={css.root} data-phase={phase ?? 'lobby'}>
      <canvas ref={canvas} className={css.stage} aria-hidden="true" />
      <div ref={tags} className={css.tags}>{view && <Tags view={view} show={show} />}</div>

      <div ref={head} className={css.head}>
        <div className={css.bar}>
          <button type="button" className={css.ico} aria-label={t.exit} onClick={() => { void sfx.del(); onExit(); }}><Icon name="back" /></button>
          {run ? !run.offer && <Trail waves={run.waves} wave={run.wave} stars={run.stars} /> : view && (phase === 'answer' || racing) ? <TimeBar view={view} room={room} /> : (
            view?.daily ? <span className={css.dayName}>{phase !== 'finale' && dailyName(t, view.daily.game)}</span> : view && <button type="button" className={css.invite} onClick={() => void invite()}><Icon name="share" /><span>{t.invite}</span><b dir="ltr">{view.code}</b></button>
          )}
          <button type="button" className={css.ico} aria-label={quiet ? t.soundOn : t.soundOff} aria-pressed={quiet} onClick={() => { setMuted(!quiet); setQuiet(!quiet); }}><Icon name={quiet ? 'mute' : 'sound'} /></button>
        </div>
        {run && (run.offer ? <WaveSign run={run} /> : <RunBar run={run} />)}
        {view && phase === 'lobby' && <p className={css.beta}><b>{t.beta}</b>{t.betaHint}</p>}
        {view && (phase === 'clue' || phase === 'answer') && <ClueSign view={view} />}
        {view && phase === 'countdown' && <GameSign view={view} />}
        {view && (racing || phase === 'only' || phase === 'dig') && <LandBand view={view} />}
        {view && phase === 'hunt' && <SecretRow view={view} />}
        {view && phase === 'dig' && <SecretHead view={view} clock={clock} />}
        {view && phase === 'only' && <OnlyHead view={view} clock={clock} />}
        {view && phase === 'reveal' && <RevealHud view={view} show={show} />}
        {view && phase === 'finale' && (view.daily ? <DailyHead view={view} /> : <FinaleHead view={view} room={room} />)}
        {stageState === 'off' && <p className={css.hint}>{view && view.next !== 'rarest' ? fill(t.needs3d, { game: t.games[view.next], other: t.games.rarest }) : t.noStage}</p>}
      </div>

      {view && racing && <Shouts view={view} room={room} />}
      {view && phase === 'countdown' && <Countdown endsAt={view.phase.endsAt} clock={clock} />}

      <div ref={foot} className={css.foot}>
        {view && me && dressing && lounge && (
          <Dress me={me} taken={new Set(view.seats.filter((s) => s.id !== me.id).map((s) => s.look.color))} onWear={room.dress} onClose={() => setDressing(false)} />
        )}
        {view?.daily && !dressing && phase === 'lobby' && <DailyPanel view={view} room={room} locale={locale} onDress={() => setDressing(true)} />}
        {view && !view.daily && !dressing && phase === 'lobby' && <LobbyPanel view={view} room={room} onDress={() => setDressing(true)} />}
        {view && phase === 'answer' && <AnswerPanel key={view.phase.startedAt} view={view} room={room} />}
        {view && phase === 'grab' && <SpellPad view={view} spell={spell} onSteer={(x, y) => stage.current?.planet?.steer(x, y)} onKey={(k) => stage.current?.planet?.key(k)} onFace={(tile) => stage.current?.planet?.face(tile)} clock={clock} />}
        {view && phase === 'blast' && <BlastPad view={view} room={room} spell={spell} onKey={(k) => stage.current?.board?.key(k)} />}
        {view && phase === 'find' && <FindPad view={view} room={room} spell={spell} onKey={(k) => stage.current?.board?.key(k)} onTurn={() => stage.current?.classic?.turn()} />}
        {view && phase === 'hunt' && <HuntPad view={view} spell={spell} onKey={(k) => stage.current?.board?.key(k)} clock={clock} />}
        {view && phase === 'count' && <CountPanel view={view} clock={clock} />}
        {view && phase === 'reveal' && <CrowdNote view={view} />}
        {view && phase === 'standings' && <Standings view={view} />}
        {view?.daily && phase === 'finale' && <DailyFinale view={view} locale={locale} onShare={share} />}
        {view && !view.daily && !dressing && phase === 'finale' && <FinalePanel view={view} room={room} onShare={share} photo={photo?.url ?? null} onSharePhoto={sharePhoto} />}
      </div>

      {photo && <Flash on={photo.url} />}
      {toast && <p className={css.toast} role="status">{toast}</p>}
      {status === 'joining' && !view && <div className={css.wait} role="status">{t.loading}</div>}
      {status === 'lost' && <div className={css.wait} role="status"><b>{t.lost}</b>{t.lostHint}</div>}
      {status === 'busy' && <Blocker title={t.busy} text={t.busyHint} action={t.retry} onAction={room.retry} link={instead} />}
      {status === 'stuck' && <Blocker title={t.stuck} text={t.stuckHint} action={t.retry} onAction={room.retry} link={instead} />}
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

function Blocker({ title, text, action, onAction, link }: { title: string; text?: string; action: string; onAction: () => void; link?: { href: string; label: string } | null }) {
  return (
    <div className={css.block} role="alertdialog" aria-label={title}>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      <button type="button" className={css.big} onClick={onAction}>{action}</button>
      {link && <a className={css.link} href={link.href}>{link.label}</a>}
    </div>
  );
}
