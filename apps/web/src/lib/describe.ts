import { cardLabel, setName, setOf } from "./cards";
import { teamOf, type Move, type Outcome, type Team } from "./game";

export const playerName = (player: number) => (player === 0 ? "You" : `Player ${player + 1}`);
export const teamName = (team: Team) => (team === 0 ? "Your team" : "Other team");
const inSentence = (player: number) => (player === 0 ? "you" : playerName(player));
const verb = (player: number, you: string, they: string) => (player === 0 ? you : they);

type Description = { title: string; detail: string };

export function describeMove(move: Move): Description {
	if (move.kind === "claim") {
		return {
			title: `${playerName(move.by)} ${verb(move.by, "claim", "claims")} the ${setName(move.set)}`,
			detail: "Press Next to see if every card was placed correctly.",
		};
	}
	const { from, to, card } = move;
	return {
		title: `${playerName(from)} ${verb(from, "ask", "asks")} ${inSentence(to)} for the ${cardLabel(card)}`,
		detail: `So ${inSentence(from)} must hold another card from the ${setName(setOf(card))}, but not the ${cardLabel(card)}.`,
	};
}

export function describeOutcome(outcome: Outcome): Description {
	if (outcome.kind === "claim") {
		const team = teamOf(outcome.by);
		const name = setName(outcome.set);
		if (outcome.result === team) return { title: "Correct claim", detail: `${teamName(team)} scores the ${name}.` };
		if (outcome.result === "void") return { title: "Wrong holders", detail: `${teamName(team)} had all six ${name}, but not where they said. Nobody scores.` };
		return { title: "Wrong claim", detail: `${teamName(outcome.result)} held some of the ${name}, so they score it.` };
	}
	const { from, to, card, hit } = outcome;
	return hit
		? { title: `Hit: ${inSentence(to)} had the ${cardLabel(card)}`, detail: `${playerName(from)} now ${verb(from, "hold", "holds")} it and ${verb(from, "go", "goes")} again.` }
		: { title: `Miss: ${inSentence(to)} ${verb(to, "don't", "doesn't")} have the ${cardLabel(card)}`, detail: `The turn passes to ${inSentence(to)}.` };
}

export function historyLine(outcome: Outcome): string {
	const { title } = describeMove(outcome);
	if (outcome.kind === "ask") return `${title}: ${outcome.hit ? "hit" : "miss"}`;
	return `${title}: ${outcome.result === "void" ? "nobody scores" : `${teamName(outcome.result).toLowerCase()} scores`}`;
}
