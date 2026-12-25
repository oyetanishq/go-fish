import { Link, NavLink } from "react-router";

export default function Navbar() {
	return (
		<header className="navbar">
			<div className="container navbar-inner">
				<Link to="/" className="wordmark">
					Go Fish
				</Link>
				<nav aria-label="Main">
					<NavLink to="/rules">Rules</NavLink>
					<NavLink to="/play">Play</NavLink>
					<NavLink to="/recall">Recall</NavLink>
				</nav>
			</div>
		</header>
	);
}
