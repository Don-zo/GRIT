export const tagTokens = {
  text: "text-white/75",
  bg: "bg-green-normal/12",
  bgDone: "bg-green-normal/8",
  placeholderRing: "ring-1 ring-inset ring-white/10",
  inputPlaceholder: "placeholder:text-white/50",
} as const;

export const tagChipShapeClass =
  "min-h-[22px] rounded-[11px] px-2 text-caption";

const tagFilledSurface = [tagTokens.bg, tagTokens.text].join(" ");

const tagDoneSurface = [tagTokens.bgDone, tagTokens.text].join(" ");

export function tagListChipClass(done: boolean): string {
  return [
    tagChipShapeClass,
    "inline-block min-w-0 max-w-full truncate leading-[22px]",
    done ? tagDoneSurface : tagFilledSurface,
  ].join(" ");
}

const tagEmptyDisplayChipClass = [
  tagChipShapeClass,
  "inline-flex max-w-full shrink-0 items-center text-left",
  tagTokens.text,
  tagTokens.placeholderRing,
].join(" ");

export const tagEmptyLabel = "태그 없음";

export function tagListEmptyChipClass(done: boolean): string {
  return [tagEmptyDisplayChipClass, done ? "opacity-55" : ""]
    .filter(Boolean)
    .join(" ");
}

export type TagPickerTone = "dark" | "light";

export const tagPickerTones: Record<
  TagPickerTone,
  {
    panel: string;
    inputField: string;
    hint: string;
    emptyText: string;
    rowHover: string;
    rowSelected: string;
    rowLabel: string;
    grip: string;
    gripStatic: string;
    deleteBtn: string;
    triggerFocus: string;
    selectedChip: string;
    chipClearBtn: string;
    triggerPlaceholder: string;
  }
> = {
  dark: {
    panel: "border border-white/5 bg-[#2A2F38]",
    inputField: "bg-white/5 text-white/75 placeholder:text-white/50",
    hint: "text-white/50",
    emptyText: "text-white/40",
    rowHover: "hover:bg-white/5",
    rowSelected: "bg-green-normal/12",
    rowLabel: "text-white/75",
    grip: "text-white/25",
    gripStatic: "text-white/15",
    deleteBtn: "text-white/45 hover:text-white/90 focus-visible:ring-white/35",
    triggerFocus: "focus-visible:ring-white/25",
    selectedChip: "bg-green-normal/12 text-white/75",
    chipClearBtn: "text-white/60 hover:text-white focus-visible:ring-white/35",
    triggerPlaceholder: "text-white/75 ring-white/10",
  },
  light: {
    panel: "border border-gray-normal bg-gray-light",
    inputField:
      "bg-gray-normal/60 text-green-darkest placeholder:text-gray-semidark",
    hint: "text-gray-semidark",
    emptyText: "text-gray-semidark",
    rowHover: "hover:bg-gray-normal/50",
    rowSelected: "bg-gray-normal",
    rowLabel: "text-green-darkest",
    grip: "text-gray-semidark/50",
    gripStatic: "text-gray-semidark/30",
    deleteBtn:
      "text-gray-semidark/70 hover:text-green-darkest focus-visible:ring-green-dark/30",
    triggerFocus: "focus-visible:ring-green-dark/30",
    selectedChip: "bg-green-normal/15 text-green-dark",
    chipClearBtn:
      "text-green-dark/60 hover:text-green-dark focus-visible:ring-green-dark/30",
    triggerPlaceholder: "text-gray-semidark ring-gray-semidark/30",
  },
};
