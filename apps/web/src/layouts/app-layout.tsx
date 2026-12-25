import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import AppNotice from "@/components/app-notice";
import Navbar from "@/components/navbar";

export default function AppLayout() {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);

	return (
		<>
			<Navbar />
			<main className="container">
				<Outlet />
			</main>
			<AppNotice />
		</>
	);
}
