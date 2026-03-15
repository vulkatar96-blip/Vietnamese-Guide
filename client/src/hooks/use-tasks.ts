import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type TaskInput } from "@shared/routes";
import type { Task, TaskWithComments } from "@shared/schema";

export function useTasks(projectId?: number) {
  return useQuery({
    queryKey: projectId ? [api.tasks.listByProject.path, projectId] : [api.tasks.list.path],
    queryFn: async () => {
      const url = projectId 
        ? buildUrl(api.tasks.listByProject.path, { projectId })
        : api.tasks.list.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return await res.json() as Task[];
    },
  });
}

export function useTask(id: number | null) {
  return useQuery({
    queryKey: [api.tasks.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.tasks.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch task");
      return await res.json() as TaskWithComments;
    },
    enabled: !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TaskInput) => {
      const validated = api.tasks.create.input.parse(data);
      const res = await fetch(api.tasks.create.path, {
        method: api.tasks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create task");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.tasks.listByProject.path, variables.projectId] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] });
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<TaskInput>) => {
      const validated = api.tasks.update.input.parse(data);
      const url = buildUrl(api.tasks.update.path, { id });
      const res = await fetch(url, {
        method: api.tasks.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update task");
      return await res.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.tasks.get.path, variables.id] });
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      if (data?.projectId) {
        queryClient.invalidateQueries({ queryKey: [api.tasks.listByProject.path, data.projectId] });
      }
    },
  });
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number, status: "todo"|"in_progress"|"review"|"done" }) => {
      const url = buildUrl(api.tasks.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.tasks.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update task status");
      return await res.json();
    },
    onSuccess: (data, variables) => {
      // Optimistic updates are better, but for simplicity we invalidate
      queryClient.invalidateQueries({ queryKey: [api.tasks.get.path, variables.id] });
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      if (data?.projectId) {
        queryClient.invalidateQueries({ queryKey: [api.tasks.listByProject.path, data.projectId] });
      }
      queryClient.invalidateQueries({ queryKey: [api.dashboard.stats.path] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.tasks.delete.path, { id });
      const res = await fetch(url, {
        method: api.tasks.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      // Invalidate everything task related to be safe
      queryClient.invalidateQueries({ queryKey: [api.tasks.list.path] });
      // Can't easily know projectId here without returning it or passing it, just invalidate all
      queryClient.invalidateQueries(); 
    },
  });
}
