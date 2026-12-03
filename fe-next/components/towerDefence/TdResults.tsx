"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { WAVE_COUNT } from "@/shared/td/config";
import { weakestLine, type TierId } from "@/shared/td/score";
import { tdArt } from "./stage/tdTextures";
import { nextVariant } from "./stage/tdMotion";
import type { TdSoundName } from "./tdSfxPlan";
import type { TdResult } from "./useTdResult";
import styles from "./tdResults.module.css";

const TIER_STYLE: Record<
  TierId,
  { card: string; ink: string; sound: TdSoundName; variants: string[] }
> = {
  bronze: {
    card: "bg-neo-cream",
    ink: "text-neo-orange",
    sound: "success",
    variants: [styles.riseIn!, styles.dropIn!],
  },
  silver: {
    card: "bg-neo-cyan",
    ink: "text-neo-black",
    sound: "upgrade",
    variants: [styles.popIn!, styles.swingIn!],
  },
  gold: {
    card: "bg-neo-yellow",
    ink: "text-neo-black",
    sound: "combo",
    variants: [styles.stampIn!, styles.spinIn!],
  },
  legend: {
    card: "bg-neo-pink",
    ink: "text-neo-white",
    sound: "win",
    variants: [styles.slamIn!, styles.warpIn!, styles.stampIn!],
  },
};
const lastVariant: Partial<Record<TierId, number>> = {};
const COUNT_MS = 1500;

