import {
	BLOCK_BORDER_WIDTH,
	DRAG_JUMP_LENGTH,
	GRID_BLOCK_SIZE,
	HAND_BLOCK_SIZE_MAX,
} from "@/constants/Board";
import { Hand } from "@/constants/Hand";
import { createFilledBlockStyle, PieceData } from "@/constants/Piece";
import { useDraggable } from "@mgcrea/react-native-dnd";
import { useEffect, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
	SharedValue,
	runOnJS,
	useAnimatedReaction,
	useAnimatedStyle,
} from "react-native-reanimated";

interface HandProps {
	hand: SharedValue<Hand>;
}

export default function HandPieces({ hand }: HandProps) {
	const { width: windowWidth } = useWindowDimensions();
	// mirror the shared value into React state: the piece shapes only change
	// a few times per move, so static blocks are much cheaper than one
	// animated style per block (25 per piece!)
	const [handState, setHandState] = useState<Hand>(() => [...hand.value]);

	useAnimatedReaction(
		() => hand.value,
		(current) => runOnJS(setHandState)(current),
	);

	const handSize = handState.length;
	// as large as possible per slot, while keeping the whole hand on a single row
	const handBlockSize = Math.max(
		10,
		Math.min(
			HAND_BLOCK_SIZE_MAX,
			Math.floor((windowWidth - 24) / (5 * Math.max(1, handSize))),
		),
	);
	const slotSize = handBlockSize * 5;

	return (
		<View style={styles.hand}>
			{handState.map((piece, index) => (
				<View
					key={`slot${index}`}
					style={[styles.slot, { width: slotSize, height: slotSize }]}
				>
					{piece != null && (
						<PieceDraggable
							id={String(index)}
							handBlockSize={handBlockSize}
							pieceWidth={piece.matrix[0].length}
							pieceHeight={piece.matrix.length}
							pieceKey={`${piece.matrix.length}x${piece.matrix[0].length}`}
						>
							{renderBlocks(piece)}
						</PieceDraggable>
					)}
				</View>
			))}
		</View>
	);
}

function renderBlocks(piece: PieceData) {
	const blocks = [];
	for (let y = 0; y < piece.matrix.length; y++) {
		for (let x = 0; x < piece.matrix[0].length; x++) {
			if (piece.matrix[y][x] != 1) continue;
			blocks.push(
				<View
					key={`b${x},${y}`}
					style={[
						styles.block,
						{
							top: y * GRID_BLOCK_SIZE,
							left: x * GRID_BLOCK_SIZE,
							width: GRID_BLOCK_SIZE,
							height: GRID_BLOCK_SIZE,
						},
						createFilledBlockStyle(piece.color, BLOCK_BORDER_WIDTH),
					]}
				/>,
			);
		}
	}
	return blocks;
}

interface PieceDraggableProps {
	children: any;
	id: string;
	handBlockSize: number;
	pieceWidth: number;
	pieceHeight: number;
	pieceKey: string;
}

function PieceDraggable({
	children,
	id,
	handBlockSize,
	pieceWidth,
	pieceHeight,
	pieceKey,
}: PieceDraggableProps) {
	const { props, offset, state, setNodeLayout } = useDraggable({ id });

	// the cached draggable layout must be refreshed when the piece changes
	useEffect(() => {
		(setNodeLayout as any)(null);
	}, [pieceKey, handBlockSize, pieceWidth, pieceHeight]);

	const animatedStyle = useAnimatedStyle(() => {
		const dragging = state.value === "dragging";
		const acting = state.value === "acting";
		return {
			zIndex: dragging ? 999 : acting ? 998 : 1,
			bottom: dragging ? DRAG_JUMP_LENGTH : 0,
			transform: [
				{ translateX: dragging || acting ? offset.x.value : 0 },
				{ translateY: dragging || acting ? offset.y.value : 0 },
				{ scale: dragging ? 1 : handBlockSize / GRID_BLOCK_SIZE },
			],
		};
	}, [state, handBlockSize]);

	return (
		<Animated.View
			{...props}
			style={[
				{
					width: pieceWidth * GRID_BLOCK_SIZE,
					height: pieceHeight * GRID_BLOCK_SIZE,
				},
				animatedStyle,
			]}
		>
			{children}
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	hand: {
		justifyContent: "center",
		alignItems: "center",
		flexDirection: "row",
		flexWrap: "wrap",
		marginTop: 24,
		maxWidth: "100%",
		alignSelf: "center",
	},
	slot: {
		justifyContent: "center",
		alignItems: "center",
		position: "relative",
	},
	block: {
		position: "absolute",
	},
});
