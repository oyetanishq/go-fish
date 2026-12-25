import { useState } from "react";
import CardFace from "@/components/card";
import CardTable, { type TableAsk } from "@/components/card-table";
import SuitGrid from "@/components/suit-grid";
import { cardLabel, cardsInSet } from "@/lib/cards";
import { describeMove, describeOutcome, historyLine, playerName } from "@/lib/describe";
import { focusOnMount } from "@/lib/focus";
import { askableOpponents, type Game } from "@/lib/game";
import { USER, useGameStore } from "@/store/game";
import ScoreBoard from "./score-board";
import YourTurn from "./your-turn";

export default function GameBoard({ game }: { game: Game }) {
	const next = useGameStore((s) => s.next);
	const [opponent, setOpponent] = useState<number | null>(null);
	const [showHistory, setShowHistory] = useState(false);

	const { pending, last, turn } = game;
	const yourTurn = !pending && turn === USER;
	const opponents = yourTurn ? askableOpponents(game, USER) : [];
	const picked = opponent !== null && opponents.includes(opponent) ? opponent : null;
	const status = pending ? describeMove(pending) : last ? describeOutcome(last) : { title: "Cards are dealt", detail: `${playerName(turn)} ${turn === USER ? "go" : "goes"} first.` };
	const shown = pending ?? last;
	const actual = !pending && last?.kind === "claim" ? last.actual : null;

	return (
		<div className="board">
			<h1 className="visually-hidden">Game in progress</h1>
			<div className="board-table">
				<ScoreBoard game={game} />
				<CardTable
					counts={game.hands.map((hand) => hand.length)}
					turn={turn}
					ask={tableAsk(game)}
					selected={picked === null ? [] : [picked]}
					selectable={opponents}
					onSelect={setOpponent}
					label={`${game.hands.length} players in a circle. ${status.title}.`}
				/>
			</div>

			<div className="board-side">
				<div className={`status ${yourTurn ? "is-your-turn" : ""}`} aria-live="polite">
					<h2 className={last?.kind === "ask" ? (last.hit ? "is-hit" : "is-miss") : ""}>{status.title}</h2>
					<p>{status.detail}</p>
				</div>

				{!yourTurn && (
					<div className="controls">
						<button ref={focusOnMount} type="button" className="btn btn-primary" onClick={next}>
							Next
						</button>
						<EndButton />
					</div>
				)}

				{shown?.kind === "claim" && (
					<ul className="claim-list">
						{cardsInSet(shown.set).map((card, i) => {
							const holder = actual?.[i] ?? shown.holders[i];
							const wrong = holder !== shown.holders[i];
							return (
								<li key={card} className={wrong ? "is-miss" : ""}>
									{cardLabel(card)}: {playerName(shown.holders[i])}
									{wrong && `, but it was ${holder === USER ? "you" : playerName(holder)}`}
								</li>
							);
						})}
					</ul>
				)}

				<section className="hand" aria-labelledby="hand-title">
					<h2 id="hand-title">Your hand</h2>
					{game.hands[USER].length ? (
						<SuitGrid cards={game.hands[USER]} renderCard={(card) => <CardFace key={card} card={card} />} />
					) : (
						<p className="note">You have no cards left. Your teammates play on.</p>
					)}
				</section>

				{yourTurn && <YourTurn key={game.history.length} game={game} opponent={picked} onOpponent={setOpponent} endButton={<EndButton />} />}

				<section className="history">
					<button type="button" className="btn-text" aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)}>
						{showHistory ? "Hide history" : "Show history"}
					</button>
					{showHistory &&
						(game.history.length ? (
							<ol reversed>
								{[...game.history].reverse().map((outcome, i) => (
									<li key={game.history.length - i}>{historyLine(outcome)}</li>
								))}
							</ol>
						) : (
							<p className="note">Past asks and claims will be listed here.</p>
						))}
				</section>
			</div>
		</div>
	);
}

function tableAsk({ pending, last }: Game): TableAsk | null {
	if (pending) return pending.kind === "ask" ? { ...pending, state: "asking" } : null;
	return last?.kind === "ask" ? { ...last, state: last.hit ? "hit" : "miss" } : null;
}

function EndButton() {
	const [confirming, setConfirming] = useState(false);
	const end = useGameStore((s) => s.end);

	if (!confirming) {
		return (
			<button type="button" className="btn" onClick={() => setConfirming(true)}>
				End
			</button>
		);
	}
	return (
		<div className="confirm" role="group" aria-label="End this game?">
			<button type="button" className="btn btn-danger" onClick={end}>
				End game
			</button>
			<button type="button" className="btn" autoFocus onClick={() => setConfirming(false)}>
				Keep playing
			</button>
		</div>
	);
}
