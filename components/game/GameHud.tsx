import { useEffect, useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import Animated, { SharedValue, interpolateColor, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated"
import { Hand } from "@/constants/Hand";
import { GameModeType, MenuStateType, useAppState } from "@/hooks/useAppState";
import { getHighScores } from "@/constants/Storage";
import { Color, colorLerp, colorToHex } from "@/constants/Color";

const comboBarGoodColor = colorToHex({r: 0, g: 255, b: 0});
const comboBarBadColor = colorToHex({r: 255, g: 51, b: 51});

interface GameHudProps {
	score: SharedValue<number>,
	combo: SharedValue<number>,
	lastBrokenLine: SharedValue<number>,
	hand: SharedValue<Hand>,
	timeLeft?: SharedValue<number>
}

export function StatsGameHud({ score, combo, lastBrokenLine, hand, timeLeft }: GameHudProps) {
	const [scoreText, setScoreText] = useState("0");
	const scoreAnimValue = useSharedValue(0); // stores the score, used to interpolate the number for animation

	useAnimatedReaction(() => {
		return score.value;
	}, (current, prev) => {
		scoreAnimValue.value = withTiming(current, { duration: 200 });
	})
	
	useAnimatedReaction(() => {
		return scoreAnimValue.value
	}, (current, _prev) => {
		runOnJS(setScoreText)(String(Math.floor(current)));
	})

	return <>
		<View style={styles.hudContainer}>
			<View style={styles.scoreContainer}>
				<Text style={{
					color: 'white',
					fontFamily: 'Silkscreen',
					fontSize: 44,
					fontWeight: '100',
					textShadowColor: 'rgb(0, 0, 0)',
					textShadowOffset: { width: 3, height: 3 },
					textShadowRadius: 10,
					alignSelf: 'center'
				}}>{scoreText}</Text>
			</View>
			{timeLeft && <RushTimer timeLeft={timeLeft}></RushTimer>}
			<ComboBar lastBrokenLine={lastBrokenLine} handSize={hand.value.length}></ComboBar>
		</View>
	</>
}

function RushTimer({ timeLeft }: { timeLeft: SharedValue<number> }) {
	const [seconds, setSeconds] = useState(Math.ceil(timeLeft.value));

	useAnimatedReaction(() => {
		return timeLeft.value
	}, (current, _prev) => {
		runOnJS(setSeconds)(Math.ceil(current));
	});

	const animatedStyle = useAnimatedStyle(() => {
		return {
			color: timeLeft.value <= 10 ? '#FF3333' : '#FFC400',
			transform: [{ scale: timeLeft.value <= 5 ? 1.15 : 1 }],
		};
	});

	return <Animated.Text style={[{ fontFamily: 'Silkscreen', fontSize: 18, textAlign: 'center', marginBottom: 4 }, animatedStyle]}>
		{`⏱ ${seconds}`}
	</Animated.Text>;
}

interface ComboBarProps {
	lastBrokenLine: SharedValue<number>,
	handSize: number
};

function ComboBar({ lastBrokenLine, handSize }: ComboBarProps) {
	const fillPercentage = useSharedValue(100);
	
	useAnimatedReaction(() => {
		return lastBrokenLine.value
	}, (_cur, _prev) => {
		'worklet';
		fillPercentage.value = withSpring((1 - lastBrokenLine.value / handSize) * 100, {
			duration: 800,
			overshootClamping: true
		})
	})
	const animatedStyle = useAnimatedStyle(() => {
		return {
			width: `${fillPercentage.value}%`,
			backgroundColor: interpolateColor(fillPercentage.value / 100, [0, 1/5, 1], ['transparent', comboBarBadColor, comboBarGoodColor]),
			transform: [
				{
					scale: lastBrokenLine.value == handSize - 1 ? withRepeat(
						withDelay(500, withRepeat(withSequence(withTiming(1.1), withTiming(1)), 2))
					, 1000) : 1
				}
			]
		};
	}, [fillPercentage]);

	return (
		<View style={styles.comboBarParent}>
			<Animated.View style={[styles.comboBar, animatedStyle]} />
		</View>
	);
};

export function StickyGameHud({gameMode, score}: {gameMode: GameModeType, score: SharedValue<number>}) {
	const [ highestScore, setHighestScore ] = useState(0);
	const [ scoreState, setScoreState ] = useState(score.value);

	useEffect(() => {
		getHighScores(gameMode, true, true).then((highScores) => {
			if (highScores.length == 0)
				return;
			setHighestScore(highScores[0].score);
		});
	}, [setHighestScore]);
	
	useAnimatedReaction(() => {
		return score.value;
	}, (cur, prev) => {
		runOnJS(setScoreState)(score.value);
	});

	return <>
		<Text style={styles.highScoreLabel}>{"👑" + Math.max(scoreState, highestScore)}</Text>
		<SettingsButton></SettingsButton>
	</>
}

function SettingsButton() {
	const [_appState, _setAppState, appendAppState ] = useAppState();

	return <Pressable onPress={() => {appendAppState(MenuStateType.OPTIONS)}} style={styles.settingsButton}>
		<Text style={styles.settingsEmoji}>
			{"⚙️"}
		</Text>
	</Pressable>
}

const styles = StyleSheet.create({
	settingsButton: {
		width: 44,
		height: 44,
		borderRadius: 14,
		backgroundColor: 'rgba(20, 20, 20, 0.8)',
		justifyContent: 'center',
		alignItems: 'center',
		position: 'absolute',
		alignSelf: 'flex-end',
		zIndex: 1000,
		top: 24,
		right: 20
	},
	settingsEmoji: {
		color: 'white',
		fontSize: 22
	},
	highScoreLabel: {
		color: 'rgb(240, 175, 12)',
		fontFamily: 'Silkscreen',
		fontSize: 22,
		fontWeight: '100',
		position: 'absolute',
		top: 32,
		left: 20,
		backgroundColor: 'rgba(20, 20, 20, 0.8)',
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 12,
		overflow: 'hidden'
	},
	hudContainer: {
		width: '100%',
		height: 106,
		justifyContent: 'center',
		alignItems: 'center',
	},
	scoreContainer: {
		width: '100%',
		height: 46,
		justifyContent: 'center',
		alignItems: 'center',
		marginTop: 10,
		marginBottom: 8,
	},
	comboBarParent: {
		width: '86%',
		height: 12,
		borderWidth: 2,
		borderRadius: 8,
		borderColor: 'rgb(70, 70, 70)',
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		zIndex: 100,
		overflow: 'hidden'
	},
	comboBar: {
		height: 8,
		borderRadius: 8,
		backgroundColor: 'blue',
		zIndex: 99,
		position: 'absolute'
	},
	hudLabel: {
		color: 'white',
		fontFamily: 'Silkscreen',
		fontWeight: '900',
		fontSize: 30,
		marginLeft: 2,
		alignSelf: 'flex-start',
		position: 'absolute',
	}
})