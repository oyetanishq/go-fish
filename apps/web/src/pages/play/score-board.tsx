import { setName } from "@/lib/cards";
import { teamName } from "@/lib/describe";
import { scoreOf, type Game } from "@/lib/game";

export default function ScoreBoard({ game }: { game: Game }) {
	return (
		<section aria-label="Scores" className="scores">
			<dl>
				{([0, 1] as const).map((team) => (
					<div key={team} className={`score team-${team}`}>
						<dt>{teamName(team)}</dt>
						<dd key={scoreOf(game, team)} className={scoreOf(game, team) ? "is-scored" : ""}>
							{scoreOf(game, team)}
						</dd>
					</div>
				))}
			</dl>
			<ul className="sets" aria-label="Half-suits">
				{game.sets.map((result, set) => (
					<li key={set} className={result === null ? "" : result === "void" ? "is-void" : `team-${result}`}>
						{setName(set)}
						{result !== null && <span className="visually-hidden">: {result === "void" ? "nobody scored" : teamName(result)}</span>}
					</li>
				))}
			</ul>
		</section>
	);
}
