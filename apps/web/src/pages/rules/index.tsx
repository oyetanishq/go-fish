import { Link } from "react-router";
import CardFace from "@/components/card";
import CardTable from "@/components/card-table";
import { cardsInSet, type Card } from "@/lib/cards";
import { dealCounts } from "@/lib/game";

const LOW_SPADES = cardsInSet(6);
const HIGH_HEARTS = cardsInSet(1);
const EXAMPLE_ASK = { from: 2, to: 5, card: HIGH_HEARTS[2], state: "miss" } as const;
const JACK = <span className="is-red">J♥</span>;

function CardRow({ cards }: { cards: Card[] }) {
	return (
		<div className="card-row">
			{cards.map((card) => (
				<CardFace key={card} card={card} />
			))}
		</div>
	);
}

export default function Rules() {
	return (
		<article className="page rules">
			<title>Rules | Go Fish</title>
			<h1>How to play Literature</h1>
			<p className="lead">Two teams race to collect half-suits by asking each other for cards.</p>

			<figure>
				<CardTable counts={dealCounts(6)} turn={2} ask={EXAMPLE_ASK} label="Six players in a circle. Player 3 asks player 6 for the jack of hearts and misses." />
				<figcaption>Player 3 asks player 6 for the {JACK} and misses. Blue is your team.</figcaption>
			</figure>

			<section>
				<h2>The deck</h2>
				<p>Take out the 8s and 48 cards are left. They form eight half-suits of six cards: a low one (2 to 7) and a high one (9 to ace) in each suit.</p>
				<dl className="examples">
					<div>
						<dt>Low spades</dt>
						<dd>
							<CardRow cards={LOW_SPADES} />
						</dd>
					</div>
					<div>
						<dt>High hearts</dt>
						<dd>
							<CardRow cards={HIGH_HEARTS} />
						</dd>
					</div>
				</dl>
			</section>

			<section>
				<h2>The teams</h2>
				<p>Teams alternate around the circle. You are player 1, so odd numbers are your teammates and even numbers are your opponents. Teammates can't share what they hold.</p>
			</section>

			<section>
				<h2>Asking</h2>
				<p>On your turn, ask one opponent for one exact card.</p>
				<ul>
					<li>You must already hold a card from the same half-suit.</li>
					<li>You can't ask for a card you have.</li>
					<li>The opponent must have at least one card left.</li>
				</ul>
				<p>
					<strong>Hit:</strong> they hand it over and you go again. <strong>Miss:</strong> the turn passes to them.
				</p>
			</section>

			<section>
				<h2>What an ask tells you</h2>
				<p>Say player 3 asks player 6 for the {JACK} and misses. Everyone now knows three things:</p>
				<ul>
					<li>Player 3 holds another high heart.</li>
					<li>Player 3 doesn't have the {JACK}.</li>
					<li>Player 6 doesn't have the {JACK} either.</li>
				</ul>
				<p>Remembering these is how you find out where each card is.</p>
			</section>

			<section>
				<h2>Claiming</h2>
				<p>When you think your team holds all six cards of a half-suit, claim it on your turn by naming who has each card.</p>
				<table>
					<thead>
						<tr>
							<th scope="col">Your claim</th>
							<th scope="col">Who scores</th>
							<th scope="col">Next turn</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td>Every card is right</td>
							<td>Your team</td>
							<td>You</td>
						</tr>
						<tr>
							<td>Your team has all six, but you named a wrong holder</td>
							<td>Nobody</td>
							<td>Other team</td>
						</tr>
						<tr>
							<td>An opponent has one of the cards</td>
							<td>Other team</td>
							<td>Other team</td>
						</tr>
					</tbody>
				</table>
				<p>If the player due to go has no cards left, a teammate with cards takes the turn.</p>
			</section>

			<section>
				<h2>Winning</h2>
				<p>The game ends when all eight half-suits have been claimed. The team with more of them wins.</p>
			</section>

			<Link to="/play" className="btn btn-primary">
				Play
			</Link>
		</article>
	);
}
