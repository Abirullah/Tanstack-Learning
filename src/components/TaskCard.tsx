import type { Task } from "#/server/tasks";
import { Link } from "@tanstack/react-router";

// Reusable task card — displays a single task in the list
export function TaskCard({ task }: { task: Task }) {
	const priorityColors = {
		low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
		medium:
			"bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
		high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
	};

	const statusColors = {
		todo: "bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300",
		"in-progress":
			"bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
		done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
	};

	const statusLabels = {
		todo: "To Do",
		"in-progress": "In Progress",
		done: "Done",
	};

	return (
		<Link
			to="/tasks/$taskId"
			params={{ taskId: task.id }}
			className="demo-list-item block transition-transform hover:scale-[1.01]"
		>
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0 flex-1">
					<h3 className="font-semibold text-[var(--sea-ink)]">{task.title}</h3>
					<p className="mt-1 text-sm text-[var(--sea-ink)]/60 line-clamp-2">
						{task.description}
					</p>
				</div>
				<div className="flex flex-col items-end gap-2">
					<span
						className={`demo-pill text-xs ${priorityColors[task.priority]}`}
					>
						{task.priority}
					</span>
					<span className={`demo-pill text-xs ${statusColors[task.status]}`}>
						{statusLabels[task.status]}
					</span>
				</div>
			</div>
		</Link>
	);
}
