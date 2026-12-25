import { Link } from "react-router";
import CardTable from "@/components/card-table";
import { useGameStore } from "@/store/game";

const EXAMPLE_ASK = { from: 0, to: 3, card: 2, state: "asking" } as const;

export default function Home() {
	const inProgress = useGameStore((s) => s.game !== null && !s.ended);

	return (
		<div className="home">
			<title>Go Fish: practise Literature</title>
			<div className="home-copy">
				<h1>Every ask gives something away</h1>
				<p className="lead">Practise Literature, the team version of Go Fish, one ask at a time.</p>
				<div className="actions">
					<Link to="/play" className="btn btn-primary">
						{inProgress ? "Continue" : "Play"}
					</Link>
					<Link to="/rules" className="btn">
						Rules
					</Link>
					<Link to="/recall" className="btn">
						Recall
					</Link>
				</div>
			</div>
			<CardTable counts={[8, 8, 8, 8, 8, 8]} turn={0} ask={EXAMPLE_ASK} label="Six players in a circle. Player 1 asks player 4 for the 4 of hearts." />
		</div>
	);
}
