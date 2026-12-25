import { useState } from "react";
import CardTable from "@/components/card-table";
import { cardLabel } from "@/lib/cards";
import { focusOnMount } from "@/lib/focus";
import { playerLabel, type Round } from "@/lib/recall";

export default function Watch({ round, onDone }: { round: Round; onDone: () => void }) {
	const [index, setIndex] = useState(0);
	const ask = round.asks[index];
	const isLast = index === round.asks.length - 1;
	const title = `${playerLabel(ask.from)} asks ${playerLabel(ask.to)} for the ${cardLabel(ask.card)}`;

	return (
		<div className="board">
			<h1 className="visually-hidden">Recall check: watch the asks</h1>
			<CardTable counts={ask.counts} turn={ask.from} ask={{ ...ask, state: ask.hit ? "hit" : "miss" }} showYou={false} label={`${round.startCounts.length} players in a circle. ${title}.`} />
			<div className="board-side">
				<p className="note">
					Ask {index + 1} of {round.asks.length}
				</p>
				<div className="status" aria-live="polite">
					<h2>{title}</h2>
					<p className={ask.hit ? "is-hit" : "is-miss"}>{ask.hit ? "Hit. They take the card." : "Miss."}</p>
				</div>
				<div className="controls">
					<button ref={focusOnMount} type="button" className="btn btn-primary" onClick={() => (isLast ? onDone() : setIndex(index + 1))}>
						{isLast ? "Start questions" : "Next"}
					</button>
				</div>
			</div>
		</div>
	);
}
