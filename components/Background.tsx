import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, useWindowDimensions, View } from "react-native";

// Dark teal -> black -> deep purple gradient with a faint puzzle grid on top.
export function Background() {
	const { width, height } = useWindowDimensions();
	const step = 44;

	const verticalLines = [];
	for (let x = step; x < width; x += step) {
		verticalLines.push(
			<View key={`v${x}`} style={[styles.line, styles.verticalLine, { left: x, height }]} />,
		);
	}

	const horizontalLines = [];
	for (let y = step; y < height; y += step) {
		horizontalLines.push(
			<View key={`h${y}`} style={[styles.line, styles.horizontalLine, { top: y, width }]} />,
		);
	}

	return (
		<View pointerEvents="none" style={StyleSheet.absoluteFill}>
			<LinearGradient
				colors={["#04211F", "#000000", "#160A20"]}
				locations={[0, 0.55, 1]}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={StyleSheet.absoluteFill}
			/>
			{verticalLines}
			{horizontalLines}
		</View>
	);
}

const styles = StyleSheet.create({
	line: {
		position: "absolute",
		backgroundColor: "rgba(255, 255, 255, 0.035)",
	},
	verticalLine: {
		width: 1,
	},
	horizontalLine: {
		height: 1,
	},
});
