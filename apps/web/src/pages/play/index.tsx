import { useGameStore } from "@/store/game";
import FinalScore from "./final-score";
import GameBoard from "./game-board";
import Setup from "./setup";

export default function Play() {
	const { game, ended } = useGameStore();
	return (
		<>
			<title>Play | Go Fish</title>
			{!game ? <Setup /> : ended ? <FinalScore game={game} /> : <GameBoard game={game} />}
		</>
	);
}
