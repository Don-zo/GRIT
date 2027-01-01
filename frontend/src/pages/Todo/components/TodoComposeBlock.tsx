import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type KeyboardEvent,
  type SetStateAction,
} from "react";
import { Trash2, X } from "lucide-react";
import TagPicker from "./Tag/TagPicker";
import type { Category, TodoItem } from "@/pages/Todo/components/types";
import { TODO_CONTENT_MAX_LENGTH } from "@/constants/todo";

type CategoryPickerSyncProps = {
  categories: Category[];
  setCategories: Dispatch<SetStateAction<Category[]>>;
  onCreateCategory?: (name: string) => { tempId: string };
  onRemoveCategory: (id: string) => void;
  onReorderCategories?: (orderedIds: string[]) => void;
  reorderDisabled?: boolean;
  categoryRemap: { tempId: string; realId: string } | null;
  onCategoryRemapConsumed: () => void;
  categoryCreateFailedTempId: string | null;
  onCategoryCreateFailedConsumed: () => void;
  notify?: (text: string, variant?: "success" | "error") => void;
};

type TodoComposeBlockBase = CategoryPickerSyncProps & {
  onCancel: () => void;
  onSubmit: (item: {
    title: string;
    dueDate: string;
    categoryId: string;
  }) => void;
};

export type TodoComposeBlockProps = TodoComposeBlockBase &
  (
    | { variant: "create"; dueDate: string }
    | { variant: "edit"; todo: TodoItem; onDelete: () => void }
  );

const iconSvg =
  "h-3.5 w-3.5 shrink-0 transition-[stroke-width] duration-150 ease-out [stroke-width:1.5px] group-hover:[stroke-width:2.65px]";

const ghostIconBtn =
  "group inline-flex shrink-0 items-center justify-center p-0.5 text-white/45 outline-none transition-colors hover:text-white/90 focus-visible:ring-1 focus-visible:ring-white/35 focus-visible:ring-offset-0";

const ghostDeleteBtn =
  "group inline-flex shrink-0 items-center justify-center p-0.5 text-red-300/80 outline-none transition-colors hover:text-red-100 focus-visible:ring-1 focus-visible:ring-red-400/50 focus-visible:ring-offset-0";

