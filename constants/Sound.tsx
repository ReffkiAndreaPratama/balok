import { Asset } from "expo-asset";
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
let musicPlayer: AudioPlayer | null = null;
let preloadPromise: Promise<void> | null = null;
let audioModeConfigured = false;

// Resolve the bundled assets to real local file URIs once, then keep one
// player per sound. In release builds the raw `require()` id is only a
// resource name, which ExoPlayer cannot open as a file - hence this step.
export function preloadSounds(): Promise<void> {
	if (preloadPromise != null) return preloadPromise;

	preloadPromise = (async () => {
		if (!audioModeConfigured) {
			audioModeConfigured = true;
			setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
		}
		for (const name of Object.keys(sources) as SoundName[]) {
			try {
				const asset = Asset.fromModule(sources[name]);
				await asset.downloadAsync();
				const uri = asset.localUri ?? asset.uri;
				if (uri) {
					players[name] = createAudioPlayer({ uri });
				}
			} catch {
				// a missing sound must never break the game
			}
		}
		// looping background music
		try {
			const asset = Asset.fromModule(require("../assets/sounds/music.wav"));
			await asset.downloadAsync();
			const uri = asset.localUri ?? asset.uri;
			if (uri) {
				musicPlayer = createAudioPlayer({ uri });
				musicPlayer.loop = true;
				musicPlayer.volume = 0.25;
			}
		} catch {
			// music is optional
		}
	})();

	return preloadPromise;
}

// Starts or stops the background music to match the current setting.
export function syncMusic(): void {
	if (musicPlayer == null) return;
	try {
		if (getSettings().musicEnabled) {
			musicPlayer.play();
		} else {
			musicPlayer.pause();
		}
	} catch {
		// ignore web autoplay restrictions
	}
}

export function pauseMusic(): void {
	try {
		musicPlayer?.pause();
	} catch {}
}

export function resumeMusic(): void {
	if (!getSettings().musicEnabled) return;
	try {
		musicPlayer?.play();
	} catch {}
}

// Fire-and-forget: audio must never crash or block the game.
export function playSound(name: SoundName): void {
	if (!getSettings().soundEnabled) return;
	const player = players[name];
	if (player == null) {
		preloadSounds();
		return;
	}
	try {
		player
			.seekTo(0)
			.then(() => player.play())
			.catch(() => {});
	} catch {
		// ignore missing audio hardware / web autoplay restrictions
	}
}
