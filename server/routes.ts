import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedDatabase() {
  const existingProjects = await storage.getProjects();
  if (existingProjects.length > 0) return;

  const project1 = await storage.createProject({
    name: "E-Commerce Platform",
    description: "Xây dựng nền tảng thương mại điện tử cho khách hàng doanh nghiệp",
    color: "#6366f1",
  });

  const project2 = await storage.createProject({
    name: "Mobile Banking App",
    description: "Ứng dụng ngân hàng di động thế hệ mới với UX hiện đại",
    color: "#10b981",
  });

  const project3 = await storage.createProject({
    name: "Data Analytics Dashboard",
    description: "Dashboard phân tích dữ liệu thời gian thực cho đội ngũ BI",
    color: "#f59e0b",
  });

  // E-Commerce tasks
  await storage.createTask({
    projectId: project1.id,
    title: "Thiết kế database schema cho sản phẩm",
    description: "Thiết kế ERD và implement Drizzle schema cho modules: products, categories, inventory",
    status: "done",
    priority: "high",
    assignee: "Minh Tuan",
    dueDate: new Date("2025-03-01"),
  });

  await storage.createTask({
    projectId: project1.id,
    title: "Implement REST API cho giỏ hàng",
    description: "CRUD endpoints cho cart, cart items. Xử lý concurrency khi nhiều user cùng mua hàng",
    status: "in_progress",
    priority: "urgent",
    assignee: "Hoang Nam",
    dueDate: new Date("2025-03-20"),
  });

  await storage.createTask({
    projectId: project1.id,
    title: "Tích hợp cổng thanh toán VNPay",
    description: "Integrate VNPay API, xử lý webhook, implement idempotency key",
    status: "todo",
    priority: "urgent",
    assignee: "Minh Tuan",
    dueDate: new Date("2025-03-25"),
  });

  await storage.createTask({
    projectId: project1.id,
    title: "Viết unit test cho payment service",
    description: "Coverage tối thiểu 80%, mock external payment gateway",
    status: "todo",
    priority: "medium",
    assignee: "Thu Ha",
    dueDate: new Date("2025-04-01"),
  });

  await storage.createTask({
    projectId: project1.id,
    title: "Setup CI/CD pipeline",
    description: "GitHub Actions: build, test, deploy to staging. Docker containerization",
    status: "review",
    priority: "high",
    assignee: "Hoang Nam",
    dueDate: new Date("2025-03-15"),
  });

  // Banking tasks
  await storage.createTask({
    projectId: project2.id,
    title: "Implement JWT authentication",
    description: "Access token + refresh token strategy, blacklisting on logout",
    status: "done",
    priority: "urgent",
    assignee: "Long Pham",
    dueDate: new Date("2025-02-28"),
  });

  await storage.createTask({
    projectId: project2.id,
    title: "API chuyển tiền nội bộ",
    description: "Xử lý transaction với ACID compliance, rollback khi lỗi, audit log",
    status: "in_progress",
    priority: "urgent",
    assignee: "Long Pham",
    dueDate: new Date("2025-03-18"),
  });

  await storage.createTask({
    projectId: project2.id,
    title: "Implement rate limiting",
    description: "Redis-based rate limiting cho sensitive endpoints: login, transfer",
    status: "todo",
    priority: "high",
    assignee: "Bao Nguyen",
    dueDate: new Date("2025-03-22"),
  });

  await storage.createTask({
    projectId: project2.id,
    title: "Penetration testing",
    description: "Security audit toàn bộ API, OWASP Top 10 checklist",
    status: "todo",
    priority: "high",
    assignee: "Thu Ha",
    dueDate: new Date("2025-04-05"),
  });

  // Analytics tasks
  await storage.createTask({
    projectId: project3.id,
    title: "Setup ClickHouse cluster",
    description: "Deploy ClickHouse cho OLAP queries, thiết kế schema columnar",
    status: "done",
    priority: "high",
    assignee: "Bao Nguyen",
    dueDate: new Date("2025-02-20"),
  });

  await storage.createTask({
    projectId: project3.id,
    title: "Real-time data pipeline với Kafka",
    description: "Producer → Kafka → Consumer → ClickHouse. Handle backpressure",
    status: "review",
    priority: "high",
    assignee: "Long Pham",
    dueDate: new Date("2025-03-10"),
  });

  await storage.createTask({
    projectId: project3.id,
    title: "REST API cho dashboard metrics",
    description: "Endpoints trả về aggregated data, caching với Redis 5 phút",
    status: "in_progress",
    priority: "medium",
    assignee: "Bao Nguyen",
    dueDate: new Date("2025-03-30"),
  });

  // Add some comments
  const allTasks = await storage.getTasks();
  const firstTask = allTasks.find(t => t.status === "in_progress");
  if (firstTask) {
    await storage.createComment(firstTask.id, {
      author: "Minh Tuan",
      content: "Đã review API design, cần thêm idempotency key cho retry logic nhé",
    });
    await storage.createComment(firstTask.id, {
      author: "Hoang Nam",
      content: "Oke, sẽ thêm X-Idempotency-Key header. ETA cuối tuần này",
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Dashboard
  app.get(api.dashboard.stats.path, async (_req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // Projects
  app.get(api.projects.list.path, async (_req, res) => {
    const list = await storage.getProjects();
    res.json(list);
  });

  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.put(api.projects.update.path, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      if (!project) return res.status(404).json({ message: "Project not found" });
      res.json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.delete(api.projects.delete.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  // Tasks by project
  app.get(api.tasks.listByProject.path, async (req, res) => {
    const taskList = await storage.getTasks(Number(req.params.projectId));
    res.json(taskList);
  });

  // All tasks
  app.get(api.tasks.list.path, async (_req, res) => {
    const taskList = await storage.getTasks();
    res.json(taskList);
  });

  app.get(api.tasks.get.path, async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  });

  app.post(api.tasks.create.path, async (req, res) => {
    try {
      const bodySchema = api.tasks.create.input.extend({
        projectId: z.coerce.number(),
        dueDate: z.coerce.date().optional().nullable(),
      });
      const input = bodySchema.parse(req.body);
      const task = await storage.createTask(input);
      res.status(201).json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.put(api.tasks.update.path, async (req, res) => {
    try {
      const bodySchema = api.tasks.update.input.extend({
        projectId: z.coerce.number().optional(),
        dueDate: z.coerce.date().optional().nullable(),
      });
      const input = bodySchema.parse(req.body);
      const task = await storage.updateTask(Number(req.params.id), input);
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.patch(api.tasks.updateStatus.path, async (req, res) => {
    try {
      const { status } = api.tasks.updateStatus.input.parse(req.body);
      const task = await storage.updateTask(Number(req.params.id), { status });
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.tasks.delete.path, async (req, res) => {
    const task = await storage.getTask(Number(req.params.id));
    if (!task) return res.status(404).json({ message: "Task not found" });
    await storage.deleteTask(Number(req.params.id));
    res.status(204).send();
  });

  // Comments
  app.get(api.comments.listByTask.path, async (req, res) => {
    const commentList = await storage.getCommentsByTask(Number(req.params.taskId));
    res.json(commentList);
  });

  app.post(api.comments.create.path, async (req, res) => {
    try {
      const input = z.object({ author: z.string().min(1), content: z.string().min(1) }).parse(req.body);
      const comment = await storage.createComment(Number(req.params.taskId), input);
      res.status(201).json(comment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.delete(api.comments.delete.path, async (req, res) => {
    await storage.deleteComment(Number(req.params.id));
    res.status(204).send();
  });

  // Seed on startup
  await seedDatabase();

  return httpServer;
}
