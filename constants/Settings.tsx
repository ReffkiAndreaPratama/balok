import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

export interface Settings {
	soundEnabled: boolean;
	musicEnabled: boolean;
	hapticsEnabled: boolean;
}

const SETTINGS_KEY = "SETTINGS_V1";

const defaultSettings: Settings = {
	soundEnabled: true,
	musicEnabled: true,
	hapticsEnabled: true,
};

let currentSettings: Settings = { ...defaultSettings };
const listeners = new Set<() => void>();

function notify() {
	listeners.forEach((listener) => listener());
}

export function getSettings(): Settings {
	return currentSettings;
}

export async function loadSettings(): Promise<void> {
	try {
		const raw = await AsyncStorage.getItem(SETTINGS_KEY);
		if (raw == null) return;
		const parsed = JSON.parse(raw) as Partial<Settings>;
		currentSettings = { ...defaultSettings, ...parsed };
		notify();
	} catch {
		// keep defaults when storage is unavailable or corrupted
	}
}

export function updateSettings(patch: Partial<Settings>): void {
	currentSettings = { ...currentSettings, ...patch };
	notify();
	AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(currentSettings)).catch(
		() => {},
	);
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function useSettings(): Settings {
	return useSyncExternalStore(subscribe, getSettings, getSettings);
}
