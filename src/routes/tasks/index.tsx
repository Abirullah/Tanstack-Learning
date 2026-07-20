import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getTasks } from "#/server/tasks";
import { TaskCard } from "#/components/TaskCard";

// ═══════════════════════════════════════════════════════════════════════════════
// SEARCH PARAMS — Type-safe URL state (MERN comparison)
// ═══════════════════════════════════════════════════════════════════════════════
// In MERN, you'd do:
//   const params = new URLSearchParams(window.location.search)
//   const status = params.get('status') || 'all'
//   useEffect(() => { fetch(`/api/tasks?status=${status}`) }, [status])
//
// In TanStack, `validateSearch` gives you TYPE-SAFE search params.
// The loader re-runs automatically whenever search params change.
// No useEffect, no manual URL parsing, no stale state bugs.
// ═══════════════════════════════════════════════════════════════════════════════

type TaskSearch = {
	status?: "all" | "todo" | "in-progress" | "done";
	priority?: "all" | "low" | "medium" | "high";
};

export const Route = createFileRoute("/tasks/")({
	// validateSearch replaces manual URLSearchParams parsing
	// It runs on every navigation and gives you typed, validated values
	validateSearch: (search: Record<string, unknown>): TaskSearch => ({
		status: (search.status as TaskSearch["status"]) || "all",
		priority: (search.priority as TaskSearch["priority"]) || "all",
	}),

	// The loader receives the validated search params
	// It re-runs whenever search params change — no useEffect needed
	loaderDeps: ({ search }) => ({ status: search.status, priority: search.priority }),
	loader: async ({ deps }) => {
		const tasks = await getTasks();
		let filtered = tasks;

		if (deps.status !== "all") {
			filtered = filtered.filter((t) => t.status === deps.status);
		}
		if (deps.priority !== "all") {
			filtered = filtered.filter((t) => t.priority === deps.priority);
		}

		return filtered;
	},
	component: TaskList,
});

function TaskList() {
	const tasks = Route.useLoaderData();
	const { status, priority } = Route.useSearch();
	const navigate = useNavigate();

	// Updating search params re-runs the loader automatically
	// In MERN, you'd manually call setSearchParams + re-fetch
	const updateFilter = (key: keyof TaskSearch, value: string) => {
		navigate({
			to: "/tasks",
			search: { status, priority, [key]: value },
		});
	};

	return (
		<div className="demo-page">
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<h1 className="display-title text-3xl font-bold text-[var(--sea-ink)]">
					Tasks
				</h1>
				<Link to="/tasks/new" className="demo-button">
					+ New Task
				</Link>
			</div>

			{/* Filter controls — these update the URL, which triggers the loader */}
			<div className="demo-panel mb-6 flex flex-wrap gap-4">
				<div>
					<label className="mb-1 block text-sm font-medium text-[var(--sea-ink)]">
						Status
					</label>
					<select
						className="demo-select"
						value={status}
						onChange={(e) => updateFilter("status", e.target.value)}
					>
						<option value="all">All</option>
						<option value="todo">To Do</option>
						<option value="in-progress">In Progress</option>
						<option value="done">Done</option>
					</select>
				</div>
				<div>
					<label className="mb-1 block text-sm font-medium text-[var(--sea-ink)]">
						Priority
					</label>
					<select
						className="demo-select"
						value={priority}
						onChange={(e) => updateFilter("priority", e.target.value)}
					>
						<option value="all">All</option>
						<option value="low">Low</option>
						<option value="medium">Medium</option>
						<option value="high">High</option>
					</select>
				</div>
			</div>

			{/* Task grid */}
			{tasks.length === 0 ? (
				<div className="demo-panel text-center py-12">
					<p className="text-[var(--muted)]">No tasks match your filters.</p>
					<Link to="/tasks/new" className="demo-button mt-4 inline-block">
						Create your first task
					</Link>
				</div>
			) : (
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{tasks.map((task) => (
						<TaskCard key={task.id} task={task} />
					))}
				</div>
			)}
		</div>
	);
}
