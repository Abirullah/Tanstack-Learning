import { createFileRoute } from "@tanstack/react-router";
import { getTaskStats } from "#/server/tasks";
import { TaskStats } from "#/components/TaskStats";

// ═══════════════════════════════════════════════════════════════════════════════
// ROUTE LOADER — Data Fetching (MERN comparison)
// ═══════════════════════════════════════════════════════════════════════════════
// In MERN, you'd fetch data inside the component:
//   function Dashboard() {
//     const [stats, setStats] = useState(null)
//     const [loading, setLoading] = useState(true)
//     useEffect(() => {
//       fetch('/api/tasks/stats').then(r => r.json()).then(setStats).finally(() => setLoading(false))
//     }, [])
//     if (loading) return <Spinner />
//     ...
//   }
//
// In TanStack Start, the `loader` runs BEFORE the component renders:
// 1. On initial page load → runs on the SERVER (SSR), HTML arrives with data already in it
// 2. On client navigation → runs on the CLIENT, data is ready before the component mounts
//
// Result: No loading states needed. No useEffect. No useState for fetched data.
// The component receives fully-loaded data via `Route.useLoaderData()`.
// ═══════════════════════════════════════════════════════════════════════════════

export const Route = createFileRoute("/")({
	loader: async () => {
		return await getTaskStats();
	},
	component: Dashboard,
});

function Dashboard() {
	// This data is ALREADY available — no loading spinner needed
	// In MERN you'd check `if (!stats) return <Loading />`... not here!
	const stats = Route.useLoaderData();

	return (
		<main className="demo-page">
			<section className="rise-in">
				<p className="island-kicker mb-3">Task Manager</p>
				<h1 className="display-title mb-5 text-4xl font-bold tracking-tight text-[var(--sea-ink)] sm:text-5xl">
					Dashboard
				</h1>
				<p className="mb-8 text-lg text-[var(--sea-ink)]/70">
					Overview of your tasks — data loaded via route loader (no useEffect!)
				</p>

				<TaskStats stats={stats} />
			</section>
		</main>
	);
}
