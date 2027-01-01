import type { Reaction } from "@/apis/domains/livekit/type";

export type RoomPopup = "emoji" | "status" | "pomodoro" | null;

export interface EmojiModalProps {
  open: boolean;
  reactions?: Reaction[];
  onSelect?: (reaction: Reaction) => void;
  onClose?: () => void;
}
