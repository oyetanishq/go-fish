import { useState } from "react";
import { newRound, type Round } from "@/lib/recall";
import Quiz from "./quiz";
import Results from "./results";
import RecallSetup, { type Settings } from "./setup";
import Watch from "./watch";

type Stage = { name: "setup" } | { name: "watch" | "quiz"; round: Round } | { name: "results"; round: Round; answers: number[][] };

export default function Recall() {
	return (
		<>
			<title>Recall check | Go Fish</title>
			<RecallRound />
		</>
	);
}

function RecallRound() {
	const [settings, setSettings] = useState<Settings>({ players: 6, asks: 10 });
	const [stage, setStage] = useState<Stage>({ name: "setup" });
	const start = () => setStage({ name: "watch", round: newRound(settings.players, settings.asks) });

	switch (stage.name) {
		case "setup":
			return <RecallSetup settings={settings} onChange={setSettings} onStart={start} />;
		case "watch":
			return <Watch round={stage.round} onDone={() => setStage({ name: "quiz", round: stage.round })} />;
		case "quiz":
			return <Quiz round={stage.round} onDone={(answers) => setStage({ name: "results", round: stage.round, answers })} />;
		case "results":
			return <Results round={stage.round} answers={stage.answers} onAgain={start} onSettings={() => setStage({ name: "setup" })} />;
	}
}
