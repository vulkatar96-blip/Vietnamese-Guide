import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CommentInput } from "@shared/routes";

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ taskId, ...data }: { taskId: number } & Omit<CommentInput, "taskId">) => {
      const validated = api.comments.create.input.parse(data);
      const url = buildUrl(api.comments.create.path, { taskId });
      const res = await fetch(url, {
        method: api.comments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add comment");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.tasks.get.path, variables.taskId] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.comments.delete.path, { id });
      const res = await fetch(url, {
        method: api.comments.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete comment");
    },
    onSuccess: () => {
      // Invalidate all tasks to refresh their comments
      queryClient.invalidateQueries({ queryKey: [api.tasks.get.path] });
    },
  });
}
