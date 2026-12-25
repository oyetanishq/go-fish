import { Link } from "react-router";

export default function NotFound() {
	return (
		<div className="page">
			<title>Page not found | Go Fish</title>
			<h1>Page not found</h1>
			<Link to="/" className="btn">
				Go home
			</Link>
		</div>
	);
}
