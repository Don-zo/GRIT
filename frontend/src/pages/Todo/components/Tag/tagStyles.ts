export const tagChipShapeClass =
  "min-h-[22px] rounded-[11px] px-2 text-caption";

export function tagListTextClass(done: boolean): string {
  return `mt-1 block max-w-full truncate text-bodySm leading-4 ${done ? "text-white/25" : "text-green-normal/80"}`;
}

export const tagSelectLabel = "태그 선택";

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
    panel: "border border-white/[0.08] bg-[#31353f]",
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
    selectedChip: "bg-green-normal/12 text-green-normal",
    chipClearBtn: "text-white/60 hover:text-white focus-visible:ring-white/35",
    triggerPlaceholder:
      "text-green-normal ring-transparent bg-green-normal/12 hover:bg-green-normal/20",
  },
  light: {
    panel: "scroll-on-light border border-gray-normal bg-gray-light",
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
    triggerPlaceholder:
      "text-green-semidark ring-transparent bg-green-semidark/10 hover:bg-green-semidark/20",
  },
};
