import { CheckCircle, Circle, Clock, ListTodo } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// TASK STATS COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
// This is a simple presentational component — receives data as props.
// The key lesson is WHERE the data comes from: the route's loader.
// In MERN you'd fetch this data in useEffect and pass it down as props too,
// but the difference is the loader handles the fetch BEFORE the component mounts.
// ═══════════════════════════════════════════════════════════════════════════════

type Stats = {
	total: number;
	todo: number;
	inProgress: number;
	done: number;
};

export function TaskStats({ stats }: { stats: Stats }) {
	const cards = [
		{
			label: "Total Tasks",
			value: stats.total,
			icon: ListTodo,
			color: "var(--lagoon)",
		},
		{
			label: "To Do",
			value: stats.todo,
			icon: Circle,
			color: "var(--sand)",
		},
		{
			label: "In Progress",
			value: stats.inProgress,
			icon: Clock,
			color: "var(--palm)",
		},
		{
			label: "Completed",
			value: stats.done,
			icon: CheckCircle,
			color: "var(--foam)",
		},
	];

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{cards.map((card) => (
				<div key={card.label} className="demo-card flex items-center gap-4 p-4">
					<card.icon size={32} style={{ color: card.color }} />
					<div>
						<p className="text-sm opacity-70">{card.label}</p>
						<p className="text-2xl font-bold">{card.value}</p>
					</div>
				</div>
			))}
		</div>
	);
}
