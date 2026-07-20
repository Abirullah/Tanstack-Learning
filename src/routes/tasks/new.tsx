import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { createTask } from "#/server/tasks";

// ═══════════════════════════════════════════════════════════════════════════════
// CREATE TASK FORM — Mutations with Server Functions (MERN comparison)
// ═══════════════════════════════════════════════════════════════════════════════
// In MERN you'd do:
//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     await axios.post('/api/tasks', formData)
//     navigate('/tasks')
//   }
//
// In TanStack Start:
//   1. Import the server function directly (no URL, no axios)
//   2. Wrap it with useServerFn() for React integration
//   3. Call it like a regular function — it runs on the server automatically
//   4. Navigate after success → the destination's loader re-fetches fresh data
//
// KEY INSIGHT: After createTask runs, we navigate to /tasks. The /tasks route's
// loader runs again automatically, giving us fresh data. No manual cache
// invalidation, no optimistic updates needed for basic flows.
// ═══════════════════════════════════════════════════════════════════════════════

export const Route = createFileRoute("/tasks/new")({
	component: NewTaskPage,
});

function NewTaskPage() {
	// useServerFn wraps a server function for use in event handlers
	// MERN equivalent: this replaces axios.post('/api/tasks', data)
	const createTaskFn = useServerFn(createTask);
	const navigate = useNavigate();

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setIsSubmitting(true);
		setError(null);

		const formData = new FormData(e.currentTarget);
		const title = formData.get("title") as string;
		const description = formData.get("description") as string;
		const priority = formData.get("priority") as "low" | "medium" | "high";

		if (!title.trim()) {
			setError("Title is required");
			setIsSubmitting(false);
			return;
		}

		try {
			// This calls the server function — runs on the server, returns the result
			// MERN equivalent: await axios.post('/api/tasks', { title, description, priority })
			await createTaskFn({ data: { title, description, priority } });

			// Navigate to task list — its loader will re-run and fetch fresh data
			// MERN equivalent: navigate('/tasks') + maybe queryClient.invalidateQueries()
			navigate({ to: "/tasks", search: { status: "all", priority: "all" } });
		} catch (err) {
			setError("Failed to create task. Please try again.");
			setIsSubmitting(false);
		}
	};

	return (
		<main className="demo-page">
			<div className="demo-panel max-w-2xl">
				<h1 className="mb-6 text-2xl font-bold text-[var(--sea-ink)]">
					Create New Task
				</h1>

				{error && <div className="demo-alert mb-4">{error}</div>}

				<form onSubmit={handleSubmit} className="flex flex-col gap-5">
					{/* Title field */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="title"
							className="text-sm font-medium text-[var(--sea-ink)]"
						>
							Title *
						</label>
						<input
							id="title"
							name="title"
							type="text"
							required
							placeholder="What needs to be done?"
							className="demo-input"
						/>
					</div>

					{/* Description field */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="description"
							className="text-sm font-medium text-[var(--sea-ink)]"
						>
							Description
						</label>
						<textarea
							id="description"
							name="description"
							rows={4}
							placeholder="Add details about this task..."
							className="demo-textarea"
						/>
					</div>

					{/* Priority select */}
					<div className="flex flex-col gap-1.5">
						<label
							htmlFor="priority"
							className="text-sm font-medium text-[var(--sea-ink)]"
						>
							Priority
						</label>
						<select id="priority" name="priority" className="demo-select">
							<option value="low">Low</option>
							<option value="medium">Medium</option>
							<option value="high">High</option>
						</select>
					</div>

					{/* Action buttons */}
					<div className="mt-2 flex gap-3">
						<button
							type="submit"
							disabled={isSubmitting}
							className="demo-button"
						>
							{isSubmitting ? "Creating..." : "Create Task"}
						</button>
						<button
							type="button"
							onClick={() => navigate({ to: "/tasks", search: { status: "all", priority: "all" } })}
							className="demo-button-secondary"
						>
							Cancel
						</button>
					</div>
				</form>
			</div>
		</main>
	);
}
