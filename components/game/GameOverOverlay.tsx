import { cssColors } from "@/constants/Color";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface GameOverOverlayProps {
	title: string;
	score: number;
	onRestart: () => void;
	onMenu: () => void;
}

export function GameOverOverlay({
	title,
	score,
	onRestart,
	onMenu,
}: GameOverOverlayProps) {
	return (
		<View style={styles.overlay}>
			<Text style={styles.title}>{title}</Text>
			<Text style={styles.scoreLabel}>SCORE</Text>
			<Text style={styles.score}>{score}</Text>
			<Pressable
				onPress={onRestart}
				style={[styles.button, { backgroundColor: cssColors.brightNiceRed }]}
			>
				<Text style={styles.buttonText}>PLAY AGAIN</Text>
			</Pressable>
			<Pressable
				onPress={onMenu}
				style={[styles.button, { backgroundColor: cssColors.spaceGray }]}
			>
				<Text style={styles.buttonText}>MENU</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	overlay: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0, 0, 0, 0.85)",
		justifyContent: "center",
		alignItems: "center",
		zIndex: 3000,
	},
	title: {
		color: "white",
		fontFamily: "Silkscreen",
		fontSize: 36,
		marginBottom: 16,
		textAlign: "center",
	},
	scoreLabel: {
		color: "rgb(150, 150, 150)",
		fontFamily: "Silkscreen",
		fontSize: 14,
	},
	score: {
		color: "#FFC400",
		fontFamily: "Silkscreen",
		fontSize: 56,
		marginBottom: 28,
	},
	button: {
		width: 220,
		height: 46,
		borderRadius: 12,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 12,
		borderWidth: 2,
		borderColor: "rgba(255, 255, 255, 0.15)",
	},
	buttonText: {
		color: "white",
		fontFamily: "Silkscreen",
		fontSize: 16,
	},
});
