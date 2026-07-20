import { Link } from "@tanstack/react-router";
import { CheckSquare, LayoutDashboard, Plus, Info } from "lucide-react";

/**
 * MERN COMPARISON:
 * In React Router (MERN), you'd use <NavLink> with a className function:
 *   <NavLink to="/tasks" className={({isActive}) => isActive ? 'active' : ''}>
 *
 * In TanStack Router, you use <Link> with `activeProps` — it automatically
 * merges these props when the route is active. Cleaner and type-safe.
 */

export function Navbar() {
	return (
		<header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--surface)]/80 backdrop-blur-md">
			<nav className="page-wrap flex items-center justify-between py-3">
				<Link to="/" className="flex items-center gap-2 text-lg font-bold text-[var(--sea-ink)]">
					<CheckSquare className="h-5 w-5 text-[var(--lagoon)]" />
					<span>TaskFlow</span>
				</Link>

				<div className="flex items-center gap-1">
					{/*
						activeProps: when this route is active, these props get merged in.
						activeOptions: { exact: true } means only active on exact match (not child routes)
					*/}
					<Link
						to="/"
						activeProps={{ className: "bg-[var(--chip)] text-[var(--lagoon)]" }}
						activeOptions={{ exact: true }}
						className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--sea-ink)] transition-colors hover:bg-[var(--chip)]"
					>
						<LayoutDashboard className="h-4 w-4" />
						Dashboard
					</Link>

					<Link
						to="/tasks"
						search={{ status: "all", priority: "all" }}
						activeProps={{ className: "bg-[var(--chip)] text-[var(--lagoon)]" }}
						className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--sea-ink)] transition-colors hover:bg-[var(--chip)]"
					>
						<CheckSquare className="h-4 w-4" />
						Tasks
					</Link>

					<Link
						to="/tasks/new"
						activeProps={{ className: "bg-[var(--lagoon)] text-white" }}
						className="flex items-center gap-1.5 rounded-lg bg-[var(--lagoon)]/10 px-3 py-2 text-sm font-medium text-[var(--lagoon)] transition-colors hover:bg-[var(--lagoon)] hover:text-white"
					>
						<Plus className="h-4 w-4" />
						New Task
					</Link>

					<Link
						to="/about"
						activeProps={{ className: "bg-[var(--chip)] text-[var(--lagoon)]" }}
						className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[var(--sea-ink)] transition-colors hover:bg-[var(--chip)]"
					>
						<Info className="h-4 w-4" />
						About
					</Link>
				</div>
			</nav>
		</header>
	);
}
