import { useId, useState, type ReactNode } from "react";
import CircularProgress from "./CircularProgress";
import CustomCheckbox from "@/components/Checkbox";
import { ChevronDown, Pencil, Plus } from "lucide-react";
import type { TodoItem } from "@/types/todo";

interface TodoListProps {
  title: string;
  items: TodoItem[];
  totalCount: number;
  doneCount: number;
  defaultOpen?: boolean;
  canToggle?: boolean;
  onToggleItem?: (id: number, nextDone: boolean) => void;
  canAdd?: boolean;
  onStartAdd?: () => void;
  addRow?: ReactNode;
  editingItemId?: number | null;
  editRow?: ReactNode;
  onEditItem?: (id: number) => void;
  badgePrefix?: string;
}

export default function TodoList({
  title,
  items,
  totalCount,
  doneCount,
  defaultOpen = false,
  canToggle = false,
  onToggleItem,
  canAdd = false,
  onStartAdd,
  addRow,
  editingItemId,
  editRow,
  onEditItem,
  badgePrefix = "",
}: TodoListProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  const progress =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);
  const handleToggleItem = (id: number, nextDone: boolean) => {
    if (!canToggle || !onToggleItem) return;
    onToggleItem(id, nextDone);
  };

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-xl bg-[#f6f7f6]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex w-full cursor-pointer select-none items-center gap-3 rounded-xl px-4 py-3 text-left outline-none transition-colors hover:bg-green-darkest/[0.03] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-semidark"
      >
        <CircularProgress value={progress} />
        <span className="min-w-0 flex-1 truncate text-bodyLg font-semibold text-green-darkest">
          {title}
        </span>
        <span className="shrink-0 text-bodySm tabular-nums text-gray-semidark/70">
          {totalCount === 0 ? "할 일 없음" : `${doneCount}/${totalCount}`}
        </span>
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          className={`shrink-0 text-green-dark/60 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id={contentId}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col px-2 pb-2">
            {items.length === 0 && !canAdd && (
              <p className="select-none py-3 text-center text-bodySm text-gray-semidark">
                아직 등록된 할 일이 없어요.
              </p>
            )}
            {items.map((item) =>
              item.id === editingItemId && editRow ? (
                <div key={item.id}>{editRow}</div>
              ) : (
                <div
                  key={item.id}
                  className="group/row flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors hover:bg-green-darkest/[0.04]"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <CustomCheckbox
                      checked={item.done}
                      onChange={(nextDone) =>
                        handleToggleItem(item.id, nextDone)
                      }
                      disabled={!canToggle}
                      label={item.label}
                      ariaLabel={
                        canToggle
                          ? `${item.label} ${item.done ? "완료 해제" : "완료"}`
                          : item.label
                      }
                    />
                    {canToggle && onEditItem && (
                      <button
                        type="button"
                        onClick={() => onEditItem(item.id)}
                        aria-label={`${item.label} 수정`}
                        title="수정"
                        className="grid h-[22px] w-[22px] shrink-0 cursor-pointer place-items-center rounded text-green-semidark opacity-0 transition hover:bg-green-semidark/15 focus-visible:opacity-100 group-hover/row:opacity-100 pointer-coarse:opacity-100"
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                  </div>
                  {item.badgeText && item.badgeText !== "태그 없음" && (
                    <span
                      className={`max-w-[35%] shrink-0 pt-0.5 text-bodySm [overflow-wrap:anywhere] ${item.done ? "opacity-45" : ""} ${
                        item.badgeTone === "urgent"
                          ? "font-medium text-tomato"
                          : "text-green-semidark/85"
                      }`}
                    >
                      {badgePrefix}
                      {item.badgeText}
                    </span>
                  )}
                </div>
              ),
            )}
            {canAdd &&
              (addRow ?? (
                <button
                  type="button"
                  onClick={onStartAdd}
                  className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-bodyMd font-medium text-green-semidark outline-none transition-colors hover:bg-green-semidark/10 focus-visible:bg-green-semidark/10"
                >
                  <span className="grid w-5 place-items-center">
                    <Plus size={17} strokeWidth={2} />
                  </span>
                  할 일 추가
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