export default function TodoComposeBlock(props: TodoComposeBlockProps) {
  const {
    variant,
    categories,
    setCategories,
    onCancel,
    onSubmit,
    onCreateCategory,
    onRemoveCategory,
    onReorderCategories,
    reorderDisabled,
    categoryRemap,
    onCategoryRemapConsumed,
    categoryCreateFailedTempId,
    onCategoryCreateFailedConsumed,
    notify,
  } = props;

  const isEdit = variant === "edit";
  const editSnapshot =
    props.variant === "edit"
      ? {
          id: props.todo.id,
          title: props.todo.title,
          categoryId: props.todo.categoryId,
          dueDate: props.todo.dueDate,
          completed: props.todo.completed,
        }
      : null;
  const dueDateStr =
    props.variant === "create" ? props.dueDate : props.todo.dueDate;
  const formKey =
    props.variant === "create" ? props.dueDate : props.todo.id;

  const [title, setTitle] = useState(() =>
    variant === "edit" ? props.todo.title : "",
  );
  const [categoryId, setCategoryId] = useState(() => {
    if (variant === "edit") {
      const id = props.todo.categoryId;
      if (id && categories.some((c) => c.id === id)) return id;
      return "";
    }
    return "";
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const syncTitleHeight = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    if (!editSnapshot) return;
    setTitle(editSnapshot.title);
  }, [editSnapshot?.id, editSnapshot?.title]);

  useEffect(() => {
    if (!editSnapshot) return;
    setCategoryId((prev) => {
      const id = editSnapshot.categoryId;
      // 편집 중 사용자가 고른 태그(연속 등록 포함)가 스냅샷 원본보다 우선
      if (prev && categories.some((c) => c.id === prev)) return prev;
      // 서버 응답 전 opt- 임시 id가 목록에서 실제 id로 바뀌는 순간 prev가 잠깐 목록에 없을 수 있음
      if (prev?.startsWith("opt-")) return prev;
      if (id && categories.some((c) => c.id === id)) return id;
      return "";
    });
  }, [editSnapshot?.id, editSnapshot?.categoryId, categories]);

  useEffect(() => {
    if (isEdit) return;
    setCategoryId((prev) => {
      if (prev && categories.some((c) => c.id === prev)) return prev;
      if (prev?.startsWith("opt-")) return prev;
      return "";
    });
  }, [isEdit, categories]);

  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    syncTitleHeight();
    if (isEdit) {
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }, [formKey, isEdit, syncTitleHeight]);

  useLayoutEffect(() => {
    syncTitleHeight();
  }, [title, syncTitleHeight]);

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      rootRef.current?.scrollIntoView({ block: "nearest" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [formKey]);

  useEffect(() => {
    if (!categoryRemap) return;
    setCategoryId((prev) =>
      prev === categoryRemap.tempId ? categoryRemap.realId : prev,
    );
    onCategoryRemapConsumed();
  }, [categoryRemap, onCategoryRemapConsumed]);

  useEffect(() => {
    if (!categoryCreateFailedTempId) return;
    setCategoryId((id) =>
      id === categoryCreateFailedTempId ? "" : id,
    );
    onCategoryCreateFailedConsumed();
  }, [categoryCreateFailedTempId, onCategoryCreateFailedConsumed]);

  const canDeleteCategory = categories.length > 0;
  const canSave =
    title.trim().length > 0 && title.length <= TODO_CONTENT_MAX_LENGTH;

  const handleRemoveCategory = (id: string) => {
    if (!canDeleteCategory) return;
    onRemoveCategory(id);
    if (categoryId === id) setCategoryId("");
  };

  const save = () => {
    if (!canSave) return;
    onSubmit({
      title: title.trim(),
      dueDate: dueDateStr.trim(),
      categoryId,
    });
    if (!isEdit) setTitle("");
  };

  const onRootKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    onCancel();
  };

  const onTitleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      save();
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative flex scroll-my-3 flex-col rounded-xl bg-white/[0.08] p-3 outline-none"
      onKeyDown={onRootKeyDown}
    >
      <textarea
        ref={titleRef}
        value={title}
        onChange={(e) =>
          setTitle(e.target.value.slice(0, TODO_CONTENT_MAX_LENGTH))
        }
        onKeyDown={onTitleKeyDown}
        rows={1}
        maxLength={TODO_CONTENT_MAX_LENGTH}
        placeholder="할 일을 입력하세요"
        className="w-full min-w-0 resize-none overflow-hidden border-0 bg-transparent p-0 text-bodyMd leading-snug text-white caret-green-normal outline-none placeholder:text-white/35"
        aria-label="할 일 제목"
      />
      <div className="mt-2 flex min-w-0">
        <TagPicker
          categories={categories}
          categoryId={categoryId}
          onCategoryIdChange={setCategoryId}
          setCategories={setCategories}
          canDeleteCategory={canDeleteCategory}
          onRemoveCategory={handleRemoveCategory}
          onCreateCategory={onCreateCategory}
          onReorderCategories={onReorderCategories}
          reorderDisabled={reorderDisabled}
          onDuplicateTagRegister={
            notify
              ? () => notify("이미 등록된 태그예요.", "error")
              : undefined
          }
        />
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        {isEdit ? (
          <button
            type="button"
            onClick={props.onDelete}
            className={ghostDeleteBtn}
            aria-label="삭제"
          >
            <Trash2 className={iconSvg} absoluteStrokeWidth />
          </button>
        ) : null}
        <span
          className={`text-caption tabular-nums select-none ${
            title.length >= TODO_CONTENT_MAX_LENGTH * 0.9
              ? "text-red-300"
              : "text-white/30"
          }`}
        >
          {title.length}/{TODO_CONTENT_MAX_LENGTH}
        </span>
        <span className="min-w-0 flex-1" aria-hidden />
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onCancel}
            className={ghostIconBtn}
            aria-label="취소"
          >
            <X className={iconSvg} absoluteStrokeWidth />
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={save}
            className="h-7 cursor-pointer rounded-full bg-green-semidark px-3 text-bodySm font-semibold text-white outline-none transition hover:brightness-115 focus-visible:ring-2 focus-visible:ring-green-normal/60 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
          >
            {isEdit ? "저장" : "추가"}
          </button>
        </div>
      </div>
    </div>
  );
}
