import { Link } from "react-router";
import CardFace from "@/components/card";
import { playerName } from "@/lib/describe";
import { scoreOf, type Game } from "@/lib/game";
import { useGameStore } from "@/store/game";
import ScoreBoard from "./score-board";

export default function FinalScore({ game }: { game: Game }) {
	const reset = useGameStore((s) => s.reset);
	const [yours, theirs] = [scoreOf(game, 0), scoreOf(game, 1)];
	const asks = game.history.filter((o) => o.kind === "ask" && o.from === 0);
	const hits = asks.filter((o) => o.kind === "ask" && o.hit).length;
	const lead = yours === theirs ? (game.over ? "It's a tie" : "Scores were level") : yours > theirs ? (game.over ? "Your team wins" : "Your team was ahead") : game.over ? "The other team wins" : "The other team was ahead";

	return (
		<div className="page final">
			<h1>{lead}</h1>
			<ScoreBoard game={game} />
			<p>{asks.length ? `You asked for ${asks.length} ${asks.length === 1 ? "card" : "cards"} and got ${hits}.` : "You didn't ask for any cards this game."}</p>
			<div className="actions">
				<button type="button" className="btn btn-primary" onClick={reset}>
					Play again
				</button>
				<Link to="/rules" className="btn">
					Rules
				</Link>
			</div>
			{!game.over && (
				<section>
					<h2>Who had what</h2>
					<dl className="hands">
						{game.hands.map((hand, p) => (
							<div key={p}>
								<dt>{playerName(p)}</dt>
								<dd className="card-row">{hand.length ? hand.map((card) => <CardFace key={card} card={card} />) : "No cards left"}</dd>
							</div>
						))}
					</dl>
				</section>
			)}
		</div>
	);
}
