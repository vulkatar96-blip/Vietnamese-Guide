import { db } from "./db";
import { eq, count, and, sql } from "drizzle-orm";
import {
  projects,
  tasks,
  comments,
  type Project,
  type Task,
  type Comment,
  type CreateProjectRequest,
  type UpdateProjectRequest,
  type CreateTaskRequest,
  type UpdateTaskRequest,
  type CreateCommentRequest,
  type ProjectWithStats,
  type TaskWithComments,
  type DashboardStats,
} from "@shared/schema";

export interface IStorage {
  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;

  // Projects
  getProjects(): Promise<ProjectWithStats[]>;
  getProject(id: number): Promise<ProjectWithStats | undefined>;
  createProject(data: CreateProjectRequest): Promise<Project>;
  updateProject(id: number, data: UpdateProjectRequest): Promise<Project | undefined>;
  deleteProject(id: number): Promise<void>;

  // Tasks
  getTasks(projectId?: number): Promise<Task[]>;
  getTask(id: number): Promise<TaskWithComments | undefined>;
  createTask(data: CreateTaskRequest): Promise<Task>;
  updateTask(id: number, data: UpdateTaskRequest): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;

  // Comments
  getCommentsByTask(taskId: number): Promise<Comment[]>;
  createComment(taskId: number, data: Omit<CreateCommentRequest, "taskId">): Promise<Comment>;
  deleteComment(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDashboardStats(): Promise<DashboardStats> {
    const [projectCount] = await db.select({ count: count() }).from(projects);
    const [taskCount] = await db.select({ count: count() }).from(tasks);
    const [completedCount] = await db
      .select({ count: count() })
      .from(tasks)
      .where(eq(tasks.status, "done"));
    const [inProgressCount] = await db
      .select({ count: count() })
      .from(tasks)
      .where(eq(tasks.status, "in_progress"));
    const [urgentCount] = await db
      .select({ count: count() })
      .from(tasks)
      .where(eq(tasks.priority, "urgent"));

    return {
      totalProjects: projectCount.count,
      totalTasks: taskCount.count,
      completedTasks: completedCount.count,
      inProgressTasks: inProgressCount.count,
      urgentTasks: urgentCount.count,
    };
  }

  async getProjects(): Promise<ProjectWithStats[]> {
    const allProjects = await db.select().from(projects).orderBy(projects.createdAt);
    const result: ProjectWithStats[] = await Promise.all(
      allProjects.map(async (project) => {
        const [total] = await db.select({ count: count() }).from(tasks).where(eq(tasks.projectId, project.id));
        const [done] = await db
          .select({ count: count() })
          .from(tasks)
          .where(and(eq(tasks.projectId, project.id), eq(tasks.status, "done")));
        return {
          ...project,
          taskCount: total.count,
          completedCount: done.count,
        };
      })
    );
    return result;
  }

  async getProject(id: number): Promise<ProjectWithStats | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    if (!project) return undefined;
    const [total] = await db.select({ count: count() }).from(tasks).where(eq(tasks.projectId, id));
    const [done] = await db
      .select({ count: count() })
      .from(tasks)
      .where(and(eq(tasks.projectId, id), eq(tasks.status, "done")));
    return { ...project, taskCount: total.count, completedCount: done.count };
  }

  async createProject(data: CreateProjectRequest): Promise<Project> {
    const [project] = await db.insert(projects).values(data).returning();
    return project;
  }

  async updateProject(id: number, data: UpdateProjectRequest): Promise<Project | undefined> {
    const [project] = await db.update(projects).set(data).where(eq(projects.id, id)).returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async getTasks(projectId?: number): Promise<Task[]> {
    if (projectId !== undefined) {
      return await db.select().from(tasks).where(eq(tasks.projectId, projectId)).orderBy(tasks.createdAt);
    }
    return await db.select().from(tasks).orderBy(tasks.createdAt);
  }

  async getTask(id: number): Promise<TaskWithComments | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    if (!task) return undefined;
    const taskComments = await db.select().from(comments).where(eq(comments.taskId, id)).orderBy(comments.createdAt);
    return { ...task, comments: taskComments };
  }

  async createTask(data: CreateTaskRequest): Promise<Task> {
    const [task] = await db.insert(tasks).values(data).returning();
    return task;
  }

  async updateTask(id: number, data: UpdateTaskRequest): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getCommentsByTask(taskId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.taskId, taskId)).orderBy(comments.createdAt);
  }

  async createComment(taskId: number, data: Omit<CreateCommentRequest, "taskId">): Promise<Comment> {
    const [comment] = await db.insert(comments).values({ ...data, taskId }).returning();
    return comment;
  }

  async deleteComment(id: number): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }
}

export const storage = new DatabaseStorage();
