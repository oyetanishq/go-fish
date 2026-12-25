import type { ReactNode } from "react";
import { SUIT_SYMBOLS, isRedSet, setOf, type Card } from "@/lib/cards";

type Props = { cards: Card[]; renderCard: (card: Card) => ReactNode };

/** Low cards on the left, high on the right, one row per suit. Empty rows stay so every suit keeps its place. */
export default function SuitGrid({ cards, renderCard }: Props) {
	return (
		<div className="suit-grid">
			<span />
			<span>Low</span>
			<span>High</span>
			{SUIT_SYMBOLS.map((symbol, suit) => {
				const low = suit * 2;
				return (
					<div key={symbol} className="suit-row">
						<span className={isRedSet(low) ? "is-red" : ""}>{symbol}</span>
						{[low, low + 1].map((set) => (
							<div key={set} className="suit-cards">
								{cards.filter((card) => setOf(card) === set).map(renderCard)}
							</div>
						))}
					</div>
				);
			})}
		</div>
	);
}
