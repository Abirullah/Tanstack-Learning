import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getTask, updateTask, deleteTask } from "#/server/tasks";
import {
	ArrowLeft,
	Calendar,
	Edit3,
	Flag,
	Save,
	Trash2,
	X,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// DYNAMIC ROUTE — $taskId.tsx (MERN comparison)
// ═══════════════════════════════════════════════════════════════════════════════
// The $ prefix in the filename creates a dynamic route parameter.
//
// In MERN with React Router:
//   <Route path="/tasks/:taskId" element={<TaskDetail />} />
//   const { taskId } = useParams()
//   useEffect(() => { fetch(`/api/tasks/${taskId}`).then(setTask) }, [taskId])
//
// In TanStack Start:
//   - File is named $taskId.tsx → creates /tasks/:taskId route automatically
//   - loader receives { params: { taskId } } → fetches data on the SERVER
//   - Component calls Route.useLoaderData() → data is already there, SSR'd
//
// BIG DIFFERENCE: The data is fetched BEFORE the page renders.
// No loading spinners, no null checks, no "data && <Component />" patterns.
// ═══════════════════════════════════════════════════════════════════════════════

export const Route = createFileRoute("/tasks/$taskId")({
	// The loader receives params automatically — no useParams() needed
	// MERN equivalent: combining useParams() + useEffect fetch into one function
	loader: async ({ params }) => {
		return await getTask({ data: params.taskId });
	},
	component: TaskDetail,
});

function TaskDetail() {
	const task = Route.useLoaderData();
	const navigate = useNavigate(); 
	const [isEditing, setIsEditing] = useState(false);
	const [editForm, setEditForm] = useState({
		title: task.title,
		description: task.description,
		priority: task.priority,
	});

	// useServerFn wraps our server function for client-side use
	// MERN equivalent: const handleUpdate = async () => { await axios.put(...) }
	const updateTaskFn = useServerFn(updateTask);
	const deleteTaskFn = useServerFn(deleteTask);

	const handleStatusChange = async (newStatus: typeof task.status) => {
		await updateTaskFn({ data: { id: task.id, status: newStatus } });
		// Navigate to same route → triggers loader re-run → fresh data
		// MERN equivalent: calling refetch() or invalidateQueries()
		navigate({ to: "/tasks/$taskId", params: { taskId: task.id } });
	};

	const handleSaveEdit = async () => {
		await updateTaskFn({
			data: {
				id: task.id,
				title: editForm.title,
				description: editForm.description,
				priority: editForm.priority,
			},
		});
		setIsEditing(false);
		navigate({ to: "/tasks/$taskId", params: { taskId: task.id } });
	};

	const handleDelete = async () => {
		if (!confirm("Are you sure you want to delete this task?")) return;
		await deleteTaskFn({ data: task.id });
		// After delete, navigate away — the task no longer exists
		navigate({ to: "/tasks", search: { status: "all", priority: "all" } });
	};

	const statusOptions = [
		{ value: "todo", label: "To Do", color: "bg-blue-100 text-blue-800" },
		{
			value: "in-progress",
			label: "In Progress",
			color: "bg-amber-100 text-amber-800",
		},
		{ value: "done", label: "Done", color: "bg-emerald-100 text-emerald-800" },
	] as const;

	const priorityColors = {
		low: "text-emerald-600",
		medium: "text-amber-600",
		high: "text-rose-600",
	};

	return (
		<main className="demo-page">
			{/* Back button */}
			<button
				type="button"
				onClick={() => navigate({ to: "/tasks", search: { status: "all", priority: "all" } })}
				className="mb-6 flex items-center gap-2 text-sm text-[var(--sea-ink)]/60 hover:text-[var(--sea-ink)] transition-colors"
			>
				<ArrowLeft size={16} />
				Back to tasks
			</button>

			<div className="demo-panel">
				{/* Header */}
				<div className="flex items-start justify-between gap-4 mb-6">
					<div className="flex-1">
						{isEditing ? (
							<input
								type="text"
								value={editForm.title}
								onChange={(e) =>
									setEditForm((f) => ({ ...f, title: e.target.value }))
								}
								className="demo-input text-xl font-bold"
							/>
						) : (
							<h1 className="text-2xl font-bold text-[var(--sea-ink)]">
								{task.title}
							</h1>
						)}
					</div>
					<div className="flex gap-2">
						{isEditing ? (
							<>
								<button
									type="button"
									onClick={handleSaveEdit}
									className="demo-button flex items-center gap-1.5"
								>
									<Save size={14} />
									Save
								</button>
								<button
									type="button"
									onClick={() => {
										setIsEditing(false);
										setEditForm({
											title: task.title,
											description: task.description,
											priority: task.priority,
										});
									}}
									className="demo-button-secondary flex items-center gap-1.5"
								>
									<X size={14} />
									Cancel
								</button>
							</>
						) : (
							<>
								<button
									type="button"
									onClick={() => setIsEditing(true)}
									className="demo-button-secondary flex items-center gap-1.5"
								>
									<Edit3 size={14} />
									Edit
								</button>
								<button
									type="button"
									onClick={handleDelete}
									className="demo-button-danger flex items-center gap-1.5"
								>
									<Trash2 size={14} />
									Delete
								</button>
							</>
						)}
					</div>
				</div>

				{/* Meta info */}
				<div className="flex flex-wrap gap-4 mb-6 text-sm text-[var(--sea-ink)]/60">
					<span className="flex items-center gap-1.5">
						<Calendar size={14} />
						Created {new Date(task.createdAt).toLocaleDateString()}
					</span>
					<span
						className={`flex items-center gap-1.5 ${priorityColors[task.priority]}`}
					>
						<Flag size={14} />
						{task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}{" "}
						priority
					</span>
				</div>

				{/* Description */}
				<div className="mb-8">
					<h2 className="text-sm font-semibold text-[var(--sea-ink)]/70 mb-2">
						Description
					</h2>
					{isEditing ? (
						<>
							<textarea
								value={editForm.description}
								onChange={(e) =>
									setEditForm((f) => ({ ...f, description: e.target.value }))
								}
								rows={4}
								className="demo-textarea"
							/>
							<div className="mt-3">
								<label className="text-sm font-medium text-[var(--sea-ink)]/70 block mb-1">
									Priority
								</label>
								<select
									value={editForm.priority}
									onChange={(e) =>
										setEditForm((f) => ({
											...f,
											priority: e.target.value as "low" | "medium" | "high",
										}))
									}
									className="demo-select"
								>
									<option value="low">Low</option>
									<option value="medium">Medium</option>
									<option value="high">High</option>
								</select>
							</div>
						</>
					) : (
						<p className="text-[var(--sea-ink)]/80 leading-relaxed">
							{task.description}
						</p>
					)}
				</div>

				{/* Status change section */}
				<div>
					<h2 className="text-sm font-semibold text-[var(--sea-ink)]/70 mb-3">
						Status
					</h2>
					<div className="flex flex-wrap gap-2">
						{statusOptions.map((option) => (
							<button
								key={option.value}
								type="button"
								onClick={() => handleStatusChange(option.value)}
								className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
									task.status === option.value
										? `${option.color} ring-2 ring-offset-2 ring-current`
										: "bg-[var(--surface)] text-[var(--sea-ink)]/60 hover:bg-[var(--surface-alt)]"
								}`}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>
			</div>
		</main>
	);
}
