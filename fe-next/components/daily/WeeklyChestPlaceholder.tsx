/** Same footprint as the loaded WeeklyChestCard, so the card never shoves the hub when it arrives. */
export function WeeklyChestPlaceholder() {
  return (
    <div
      data-testid="weekly-chest-placeholder"
      aria-hidden="true"
      className="w-full h-[196px] rounded-neo-xl border-[3px] border-neo-black bg-neo-navy-light shadow-hard skeleton"
    />
  );
}

export default WeeklyChestPlaceholder;
