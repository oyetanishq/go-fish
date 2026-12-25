import { Outlet } from "react-router";
import Navbar from "@/components/navbar";

export default function AppLayout() {
	return (
		<>
			<Navbar />
			<main className="container">
				<Outlet />
			</main>
		</>
	);
}
