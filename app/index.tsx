import {
	StyleSheet,
} from "react-native";
import { useFonts } from "expo-font";
import Animated, {
	FadeIn,
	FadeOut,
	ReanimatedLogLevel,
	configureReanimatedLogger,
} from "react-native-reanimated";
import Game from "@/components/game/Game";
import { GameModeType } from '@/hooks/useAppState';
import React from "react";
import OptionsMenu from "@/components/OptionsMenu";
import { MenuStateType, useAppState } from "@/hooks/useAppState";
import MainMenu from "@/components/MainMenu";
import HighScores from "@/components/HighScoresMenu";
import { PieceParticle } from "@/components/PieceParticle";
import { Background } from "@/components/Background";
import { ErrorBoundary, ErrorScreen } from "@/components/ErrorBoundary";
import { loadSettings } from "@/constants/Settings";
import { pauseMusic, preloadSounds, resumeMusic, syncMusic } from "@/constants/Sound";
import { AppState } from "react-native";
import { useEffect, useState } from "react";

configureReanimatedLogger({
	level: ReanimatedLogLevel.warn,
	strict: false,
});

export default function App() {
	const [loaded] = useFonts({
		"Press-Start-2P": require("../assets/fonts/PressStart2P-Regular.ttf"),
		SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
		Silkscreen: require("../assets/fonts/Silkscreen-Regular.ttf"),
		SilkscreenBold: require("../assets/fonts/Silkscreen-Bold.ttf"),
	});

	const [ appState ] = useAppState();
	const [ globalError, setGlobalError ] = useState<string | null>(null);

	useEffect(() => {
		loadSettings();
		preloadSounds().then(syncMusic);
		const subscription = AppState.addEventListener("change", (state) => {
			if (state === "active") {
				resumeMusic();
			} else {
				pauseMusic();
			}
		});
		return () => subscription.remove();
	}, []);

	useEffect(() => {
		const errorUtils = (global as any).ErrorUtils;
		const previousHandler = errorUtils?.getGlobalHandler?.();
		errorUtils?.setGlobalHandler?.((error: Error, isFatal?: boolean) => {
			setGlobalError(
				`${String(error?.name)}: ${String(error?.message)}\n\n${String(error?.stack ?? "").slice(0, 3000)}`,
			);
			previousHandler?.(error, isFatal);
		});
		return () => {
			if (previousHandler) errorUtils?.setGlobalHandler?.(previousHandler);
		};
	}, []);

	if (!loaded) return null;

	const gameModeSearch = appState.containsGameMode();
	const gameMode = gameModeSearch ? gameModeSearch.current as GameModeType : undefined;
	
	return (
		<Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
			<ErrorBoundary label="app">
				{globalError && <ErrorScreen title="GLOBAL ERROR" body={globalError} />}
				{!globalError && <>
					<Background />
					{[...Array(10)].map((_, i) => (
						<PieceParticle key={`particle${i}`} />
					))}

					{ (appState.containsState(MenuStateType.MENU) && !gameMode) && <MainMenu></MainMenu> }
					{ gameMode && <Game gameMode={gameMode}></Game> }
					{ appState.containsState(MenuStateType.OPTIONS) && <OptionsMenu></OptionsMenu> }
					{ appState.containsState(MenuStateType.HIGH_SCORES) && <HighScores></HighScores>}
				</>}
			</ErrorBoundary>
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "black",
		alignItems: "center",
		justifyContent: "center",
		width: '100%',
		height: '100%'
	}
});
