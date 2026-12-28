import { Coffee, Flame, Footprints, Headset, Moon, Phone, Toilet, Utensils } from "lucide-react";

export const STATUS_KEY = "grit.status";

export const STATUS_OPTIONS = [
  { code: "STUDYING", label: "열공 중", icon: Flame },
  { code: "RESTING", label: "휴식 중", icon: Coffee },
  { code: "RESTROOM", label: "화장실", icon: Toilet },
  { code: "EATING", label: "식사 중", icon: Utensils },
  { code: "IN_LECTURE", label: "강의 듣는 중", icon: Headset },
  { code: "ON_CALL", label: "통화 중", icon: Phone },
  { code: "AWAY", label: "자리 비움", icon: Footprints },
  { code: "NAPPING", label: "잠깐 낮잠", icon: Moon },
] as const;

export function getStatus(code: string) {
  return STATUS_OPTIONS.find((option) => option.code === code);
}

// LiveKit에는 기존 상태 코드 또는 "코드@복귀시각@시작시각"이 들어온다.
export function parseStatus(message: string) {
  const [code, end, start] = message.split("@");
  const startedAt = Number(start) > 0 ? Number(start) : undefined;
  const returnAt = Number(end) > 0 ? Number(end) : undefined;
  const returnMinutes = startedAt && returnAt && returnAt > startedAt
    ? Math.round((returnAt - startedAt) / 60_000)
    : undefined;
  return { code, startedAt, returnAt, returnMinutes };
}

export function timedStatus(code: string, startedAt: number, minutes?: number) {
  if (!code) return "";
  const returnAt = minutes ? startedAt + minutes * 60_000 : "";
  return `${code}@${returnAt}@${startedAt}`;
}

export function readStatus(attributes: Record<string, string>) {
  const message = attributes[STATUS_KEY] ?? "";
  return getStatus(parseStatus(message).code) ? message : "";
}

// 시작 시각이 없는 상태는 처음 관측한 시각부터 계산한다.
export function resolveRemoteStatus(message: string, previous: string, observedAt: number) {
  if (!message || parseStatus(message).startedAt) return message;
  const { code, returnAt } = parseStatus(message);
  const last = parseStatus(previous);
  const start = last.code === code && last.startedAt ? last.startedAt : observedAt;
  return `${code}@${returnAt ?? ""}@${start}`;
}
