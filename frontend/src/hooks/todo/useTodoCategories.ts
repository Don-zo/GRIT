import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { todoApi } from "@/apis/domains/todo/api";
import { userApi } from "@/apis/domains/user/api";
import type { Category } from "@/pages/Todo/components/types";
import { getAccessToken } from "@/utils/tokenStorage";
import { mapTodoCategoryApiToCategory } from "./mappers";
import { useTodoMutations } from "./useTodoMutations";
import { TODO_CATEGORY_NAME_MAX_LENGTH } from "@/constants/todo";

type Notify = (text: string, variant?: "success" | "error") => void;

const noop = () => {};

export function useTodoCategories(options?: {
  notify?: Notify;
  onCategoryDeleted?: () => void;
}) {
  const accessToken = getAccessToken();
  const queryClient = useQueryClient();

  const { data: member } = useQuery({
    queryKey: QUERY_KEYS.member.me,
    queryFn: userApi.get,
    enabled: accessToken != null,
  });
  const userId = member?.id ?? null;

  const { data: categories = [] } = useQuery({
    queryKey:
      userId != null
        ? QUERY_KEYS.todoCategories.byUser(userId)
        : (["todoCategories", "guest"] as const),
    queryFn: async () => {
      const rows = await todoApi.getCategories();
      const sorted = [...rows].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      );
      return sorted.map(mapTodoCategoryApiToCategory);
    },
    enabled: userId != null,
  });

  const [categoryRemap, setCategoryRemap] = useState<{
    tempId: string;
    realId: string;
  } | null>(null);
  const [categoryCreateFailedTempId, setCategoryCreateFailedTempId] = useState<
    string | null
  >(null);

  const {
    createCategoryMutation,
    deleteCategoryMutation,
    reorderCategoriesMutation,
  } = useTodoMutations({
    userId,
    queryClient,
    notify: options?.notify ?? noop,
    setCategoryRemap,
    setCategoryCreateFailedTempId,
    setEditingId: noop,
  });

  const createCategory = (name: string): { tempId: string } => {
    if (userId == null) return { tempId: "" };
    const trimmed = name.trim().slice(0, TODO_CATEGORY_NAME_MAX_LENGTH);
    if (!trimmed) return { tempId: "" };
    const tempId = `opt-${crypto.randomUUID()}`;
    createCategoryMutation.mutate({ name: trimmed, tempId });
    return { tempId };
  };

  const removeCategory = (id: string) => {
    if (userId == null) return;
    if (id.startsWith("opt-")) {
      queryClient.setQueryData<Category[]>(
        QUERY_KEYS.todoCategories.byUser(userId),
        (prev) => (prev ?? []).filter((c) => c.id !== id),
      );
      return;
    }
    const numId = Number(id);
    if (!Number.isFinite(numId) || numId <= 0) return;
    deleteCategoryMutation.mutate(
      { categoryId: numId, categoryIdStr: id },
      { onSuccess: () => options?.onCategoryDeleted?.() },
    );
  };

  const consumeCategoryRemap = useCallback(() => setCategoryRemap(null), []);
  const consumeCategoryCreateFailed = useCallback(
    () => setCategoryCreateFailedTempId(null),
    [],
  );

  const reorderCategories = (orderedIds: string[]) => {
    if (userId == null || orderedIds.length === 0) return;
    if (orderedIds.some((id) => id.startsWith("opt-"))) return;
    const categoryIds = orderedIds.map((id) => Number(id));
    if (categoryIds.some((n) => !Number.isFinite(n) || n <= 0)) return;
    reorderCategoriesMutation.mutate({ categoryIds });
  };

  return {
    categories,
    createCategory,
    removeCategory,
    reorderCategories,
    reorderDisabled: categories.some((c) => c.id.startsWith("opt-")),
    categoryRemap,
    consumeCategoryRemap,
    categoryCreateFailedTempId,
    consumeCategoryCreateFailed,
  };
}