function useCountUp(target: number, reduced: boolean, onTick: () => void) {
  const [n, setN] = useState(reduced ? target : 0);
  const tick = useRef(onTick);
  tick.current = onTick;
  useEffect(() => {
    if (reduced) {
      setN(target);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    let last = 0;
    const frame = (now: number) => {
      const k = Math.min(1, (now - start) / COUNT_MS);
      const eased = 1 - (1 - k) ** 3;
      setN(Math.round(target * eased));
      if (now - last > 90 && k < 1) {
        last = now;
        tick.current();
      }
      if (k < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);
  return n;
}

interface Props {
  result: TdResult;
  reduced: boolean;
  play: (name: TdSoundName, gapMs?: number, volume?: number) => void;
  onAgain: () => void;
  onClose: () => void;
}

/** The run's score: a count-up, what earned it, a rank tier with its own look and sound, and this device's board. */
export function TdResults({ result, reduced, play, onAgain, onClose }: Props) {
  const { t, language } = useLanguage();
  const { score, board, advice } = result;
  const tier = TIER_STYLE[score.tier];
  const [variant] = useState(
    () =>
      (lastVariant[score.tier] = nextVariant(
        tier.variants.length,
        lastVariant[score.tier] ?? -1,
      )),
  );
  const entries = board.entries;
  const total = useCountUp(score.total, reduced, () => play("coin", 80, 0.25));
  const done = total === score.total;
  const lines = score.lines.filter((l) => l.points !== 0 || l.id === "waves");
  const improve = useMemo(() => weakestLine(score), [score]);
  const date = useMemo(
    () => new Intl.DateTimeFormat(language, { month: "short", day: "numeric" }),
    [language],
  );

  useEffect(() => {
    if (!done) return;
    play(tier.sound);
    if (board.best && score.total > 0)
      window.setTimeout(() => play("win", 0, 0.6), 450);
  }, [done, tier.sound, board.best, score.total, play]);

  return (
    <div
      className="absolute inset-0 z-20 overflow-y-auto bg-neo-abyss/80 px-3 pt-3"
      data-testid="td-results"
      data-tier={score.tier}
    >
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-md flex-col items-center gap-2 rounded-neo border-[3px] border-neo-black p-4 text-center text-neo-black shadow-hard-lg",
          tier.card,
          tier.variants[variant],
        )}
      >
        {(score.tier === "gold" || score.tier === "legend") && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 overflow-hidden rounded-neo",
              styles.rays,
            )}
          />
        )}
        <p
          className={cn(
            "relative font-neo-display text-2xl font-black uppercase leading-none",
            score.won ? "text-neo-black" : "text-neo-red",
            !score.won && styles.crack,
          )}
        >
          {t(score.won ? "wordSiegeTd.won" : "wordSiegeTd.lost")}
        </p>
        {advice && (
          <p
            className="relative text-sm font-bold"
            data-testid="td-defeat-reason"
          >
            {advice.reason.kind === "boss"
              ? t("wordSiegeTd.results.reasonBoss", {
                  name: t(`wordSiegeTd.enemies.${advice.reason.boss}`),
                })
              : t("wordSiegeTd.results.reasonLeaks")}
          </p>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tdArt(`tier-${score.tier}`)}
          alt=""
          className={cn(
            "relative h-24 w-auto drop-shadow-[0_6px_0_rgb(var(--neo-black)/0.35)]",
            done && styles.medal,
          )}
        />
        <p
          className={cn(
            "relative font-neo-display text-sm font-black uppercase",
            tier.ink,
          )}
        >
          {t(`wordSiegeTd.results.tiers.${score.tier}`)}
        </p>
        <p
          className="relative font-neo-display text-6xl font-black tabular-nums leading-none text-neo-black"
          data-testid="td-score"
          aria-label={`${t("wordSiegeTd.results.score")} ${score.total}`}
        >
          {total.toLocaleString(language)}
        </p>
        <p className="relative text-xs font-black uppercase text-neo-black/70">
          {t(`wordSiegeTd.difficulty.${score.difficulty}`)} ·{" "}
          {t("wordSiegeTd.wave", {
            n: score.won ? score.waves : score.waves + 1,
            total: WAVE_COUNT,
          })}
        </p>
        {board.best && done && score.total > 0 && (
          <span
            className={cn(
              "relative -rotate-6 rounded-neo border-[3px] border-neo-black bg-neo-lime px-3 py-1 font-neo-display text-xl font-black uppercase text-neo-black shadow-hard",
              styles.best,
            )}
            data-testid="td-new-best"
          >
            {t("wordSiegeTd.results.newBestFor", {
              difficulty: t(`wordSiegeTd.difficulty.${score.difficulty}`),
            })}
          </span>
        )}
        <ul
          className="relative w-full rounded-neo border-[3px] border-neo-black bg-neo-white p-2 text-start text-neo-black"
          data-testid="td-breakdown"
        >
          {lines.map((l, i) => (
            <li
              key={l.id}
              className={cn(
                "flex items-center justify-between gap-2 border-b border-neo-black/15 py-0.5 text-sm font-bold last:border-0",
                styles.line,
              )}
              style={{ animationDelay: reduced ? "0ms" : `${200 + i * 110}ms` }}
            >
              <span
                className={cn(
                  "min-w-0 truncate",
                  l.id === improve &&
                    "underline decoration-neo-pink decoration-[3px]",
                )}
              >
                {t(`wordSiegeTd.results.lines.${l.id}`)}
              </span>
              <span
                className={cn(
                  "font-neo-display font-black tabular-nums",
                  l.points < 0 ? "text-neo-red" : "text-neo-black",
                )}
              >
                {l.points > 0 ? "+" : ""}
                {l.points.toLocaleString(language)}
              </span>
            </li>
          ))}
        </ul>
        <p
          className="relative rounded-neo border-[3px] border-neo-black bg-neo-black px-2 py-1 text-sm font-bold text-neo-lime"
          data-testid="td-improve"
        >
          {advice
            ? t(`wordSiegeTd.results.tips.${advice.tip}`)
            : t(`wordSiegeTd.results.improve.${improve}`)}
        </p>
        <div
          className="relative w-full rounded-neo border-[3px] border-neo-black bg-neo-cream p-2 text-neo-black"
          data-testid="td-board"
        >
          <p className="mb-1 font-neo-display text-xs font-black uppercase">
            {t("wordSiegeTd.results.board")}
          </p>
          <ol className="flex flex-col gap-0.5">
            {entries.map((e, i) => {
              const first =
                i === 0 || entries[i - 1]!.difficulty !== e.difficulty;
              const rank =
                i - entries.findIndex((x) => x.difficulty === e.difficulty) + 1;
              return (
                <Fragment key={e.id}>
                  {first && (
                    <li
                      className="mt-1 text-start font-neo-display text-[11px] font-black uppercase text-neo-black/70 first:mt-0"
                      data-testid="td-board-group"
                    >
                      {t(`wordSiegeTd.difficulty.${e.difficulty}`)}
                    </li>
                  )}
                  <li
                    className={cn(
                      "grid grid-cols-[1.5rem_1fr_auto_auto] items-center gap-1.5 rounded-sm px-1 text-xs font-bold",
                      e.id === board.id && "bg-neo-lime ring-2 ring-neo-black",
                    )}
                    data-this-run={e.id === board.id || undefined}
                  >
                    <span className="font-neo-display font-black tabular-nums">
                      {rank}
                    </span>
                    <span className="flex min-w-0 items-center gap-1 truncate">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tdArt(`tier-${e.tier}`)}
                        alt={t(`wordSiegeTd.results.tiers.${e.tier}`)}
                        className="size-4 object-contain"
                      />
                      <span className="truncate">
                        {t("wordSiegeTd.results.waveShort", { n: e.wave })}
                      </span>
                    </span>
                    <span className="text-neo-black/60">
                      {date.format(e.at)}
                    </span>
                    <span className="text-end font-neo-display font-black tabular-nums">
                      {e.score.toLocaleString(language)}
                    </span>
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </div>
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex w-[calc(100%+2rem)] gap-2 rounded-b-neo border-t-[3px] border-neo-black bg-inherit px-4 pb-4 pt-2" data-testid="td-results-actions">
          <button
            type="button"
            onClick={onAgain}
            data-testid="td-play-again"
            className="min-h-12 flex-1 rounded-neo border-[3px] border-neo-black bg-neo-lime px-3 font-neo-display text-lg font-black uppercase text-neo-black shadow-hard active:translate-y-0.5 active:shadow-none"
          >
            {t("wordSiegeTd.playAgain")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-neo border-[3px] border-neo-black bg-neo-cream px-4 font-neo-display text-lg font-black uppercase text-neo-black shadow-hard active:translate-y-0.5 active:shadow-none"
          >
            {t("wordSiegeTd.close")}
          </button>
        </div>
      </div>
    </div>
  );
}
