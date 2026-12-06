import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Perk } from "@/lib/wordTowerV2/rush/types";
import { PerkDraft } from "../PerkDraft";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const t = (key: string) => key;

const PERKS: Perk[] = [
  { id: "wideLoad", rarity: "common", glyph: "wide", mods: { widthMul: 1.15 } },
  { id: "goldRush", rarity: "rare", glyph: "gold", mods: { goldChanceMul: 2 } },
  { id: "momentum", rarity: "epic", glyph: "momentum", mods: { comboGainMul: 1.5 } },
];

const renderDraft = () => {
  const onPick = vi.fn();
  render(<PerkDraft t={t} perks={PERKS} onPick={onPick} floor={10} reducedMotion />);
  return onPick;
};

describe("PerkDraft choose for me", () => {
  it("given the draft is open, when the player taps choose for me, then one offered perk is picked", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const onPick = renderDraft();
    fireEvent.click(screen.getByTestId("perk-draft-choose-for-me"));
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(PERKS.map((p) => p.id)).toContain(onPick.mock.calls[0][0]);
  });

  it("given the draft is open, when Escape is pressed, then it picks for the player instead of leaving the run stuck", () => {
    const onPick = renderDraft();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it("given a pick is made, when choose for me is tapped as well, then the perk is only picked once", () => {
    const onPick = renderDraft();
    fireEvent.keyDown(window, { key: "1" });
    fireEvent.click(screen.getByTestId("perk-draft-choose-for-me"));
    expect(onPick).toHaveBeenCalledTimes(1);
  });
});
