import type { CSSProperties } from "react";
import { cardLabel, isRedSet, setOf, type Card } from "@/lib/cards";
import { teamOf } from "@/lib/game";

const CENTER = 280;
const RING = 225;
const SEAT = 44;

export type TableAsk = { from: number; to: number; card: Card; state: "asking" | "hit" | "miss" };

type Props = {
	counts: number[];
	label: string;
	turn?: number;
	ask?: TableAsk | null;
	selected?: number[];
	/** marks player 1 as the user */
	showYou?: boolean;
	/** seats that can be clicked; the same choice must also exist as a real control */
	selectable?: number[];
	onSelect?: (player: number) => void;
};

type Point = { x: number; y: number };

/** Player 1 sits at the bottom and the rest follow clockwise, so player 2 is on their left. */
function seatPoint(player: number, players: number): Point {
	const angle = Math.PI / 2 + (player * 2 * Math.PI) / players;
	return { x: CENTER + RING * Math.cos(angle), y: CENTER + RING * Math.sin(angle) };
}

function toward(from: Point, to: Point, distance: number): Point {
	const length = Math.hypot(to.x - from.x, to.y - from.y);
	return { x: from.x + ((to.x - from.x) / length) * distance, y: from.y + ((to.y - from.y) / length) * distance };
}

/** Neighbouring seats get a line that bows into the circle, leaving room for the card label. */
function askGeometry(a: Point, b: Point) {
	const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
	const bend = Math.max(0, 300 - Math.hypot(b.x - a.x, b.y - a.y)) * 0.6;
	const control = bend > 0 ? toward(mid, { x: CENTER, y: CENTER }, bend) : mid;
	const start = toward(a, control, SEAT + 9);
	const end = toward(b, control, SEAT + 25);
	const angle = (Math.atan2(end.y - control.y, end.x - control.x) * 180) / Math.PI;
	return {
		path: `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
		head: `translate(${end.x} ${end.y}) rotate(${angle})`,
		label: { x: (start.x + 2 * control.x + end.x) / 4, y: (start.y + 2 * control.y + end.y) / 4 },
	};
}

export default function CardTable({ counts, label, turn, ask, selected = [], showYou = true, selectable = [], onSelect }: Props) {
	const players = counts.length;
	const seats = counts.map((_, p) => seatPoint(p, players));
	const line = ask && askGeometry(seats[ask.from], seats[ask.to]);

	return (
		<svg viewBox="0 0 560 580" className="table" role="img" aria-label={label}>
			<circle cx={CENTER} cy={CENTER} r={RING} className="table-ring" />

			{seats.map(({ x, y }, p) => {
				const canSelect = selectable.includes(p);
				const classes = ["seat", `team-${teamOf(p)}`, p === turn && "is-turn", selected.includes(p) && "is-selected", canSelect && "is-selectable", counts[p] === 0 && "is-out"];
				return (
					<g key={p} className={classes.filter(Boolean).join(" ")} onClick={canSelect ? () => onSelect?.(p) : undefined}>
						<circle cx={x} cy={y} r={SEAT + 5} className="seat-halo" />
						<circle cx={x} cy={y} r={SEAT} className="seat-disc" />
						<text x={x} y={y - 1} className="seat-number">
							{p + 1}
						</text>
						<text x={x} y={y + 18} className={`seat-count ${counts[p] > 9 ? "is-long" : ""}`}>
							{counts[p]} {counts[p] === 1 ? "card" : "cards"}
						</text>
						{showYou && p === 0 && (
							<text x={x} y={y + 70} className="seat-you">
								You
							</text>
						)}
					</g>
				);
			})}

			{ask && line && (
				<g key={`${ask.from}-${ask.to}-${ask.card}`} className={`ask is-${ask.state}`}>
					<path d={line.path} className="ask-line" />
					<path d="M-6 -12 L18 0 L-6 12 z" transform={line.head} className="ask-head" />
					<AskCard card={ask.card} at={line.label} />
					{ask.state === "hit" && (
						<g className="ask-taken" style={flight(seats[ask.to], seats[ask.from])}>
							<AskCard card={ask.card} at={{ x: 0, y: 0 }} />
						</g>
					)}
				</g>
			)}
		</svg>
	);
}

function AskCard({ card, at }: { card: Card; at: Point }) {
	return (
		<g className="ask-tag">
			<rect x={at.x - 32} y={at.y - 21} width="64" height="42" rx="10" className="ask-card" />
			<text x={at.x} y={at.y + 8} className={`ask-label ${isRedSet(setOf(card)) ? "is-red" : ""}`}>
				{cardLabel(card)}
			</text>
		</g>
	);
}

/** On a hit, the card travels from the player who had it to the player who asked. */
const flight = (from: Point, to: Point) => ({ "--from-x": `${from.x}px`, "--from-y": `${from.y}px`, "--to-x": `${to.x}px`, "--to-y": `${to.y}px` }) as CSSProperties;
