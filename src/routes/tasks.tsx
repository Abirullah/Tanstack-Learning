import { createFileRoute, Outlet } from "@tanstack/react-router";

// ═══════════════════════════════════════════════════════════════════════════════
// LAYOUT ROUTE — Nested Layouts (MERN comparison)
// ═══════════════════════════════════════════════════════════════════════════════
// In MERN with React Router v6, you'd create a layout like:
//   <Route path="/tasks" element={<TasksLayout />}>
//     <Route index element={<TaskList />} />
//     <Route path="new" element={<CreateTask />} />
//     <Route path=":id" element={<TaskDetail />} />
//   </Route>
//
// In TanStack Start with file-based routing, just create `tasks.tsx` alongside
// the `tasks/` folder. This file automatically becomes the layout wrapper for
// all routes inside `tasks/`. The <Outlet /> renders the child route.
//
// File structure that makes this work:
//   routes/
//     tasks.tsx          ← THIS file (layout wrapper)
//     tasks/
//       index.tsx        ← renders at /tasks
//       new.tsx          ← renders at /tasks/new
//       $taskId.tsx      ← renders at /tasks/:taskId
// ═══════════════════════════════════════════════════════════════════════════════

export const Route = createFileRoute("/tasks")({
	component: TasksLayout,
});

function TasksLayout() {
	return (
		<main className="demo-page">
			<Outlet />
		</main>
	);
}
