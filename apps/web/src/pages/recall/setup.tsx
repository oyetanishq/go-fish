import CardTable from "@/components/card-table";
import PillChoice from "@/components/pill-choice";
import { PLAYER_COUNTS, dealCounts } from "@/lib/game";

export type Settings = { players: number; asks: number };

const ASK_COUNTS = [5, 10, 15, 20];

type Props = { settings: Settings; onChange: (settings: Settings) => void; onStart: () => void };

export default function RecallSetup({ settings, onChange, onStart }: Props) {
	return (
		<div className="home">
			<form
				className="home-copy"
				onSubmit={(event) => {
					event.preventDefault();
					onStart();
				}}
			>
				<h1>Recall check</h1>
				<p className="lead">Watch a run of asks, then answer questions about them from memory.</p>
				<PillChoice legend="How many players?" name="players" options={PLAYER_COUNTS} value={settings.players} onChange={(players) => onChange({ ...settings, players })} />
				<PillChoice legend="How many asks to remember?" name="asks" options={ASK_COUNTS} value={settings.asks} onChange={(asks) => onChange({ ...settings, asks })} />
				<p className="note">You only watch here, so you won't have a hand. Every answer comes from the asks you see.</p>
				<button type="submit" className="btn btn-primary">
					Start watching
				</button>
			</form>
			<CardTable counts={dealCounts(settings.players)} showYou={false} label={`${settings.players} players in a circle.`} />
		</div>
	);
}
