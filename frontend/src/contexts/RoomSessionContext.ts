import { createContext } from "react";

// 다른 탭의 참여 기록과 구분되는, 현재 탭에 연결된 방
export const RoomSessionContext = createContext<{
  groupCode: string;
  leave: () => void;
} | null>(null);
