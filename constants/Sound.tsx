import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { getSettings } from "./Settings";

export type SoundName = "click" | "place" | "clear" | "bomb" | "gameover";

const sources: Record<SoundName, number> = {
	click: require("../assets/sounds/click.wav"),
	place: require("../assets/sounds/place.wav"),
	clear: require("../assets/sounds/clear.wav"),
	bomb: require("../assets/sounds/bomb.wav"),
	gameover: require("../assets/sounds/gameover.wav"),
};

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let audioModeConfigured = false;

function getPlayer(name: SoundName): AudioPlayer {
	let player = players[name];
	if (player == null) {
		player = createAudioPlayer(sources[name]);
		players[name] = player;
	}
	if (!audioModeConfigured) {
		audioModeConfigured = true;
		setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
	}
	return player;
}

// Fire-and-forget: audio must never crash or block the game.
export function playSound(name: SoundName): void {
	if (!getSettings().soundEnabled) return;
	try {
		const player = getPlayer(name);
		player
			.seekTo(0)
			.then(() => player.play())
			.catch(() => {});
	} catch {
		// ignore missing audio hardware / web autoplay restrictions
	}
}
