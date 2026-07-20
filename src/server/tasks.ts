import { createServerFn } from "@tanstack/react-start";

// =============================================================================
// MERN vs TanStack: THE BACKEND
// =============================================================================
//
// In MERN, you'd create a separate Express server:
//   const express = require('express')
//   const app = express()
//   app.get('/api/tasks', (req, res) => { res.json(tasks) })
//   app.post('/api/tasks', (req, res) => { ... })
//   app.listen(5000)
//
// In TanStack Start, you use `createServerFn()`. These functions:
//   - Run ONLY on the server (like Express handlers)
//   - Can be called directly from your React components (no fetch() needed)
//   - Have built-in validation (replaces express-validator / joi)
//   - Just return data (no res.json() needed)
//
// Think of each `createServerFn` as one Express route handler,
// but without the routing boilerplate.
// =============================================================================

// --- Types ---
// In MERN you'd define a Mongoose schema. Here we use TypeScript types.
// When you add a real DB later, these types stay the same.

export type Task = {
	id: string;
	title: string;
	description: string;
	status: "todo" | "in-progress" | "done";
	priority: "low" | "medium" | "high";
	createdAt: string;
};

export type TaskStats = {
	total: number;
	todo: number;
	inProgress: number;
	done: number;
};

// --- In-Memory Store ---
// This replaces MongoDB for learning purposes.
// Swap this with a real DB call later — the server functions stay the same.

let tasks: Task[] = [
	{
		id: "1",
		title: "Set up project structure",
		description:
			"Initialize the TanStack Start project with routing and server functions",
		status: "done",
		priority: "high",
		createdAt: "2026-07-15T10:00:00Z",
	},
	{
		id: "2",
		title: "Build task list UI",
		description:
			"Create the task list page with filtering by status and priority",
		status: "in-progress",
		priority: "high",
		createdAt: "2026-07-16T09:00:00Z",
	},
	{
		id: "3",
		title: "Add form validation",
		description: "Implement client and server-side validation for task creation",
		status: "todo",
		priority: "medium",
		createdAt: "2026-07-17T14:00:00Z",
	},
	{
		id: "4",
		title: "Write unit tests",
		description: "Add Vitest tests for server functions and components",
		status: "todo",
		priority: "low",
		createdAt: "2026-07-18T08:00:00Z",
	},
	{
		id: "5",
		title: "Deploy to production",
		description: "Set up deployment pipeline and deploy the app",
		status: "todo",
		priority: "medium",
		createdAt: "2026-07-19T11:00:00Z",
	},
];

// =============================================================================
// SERVER FUNCTIONS (these are your "Express routes")
// =============================================================================

// --- GET all tasks ---
// MERN equivalent:
//   router.get('/api/tasks', async (req, res) => {
//     const tasks = await Task.find({});
//     res.json(tasks);
//   });
//
// Here: just create a server function and return the data. Done.
export const getTasks = createServerFn({ method: "GET" }).handler(async () => {
	return tasks;
});

// --- GET single task by ID ---
// MERN equivalent:
//   router.get('/api/tasks/:id', async (req, res) => {
//     const task = await Task.findById(req.params.id);
//     if (!task) return res.status(404).json({ error: 'Not found' });
//     res.json(task);
//   });
//
// Here: `.validator()` defines the input type (replaces req.params parsing).
// The validated data arrives in `{ data }` — no req.params or req.body.
export const getTask = createServerFn({ method: "GET" })
	.validator((taskId: string) => taskId)
	.handler(async ({ data: taskId }) => {
		const task = tasks.find((t) => t.id === taskId);
		if (!task) {
			throw new Error("Task not found");
		}
		return task;
	});

// --- GET task stats (for dashboard) ---
// MERN equivalent:
//   router.get('/api/tasks/stats', async (req, res) => {
//     const total = await Task.countDocuments();
//     const todo = await Task.countDocuments({ status: 'todo' });
//     // ... etc
//     res.json({ total, todo, inProgress, done });
//   });
export const getTaskStats = createServerFn({ method: "GET" }).handler(
	async () => {
		return {
			total: tasks.length,
			todo: tasks.filter((t) => t.status === "todo").length,
			inProgress: tasks.filter((t) => t.status === "in-progress").length,
			done: tasks.filter((t) => t.status === "done").length,
		} satisfies TaskStats;
	},
);

// --- CREATE a new task ---
// MERN equivalent:
//   router.post('/api/tasks', async (req, res) => {
//     const { title, description, priority } = req.body;  // manual parsing
//     const task = new Task({ title, description, priority });
//     await task.save();
//     res.status(201).json(task);
//   });
//
// Here: `.validator()` replaces req.body parsing AND validation in one step.
// No need for express-validator, joi, or zod middleware.
export const createTask = createServerFn({ method: "POST" })
	.validator(
		(input: { title: string; description: string; priority: Task["priority"] }) =>
			input,
	)
	.handler(async ({ data }) => {
		const newTask: Task = {
			id: String(Date.now()),
			title: data.title,
			description: data.description,
			status: "todo",
			priority: data.priority,
			createdAt: new Date().toISOString(),
		};
		tasks.push(newTask);
		return newTask;
	});

// --- UPDATE a task ---
// MERN equivalent:
//   router.put('/api/tasks/:id', async (req, res) => {
//     const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
//     if (!task) return res.status(404).json({ error: 'Not found' });
//     res.json(task);
//   });
//
// Note: TanStack Start server functions only support GET and POST methods.
// For mutations (create/update/delete), always use POST.
export const updateTask = createServerFn({ method: "POST" })
	.validator(
		(input: {
			id: string;
			title?: string;
			description?: string;
			status?: Task["status"];
			priority?: Task["priority"];
		}) => input,
	)
	.handler(async ({ data }) => {
		const index = tasks.findIndex((t) => t.id === data.id);
		if (index === -1) {
			throw new Error("Task not found");
		}
		tasks[index] = { ...tasks[index], ...data };
		return tasks[index];
	});

// --- DELETE a task ---
// MERN equivalent:
//   router.delete('/api/tasks/:id', async (req, res) => {
//     await Task.findByIdAndDelete(req.params.id);
//     res.json({ message: 'Task deleted' });
//   });
export const deleteTask = createServerFn({ method: "POST" })
	.validator((taskId: string) => taskId)
	.handler(async ({ data: taskId }) => {
		tasks = tasks.filter((t) => t.id !== taskId);
		return { success: true };
	});
