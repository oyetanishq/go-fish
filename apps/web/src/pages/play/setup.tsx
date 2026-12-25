import { useState } from "react";
import CardTable from "@/components/card-table";
import PillChoice from "@/components/pill-choice";
import { PLAYER_COUNTS, dealCounts } from "@/lib/game";
import { useGameStore } from "@/store/game";

export default function Setup() {
	const [players, setPlayers] = useState(6);
	const start = useGameStore((s) => s.start);

	return (
		<div className="home">
			<form
				className="home-copy"
				onSubmit={(event) => {
					event.preventDefault();
					start(players);
				}}
			>
				<h1>Set up the table</h1>
				<PillChoice legend="How many players, including you?" name="players" options={PLAYER_COUNTS} value={players} onChange={setPlayers} />
				<p className="note">
					Two teams of {players / 2}. You are player 1, and the bots play everyone else.
				</p>
				<button type="submit" className="btn btn-primary">
					Start game
				</button>
			</form>
			<CardTable counts={dealCounts(players)} label={`${players} players in a circle, with you at the bottom.`} />
		</div>
	);
}
