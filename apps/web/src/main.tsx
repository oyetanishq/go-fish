import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";

import { BrowserRouter, Route, Routes } from "react-router";

import AppLayout from "@/layouts/app-layout";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import Play from "@/pages/play";
import Recall from "@/pages/recall";
import Rules from "@/pages/rules";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<Routes>
				<Route element={<AppLayout />}>
					<Route path="/" element={<Home />} />
					<Route path="/rules" element={<Rules />} />
					<Route path="/play" element={<Play />} />
					<Route path="/recall" element={<Recall />} />
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</BrowserRouter>
	</StrictMode>,
);
