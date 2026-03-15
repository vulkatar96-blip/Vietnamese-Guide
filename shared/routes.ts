import { z } from "zod";
import { insertProjectSchema, insertTaskSchema, insertCommentSchema } from "./schema";

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  dashboard: {
    stats: {
      method: "GET" as const,
      path: "/api/dashboard/stats" as const,
      responses: {
        200: z.object({
          totalProjects: z.number(),
          totalTasks: z.number(),
          completedTasks: z.number(),
          inProgressTasks: z.number(),
          urgentTasks: z.number(),
        }),
      },
    },
  },
  projects: {
    list: {
      method: "GET" as const,
      path: "/api/projects" as const,
      responses: { 200: z.array(z.any()) },
    },
    get: {
      method: "GET" as const,
      path: "/api/projects/:id" as const,
      responses: { 200: z.any(), 404: errorSchemas.notFound },
    },
    create: {
      method: "POST" as const,
      path: "/api/projects" as const,
      input: insertProjectSchema,
      responses: { 201: z.any(), 400: errorSchemas.validation },
    },
    update: {
      method: "PUT" as const,
      path: "/api/projects/:id" as const,
      input: insertProjectSchema.partial(),
      responses: { 200: z.any(), 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/projects/:id" as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
  tasks: {
    listByProject: {
      method: "GET" as const,
      path: "/api/projects/:projectId/tasks" as const,
      responses: { 200: z.array(z.any()) },
    },
    list: {
      method: "GET" as const,
      path: "/api/tasks" as const,
      responses: { 200: z.array(z.any()) },
    },
    get: {
      method: "GET" as const,
      path: "/api/tasks/:id" as const,
      responses: { 200: z.any(), 404: errorSchemas.notFound },
    },
    create: {
      method: "POST" as const,
      path: "/api/tasks" as const,
      input: insertTaskSchema,
      responses: { 201: z.any(), 400: errorSchemas.validation },
    },
    update: {
      method: "PUT" as const,
      path: "/api/tasks/:id" as const,
      input: insertTaskSchema.partial(),
      responses: { 200: z.any(), 400: errorSchemas.validation, 404: errorSchemas.notFound },
    },
    updateStatus: {
      method: "PATCH" as const,
      path: "/api/tasks/:id/status" as const,
      input: z.object({ status: z.enum(["todo", "in_progress", "review", "done"]) }),
      responses: { 200: z.any(), 404: errorSchemas.notFound },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/tasks/:id" as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
  comments: {
    listByTask: {
      method: "GET" as const,
      path: "/api/tasks/:taskId/comments" as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: "POST" as const,
      path: "/api/tasks/:taskId/comments" as const,
      input: insertCommentSchema.omit({ taskId: true }),
      responses: { 201: z.any(), 400: errorSchemas.validation },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/comments/:id" as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}

export type ProjectInput = z.infer<typeof insertProjectSchema>;
export type TaskInput = z.infer<typeof insertTaskSchema>;
export type CommentInput = z.infer<typeof insertCommentSchema>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
