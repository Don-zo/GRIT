import { ChevronLeft, ChevronRight, LoaderCircle, Plus, XCircle } from "lucide-react";
import DayTodoScrollList from "./DayTodoScrollList";
import TodoComposeBlock from "./TodoComposeBlock";
import TodoRow from "./TodoRow";
import type { Category, TodoItem, TodoQuickAddConfig } from "./types";
import {
  gridColsClassForCount,
  type TodoWeekColumnCount,
} from "./todoWeekLayout";
import {
  DND_TODO_MIME,
  WEEKDAY_KO,
  isSameCalendarDay,
  toDateKey,
  weekdayIndexMondayFirst,
  weeklyAddButtonClass,
  weeklyDayPanelClass,
} from "./weeklyTodo";

type TodoWeekHeaderProps = {
  monthHeading: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onGoToday: () => void;
  fetchStatus?: "idle" | "loading" | "error";
  navUnit?: "week" | "day";
};

export function TodoWeekHeader({
  monthHeading,
  onPrevWeek,
  onNextWeek,
  onGoToday,
  fetchStatus = "idle",
  navUnit = "week",
}: TodoWeekHeaderProps) {
  const navUnitLabel = navUnit === "day" ? "날" : "주";
  return (
    <div className="z-30 shrink-0 bg-gray-darkest pb-3 pt-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {monthHeading.split(/(\d+년)/).map((part, index) =>
              /년$/.test(part) ? (
                <span key={index} className="font-medium text-white/40">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </h2>
          {fetchStatus === "loading" ? (
            <LoaderCircle
              className="h-5 w-5 animate-spin text-white/75"
              aria-label="투두 로딩 중"
            />
          ) : null}
          {fetchStatus === "error" ? (
            <XCircle className="h-5 w-5 text-red-400" aria-label="투두 로딩 실패" />
          ) : null}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPrevWeek}
            className="cursor-pointer rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label={`이전 ${navUnitLabel}`}
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={onGoToday}
            className="cursor-pointer rounded-full bg-white/[0.07] px-4 py-1.5 text-bodyMd font-medium text-white/85 transition hover:bg-white/[0.12] hover:text-white"
          >
            오늘
          </button>
          <button
            type="button"
            onClick={onNextWeek}
            className="cursor-pointer rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label={`다음 ${navUnitLabel}`}
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

type TodoWeekGridProps = {
  weekDays: Date[];
  columnCount: TodoWeekColumnCount;
  today: Date;
  todos: TodoItem[];
  categories: Category[];
  dragOverDateKey: string | null;
  setDragOverDateKey: (key: string | null) => void;
  onMoveTodoToDate: (id: string, dueDate: string) => void;
  onAddTodoForDate?: (dueDate: string) => void;
  quickAdd: TodoQuickAddConfig;
  editingTodoId: string | null;
  onEditTodo: (todo: TodoItem) => void;
  onDeleteTodo: (id: string) => void;
  onToggleComplete: (id: string) => void;
  categoryLabelForTodo: (todo: TodoItem) => string;
  onDragEndClear: () => void;
  onUpdateTodo: (
    id: string,
    item: { title: string; dueDate: string; categoryId: string },
  ) => void;
  onCancelEdit: () => void;
};

function compareTodoDisplayOrder(a: TodoItem, b: TodoItem): number {
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }

  const aCategoryOrderNull = a.categorySortOrder == null ? 1 : 0;
  const bCategoryOrderNull = b.categorySortOrder == null ? 1 : 0;
  if (aCategoryOrderNull !== bCategoryOrderNull) {
    return aCategoryOrderNull - bCategoryOrderNull;
  }

  const aCategoryOrder = a.categorySortOrder ?? 0;
  const bCategoryOrder = b.categorySortOrder ?? 0;
  if (aCategoryOrder !== bCategoryOrder) {
    return aCategoryOrder - bCategoryOrder;
  }

  const byTitle = a.title.localeCompare(b.title, "ko");
  if (byTitle !== 0) {
    return byTitle;
  }

  const aId = Number(a.id);
  const bId = Number(b.id);
  if (Number.isFinite(aId) && Number.isFinite(bId)) {
    return aId - bId;
  }
  return a.id.localeCompare(b.id);
}

export default function TodoWeekGrid({
  weekDays,
  columnCount,
  today,
  todos,
  categories,
  dragOverDateKey,
  setDragOverDateKey,
  onMoveTodoToDate,
  onAddTodoForDate,
  quickAdd,
  editingTodoId,
  onEditTodo,
  onDeleteTodo,
  onToggleComplete,
  categoryLabelForTodo,
  onDragEndClear,
  onUpdateTodo,
  onCancelEdit,
}: TodoWeekGridProps) {
  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col pt-3">
      <div
        className={`grid min-h-0 flex-1 grid-rows-1 gap-2.5 ${gridColsClassForCount(columnCount)}`}
      >
        {weekDays.map((day) => {
          const key = toDateKey(day);
          const weekdayIndex = weekdayIndexMondayFirst(day);
          const composePicker = {
            categories,
            setCategories: quickAdd.setCategories,
            onCreateCategory: quickAdd.onCreateCategory,
            onRemoveCategory: quickAdd.onRemoveCategory,
            onReorderCategories: quickAdd.onReorderCategories,
            reorderDisabled: quickAdd.reorderDisabled,
            categoryRemap: quickAdd.categoryRemap,
            onCategoryRemapConsumed: quickAdd.onCategoryRemapConsumed,
            categoryCreateFailedTempId: quickAdd.categoryCreateFailedTempId,
            onCategoryCreateFailedConsumed:
              quickAdd.onCategoryCreateFailedConsumed,
            notify: quickAdd.notify,
          } as const;
          const dayTodos = todos
            .filter((t) => t.dueDate === key)
            .sort(compareTodoDisplayOrder);
          const isToday = isSameCalendarDay(day, today);
          const doneCount = dayTodos.filter((t) => t.completed).length;
          const isComposing = quickAdd.pendingDueDate === key;

          return (
            <div
              key={key}
              className={`group/day relative flex h-full min-h-0 w-full min-w-0 flex-col transition-shadow ${weeklyDayPanelClass(isToday)} ${
                dragOverDateKey === key
                  ? "ring-1 ring-inset ring-green-normal/70"
                  : "surface-lit"
              }`}
            >
              <div className="shrink-0">
                <div className="flex items-center justify-between gap-2 px-4 pb-1.5 pt-3.5">
                  <div
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    aria-label={`${WEEKDAY_KO[weekdayIndex]}요일 ${day.getDate()}일`}
                  >
                    <span
                      className={`shrink-0 font-semibold leading-none tabular-nums ${
                        isToday
                          ? "grid h-7 min-w-7 place-items-center rounded-full bg-green-normal px-1 text-[15px] text-green-darkest"
                          : "flex h-7 items-center text-h4 text-white/90"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <span
                      className={`min-w-0 text-bodySm ${
                        isToday ? "text-green-light" : "text-white/45"
                      }`}
                    >
                      {WEEKDAY_KO[weekdayIndex]}
                    </span>
                  </div>
                  {dayTodos.length > 0 ? (
                    <span
                      className={`shrink-0 text-bodySm tabular-nums ${
                        isToday ? "text-green-light/80" : "text-white/35"
                      }`}
                      aria-label={`${dayTodos.length}개 중 ${doneCount}개 완료`}
                    >
                      {doneCount}/{dayTodos.length}
                    </span>
                  ) : null}
                </div>
                <div
                  aria-hidden
                  className="mx-4 mb-1.5 mt-1 h-[3px] overflow-hidden rounded-full bg-white/[0.07]"
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-500 ease-out ${isToday ? "bg-green-normal" : "bg-green-normal/45"}`}
                    style={{
                      width: `${dayTodos.length > 0 ? (doneCount / dayTodos.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
              <div
                className="relative z-[1] flex min-h-0 flex-1 flex-col"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  setDragOverDateKey(key);
                }}
                onDragLeave={(e) => {
                  if (
                    !e.currentTarget.contains(e.relatedTarget as Node | null)
                  ) {
                    setDragOverDateKey(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id =
                    e.dataTransfer.getData(DND_TODO_MIME) ||
                    e.dataTransfer.getData("text/plain");
                  if (id) onMoveTodoToDate(id, key);
                  setDragOverDateKey(null);
                }}
              >
                <DayTodoScrollList
                  footer={
                    onAddTodoForDate && !isComposing ? (
                      <button
                        type="button"
                        onClick={() => onAddTodoForDate(key)}
                        className={weeklyAddButtonClass(isToday)}
                        aria-label={`${day.getMonth() + 1}월 ${day.getDate()}일에 할 일 추가`}
                      >
                        <Plus className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        할 일 추가
                      </button>
                    ) : null
                  }
                >
                {dayTodos.map((t) =>
                  editingTodoId === t.id ? (
                    <li key={t.id} className="shrink-0">
                      <TodoComposeBlock
                        variant="edit"
                        todo={t}
                        onCancel={onCancelEdit}
                        onSubmit={(item) => onUpdateTodo(t.id, item)}
                        onDelete={() => onDeleteTodo(t.id)}
                        {...composePicker}
                      />
                    </li>
                  ) : (
                    <TodoRow
                      key={t.id}
                      todo={t}
                      catLabel={categoryLabelForTodo(t)}
                      onEditTodo={onEditTodo}
                      onDeleteTodo={onDeleteTodo}
                      onToggleComplete={onToggleComplete}
                      weekDnD={{ onDragEnd: onDragEndClear }}
                      isEditing={false}
                    />
                  ),
                )}
                {isComposing ? (
                  <li className="shrink-0">
                    <TodoComposeBlock
                      variant="create"
                      dueDate={key}
                      onCancel={quickAdd.onCancel}
                      onSubmit={quickAdd.onSubmit}
                      {...composePicker}
                    />
                  </li>
                ) : null}
                </DayTodoScrollList>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
