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

export function readStatus(attributes: Record<string, string>) {
  return getStatus(attributes[STATUS_KEY])?.code ?? "";
}
