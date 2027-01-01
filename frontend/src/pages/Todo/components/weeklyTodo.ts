export const DND_TODO_MIME = "application/x-grit-todo-id";

export const WEEKDAY_KO = ["월", "화", "수", "목", "금", "토", "일"] as const;

export function weekdayIndexMondayFirst(day: Date): number {
  return (day.getDay() + 6) % 7;
}

export function weeklyDayPanelClass(isToday: boolean): string {
  return `overflow-hidden rounded-2xl ${isToday ? "bg-green-normal/12" : "bg-white/[0.045]"}`;
}

export function weeklyAddButtonClass(isToday: boolean): string {
  const shell =
    "flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-bodyMd text-white/45 outline-none transition-[opacity,background-color,color] duration-200 hover:bg-white/5 hover:text-green-normal focus-visible:opacity-100 focus-visible:ring-1 focus-visible:ring-green-normal/60";
  return isToday
    ? shell
    : `${shell} opacity-0 group-hover/day:opacity-100 pointer-coarse:opacity-100`;
}

export function startOfWeekMonday(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatMonthHeading(weekStart: Date): string {
  const weekEnd = addDays(weekStart, 6);
  const sameMonth =
    weekStart.getFullYear() === weekEnd.getFullYear() &&
    weekStart.getMonth() === weekEnd.getMonth();
  if (sameMonth) {
    return weekStart.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
    });
  }
  if (weekStart.getFullYear() !== weekEnd.getFullYear()) {
    return `${weekStart.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
    })} – ${weekEnd.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
    })}`;
  }
  const y = weekStart.getFullYear();
  return `${y}년 ${weekStart.toLocaleDateString("ko-KR", { month: "long" })} – ${weekEnd.toLocaleDateString("ko-KR", { month: "long" })}`;
}
