"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import { REINFORCEMENTS } from "@/shared/td/config";
import type { ReinforcementKind } from "@/shared/td/types";
import { tdArt } from "./stage/tdTextures";
import type { LessonWord } from "./tdQuestion";
import styles from "./td.module.css";

const ICON: Record<ReinforcementKind, string> = {
  meteor: "meteor",
  knights: "knights",
  freeze: "ice-shard",
  gold: "coin",
};
const TILE: Record<ReinforcementKind, string> = {
  meteor: "bg-neo-orange",
  knights: "bg-neo-cyan",
  freeze: "bg-neo-white",
  gold: "bg-neo-yellow",
};

export type CardState =
  | {
      step: "ask";
      word: number;
      answer: LessonWord;
      choices: string[];
      wrong: string | null;
      reveal: boolean;
    }
  | { step: "choose" };

interface Props {
  card: CardState | null;
  onPick: (choice: string) => void;
  onReinforce: (kind: ReinforcementKind) => void;
}

const shell =
  "w-full max-w-sm rounded-neo border-[3px] border-neo-black bg-neo-cream p-3 text-neo-black shadow-hard-lg";

const BLANK: Extract<CardState, { step: 'ask' }> = {
  step: "ask",
  word: -1,
  answer: { word: "", meaning: "" },
  choices: ["", "", ""],
  wrong: null,
  reveal: false,
};

/**
 * The rune strike: the player called it, the game crawls in slow motion behind this card.
 * Both steps stay mounted (empty and inert) between strikes, so opening it or answering mounts nothing.
 */
export function TdWordCard({ card: shown, onPick, onReinforce }: Props) {
  const { t } = useLanguage();
  const choosing = shown?.step === "choose";
  const card = shown && shown.step === "ask" ? shown : BLANK;
  const reinforcements = (
    <div
      className={cn(shell, choosing && styles.cardIn)}
      hidden={!choosing}
      role="dialog"
      aria-label={t("wordSiegeTd.correct")}
      data-testid="td-reinforce"
    >
      <p className="mb-2 text-center font-neo-display text-lg font-black uppercase">
        {t("wordSiegeTd.correct")}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {REINFORCEMENTS.map((kind, i) => (
          <button
            key={kind}
            type="button"
            onClick={() => onReinforce(kind)}
            data-testid={`td-reinforce-${kind}`}
            style={{ animationDelay: `${80 + i * 60}ms` }}
            className={cn(
              "flex items-center gap-2 rounded-neo border-[3px] border-neo-black p-1.5 text-start shadow-hard-sm active:translate-y-0.5 active:shadow-none",
              TILE[kind],
              choosing && styles.popIn,
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tdArt(ICON[kind])}
              alt=""
              className="size-10 shrink-0 object-contain"
            />
            <span className="min-w-0">
              <span className="block font-neo-display text-base font-black leading-tight text-neo-black">
                {t(`wordSiegeTd.reinforce.${kind}.name`)}
              </span>
              <span className="block text-[11px] font-bold leading-tight text-neo-black/80">
                {t(`wordSiegeTd.reinforce.${kind}.blurb`)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <>
      {reinforcements}
      <div
        className={shell}
        hidden={choosing}
        role="dialog"
        aria-label={t("wordSiegeTd.question")}
        data-testid="td-word-card"
      >
        <p className="font-neo-display text-xs font-black uppercase text-neo-black/70">
          {t("wordSiegeTd.strikeQuestion")}
        </p>
        <p
          className="my-2 rounded-lg border-2 border-neo-black bg-neo-white p-2 text-center text-lg font-bold"
          dir="auto"
          data-testid="td-meaning"
        >
          {card.answer.meaning}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {card.choices.map((choice, i) => {
            const isAnswer = card.reveal && choice === card.answer.word;
            const isWrong = card.wrong === choice;
            return (
              <button
                key={i}
                type="button"
                disabled={card.reveal}
                onClick={() => onPick(choice)}
                dir="auto"
                className={cn(
                  "min-h-12 break-words rounded-neo border-[3px] border-neo-black px-1 font-neo-display text-base font-black text-neo-black shadow-hard-sm active:translate-y-0.5 active:shadow-none",
                  isAnswer
                    ? cn("bg-neo-lime", styles.right)
                    : isWrong
                      ? cn("bg-neo-pink", styles.wrong)
                      : "bg-neo-cyan",
                )}
              >
                {choice}
              </button>
            );
          })}
        </div>
        {card.reveal && (
          <p className="mt-2 text-center text-sm font-black" role="status">
            {t("wordSiegeTd.wrong", { word: card.answer.word })}
          </p>
        )}
      </div>
    </>
  );
}
