import { useRegisterSW } from "virtual:pwa-register/react";

/** Registers the service worker, and says when the app is ready offline or has an update. */
export default function AppNotice() {
	const {
		needRefresh: [needRefresh, setNeedRefresh],
		offlineReady: [offlineReady, setOfflineReady],
		updateServiceWorker,
	} = useRegisterSW({
		onRegisteredSW: (_url, registration) => {
			// An installed app can stay open for days, so look for updates whenever it comes back into view.
			document.addEventListener("visibilitychange", () => {
				if (document.visibilityState === "visible") registration?.update().catch(() => {});
			});
		},
	});

	const dismiss = () => {
		setNeedRefresh(false);
		setOfflineReady(false);
	};

	return (
		<div role="status">
			{(needRefresh || offlineReady) && (
				<div className="notice">
					<p>{needRefresh ? "New version available" : "Ready to play offline"}</p>
					{needRefresh && (
						<button type="button" className="btn btn-primary" onClick={() => updateServiceWorker()}>
							Reload
						</button>
					)}
					<button type="button" className="btn" onClick={dismiss}>
						{needRefresh ? "Later" : "OK"}
					</button>
				</div>
			)}
		</div>
	);
}
