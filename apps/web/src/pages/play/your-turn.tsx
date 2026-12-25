import { useState, type ReactNode } from "react";
import SuitGrid from "@/components/suit-grid";
import { cardLabel, cardsInSet, isRedSet, setName, setOf, type Card } from "@/lib/cards";
import { playerName } from "@/lib/describe";
import { focusOnMount } from "@/lib/focus";
import { askableCards, askableOpponents, teamMembers, teamOf, type Game } from "@/lib/game";
import { USER, useGameStore } from "@/store/game";

type Props = { game: Game; opponent: number | null; onOpponent: (player: number) => void };

export default function YourTurn({ game, opponent, onOpponent, endButton }: Props & { endButton: ReactNode }) {
	const canAsk = askableOpponents(game, USER).length > 0 && askableCards(game, USER).length > 0;
	const [mode, setMode] = useState<"ask" | "claim">("ask");
	const active = canAsk ? mode : "claim";

	return (
		<section ref={focusOnMount} tabIndex={-1} className="turn-panel" aria-label="Your turn">
			<div className="turn-head">
				{canAsk ? (
					<fieldset>
						<legend className="visually-hidden">What do you want to do?</legend>
						<div className="pills">
							{(["ask", "claim"] as const).map((option) => (
								<label key={option} className="pill">
									<input type="radio" name="mode" checked={active === option} onChange={() => setMode(option)} />
									{option === "ask" ? "Ask for a card" : "Claim a half-suit"}
								</label>
							))}
						</div>
					</fieldset>
				) : (
					<p className="note">There is nothing left for you to ask, so you need to claim a half-suit.</p>
				)}
				{endButton}
			</div>
			{active === "ask" ? <AskForm game={game} opponent={opponent} onOpponent={onOpponent} /> : <ClaimForm game={game} />}
		</section>
	);
}

function AskForm({ game, opponent, onOpponent }: Props) {
	const [card, setCard] = useState<Card | null>(null);
	const play = useGameStore((s) => s.play);
	const cards = askableCards(game, USER);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				if (opponent !== null && card !== null) play({ kind: "ask", from: USER, to: opponent, card });
			}}
		>
			<fieldset className="pick-player">
				<legend>Who?</legend>
				<div className="pills">
					{askableOpponents(game, USER).map((p) => (
						<label key={p} className="pill">
							<input type="radio" name="opponent" checked={opponent === p} onChange={() => onOpponent(p)} />
							<span className="visually-hidden">Player </span>
							{p + 1}
						</label>
					))}
				</div>
			</fieldset>
			<fieldset>
				<legend>Which card?</legend>
				<SuitGrid
					cards={cards}
					renderCard={(c) => (
						<label key={c} className={`card-face is-choice ${isRedSet(setOf(c)) ? "is-red" : ""}`}>
							<input type="radio" name="card" checked={card === c} onChange={() => setCard(c)} />
							{cardLabel(c)}
						</label>
					)}
				/>
			</fieldset>
			<button type="submit" className="btn btn-primary" disabled={opponent === null || card === null}>
				{opponent !== null && card !== null ? `Ask player ${opponent + 1} for the ${cardLabel(card)}` : "Pick a player and a card"}
			</button>
		</form>
	);
}

function ClaimForm({ game }: { game: Game }) {
	const open = game.sets.map((_, set) => set).filter((set) => game.sets[set] === null);
	const [set, setSet] = useState(() => mostHeldSet(game, open));
	const [named, setNamed] = useState<Record<Card, number>>({});
	const play = useGameStore((s) => s.play);
	const team = teamMembers(game, teamOf(USER));
	const cards = cardsInSet(set);
	const holders = cards.map((card) => (game.hands[USER].includes(card) ? USER : named[card]));
	const complete = holders.every((p) => p !== undefined);

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				if (complete) play({ kind: "claim", by: USER, set, holders });
			}}
		>
			<label className="field">
				Half-suit
				<select value={set} onChange={(event) => setSet(Number(event.target.value))}>
					{open.map((s) => (
						<option key={s} value={s}>
							{setName(s)}
						</option>
					))}
				</select>
			</label>
			<fieldset>
				<legend>Who has each card?</legend>
				<div className="claim-grid">
					{cards.map((card, i) =>
						holders[i] === USER ? (
							<p key={card} className="field">
								<span className={isRedSet(set) ? "is-red" : ""}>{cardLabel(card)}</span>
								<span className="field-fixed">You</span>
							</p>
						) : (
							<label key={card} className="field">
								<span className={isRedSet(set) ? "is-red" : ""}>{cardLabel(card)}</span>
								<select value={named[card] ?? ""} onChange={(event) => setNamed({ ...named, [card]: Number(event.target.value) })}>
									<option value="" disabled>
										Choose
									</option>
									{team
										.filter((p) => p !== USER)
										.map((p) => (
											<option key={p} value={p}>
												{playerName(p)}
											</option>
										))}
								</select>
							</label>
						),
					)}
				</div>
			</fieldset>
			<button type="submit" className="btn btn-primary" disabled={!complete}>
				Claim the {setName(set)}
			</button>
		</form>
	);
}

function mostHeldSet(game: Game, open: number[]) {
	const held = (set: number) => game.hands[USER].filter((card) => setOf(card) === set).length;
	return open.reduce((best, set) => (held(set) > held(best) ? set : best), open[0]);
}
