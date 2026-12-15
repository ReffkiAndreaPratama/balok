import {
	BLOCK_BORDER_WIDTH,
	Board,
	BoardBlockType,
	GRID_BLOCK_SIZE,
	HITBOX_SIZE,
	PossibleBoardSpots,
	forEachBoardBlock,
} from "@/constants/Board";
import { colorToHex } from "@/constants/Color";
import { Hand } from "@/constants/Hand";
import {
	createEmptyBlockStyle,
	createFilledBlockStyle,
} from "@/constants/Piece";
import { useDroppable } from "@mgcrea/react-native-dnd";
import { useEffect, useState } from "react";
import { Platform, StyleSheet } from "react-native";
import Animated, {
	SharedValue,
	runOnJS,
	useAnimatedReaction,
	useAnimatedStyle,
	useSharedValue,
	withSequence,
	withTiming,
} from "react-native-reanimated";

interface BlockGridProps {
	board: SharedValue<Board>;
	possibleBoardDropSpots: SharedValue<PossibleBoardSpots>;
	hand: SharedValue<Hand>;
	draggingPiece: SharedValue<number | null>;
	breakPulse: SharedValue<number>;
}

export default function BlockGrid({
	board,
	possibleBoardDropSpots,
	draggingPiece,
	hand,
	breakPulse,
}: BlockGridProps) {
	const boardLength = board.value.length;
	const [isDragging, setIsDragging] = useState(false);
	const introFlash = useSharedValue(0);
	const breakFlash = useSharedValue(0);

	// droppable hitboxes are only mounted while a piece is being dragged,
	// which keeps the idle game screen cheap to render
	useAnimatedReaction(
		() => draggingPiece.value != null,
		(current) => runOnJS(setIsDragging)(current),
	);

	// single board-level flash when lines are cleared
	useAnimatedReaction(
		() => breakPulse.value,
		(current, previous) => {
			if (previous != null && current != previous) {
				breakFlash.value = withSequence(
					withTiming(1, { duration: 80 }),
					withTiming(0, { duration: 380 }),
				);
			}
		},
	);

	useEffect(() => {
		introFlash.value = withSequence(
			withTiming(1, { duration: 450 }),
			withTiming(0, { duration: 700 }),
		);
	}, []);

	const gridStyle = useAnimatedStyle(() => {
		return {
			borderColor:
				draggingPiece.value == null
					? "white"
					: colorToHex(hand.value[draggingPiece.value!]!.color),
			transform: [{ scale: 1 + breakFlash.value * 0.03 }],
		};
	});

	const introFlashStyle = useAnimatedStyle(() => {
		return { opacity: introFlash.value * 0.18 };
	});

	const blockElements: any[] = [];
	forEachBoardBlock(board.value, (_block, x, y) => {
		blockElements.push(
			<BoardCell
				key={`c${x},${y}`}
				x={x}
				y={y}
				board={board}
				possibleBoardDropSpots={possibleBoardDropSpots}
				isDragging={isDragging}
			/>,
		);
	});

	return (
		<Animated.View
			style={[
				styles.grid,
				{
					width: GRID_BLOCK_SIZE * boardLength + 6,
					height: GRID_BLOCK_SIZE * boardLength + 6,
				},
				gridStyle,
			]}
		>
			{blockElements}
			<Animated.View
				pointerEvents="none"
				style={[styles.introFlash, introFlashStyle]}
			/>
		</Animated.View>
	);
}

interface BoardCellProps {
	x: number;
	y: number;
	board: SharedValue<Board>;
	possibleBoardDropSpots: SharedValue<PossibleBoardSpots>;
	isDragging: boolean;
}

function BoardCell({
	x,
	y,
	board,
	possibleBoardDropSpots,
	isDragging,
}: BoardCellProps) {
	const animatedStyle = useAnimatedStyle(() => {
		const block = board.value[y][x];

		let style: any = createEmptyBlockStyle();
		if (
			block.blockType == BoardBlockType.FILLED ||
			block.blockType == BoardBlockType.HOVERED
		) {
			style = {
				...createFilledBlockStyle(block.color, BLOCK_BORDER_WIDTH),
				opacity: block.blockType == BoardBlockType.HOVERED ? 0.3 : 1,
			};
		} else if (
			block.blockType == BoardBlockType.HOVERED_BREAK_EMPTY ||
			block.blockType == BoardBlockType.HOVERED_BREAK_FILLED
		) {
			const blockColor =
				block.blockType == BoardBlockType.HOVERED_BREAK_EMPTY
					? block.color
					: block.hoveredBreakColor;
			style = {
				...createFilledBlockStyle(blockColor, BLOCK_BORDER_WIDTH),
				...(Platform.OS === "web"
					? { boxShadow: "0px 0px 30px " + colorToHex(blockColor) }
					: {
							shadowColor: colorToHex(blockColor),
							shadowOffset: { width: 0, height: 0 },
							shadowOpacity: 0.9,
							shadowRadius: 10,
							elevation: 6,
						}),
			};
		}

		return { ...style, transform: [] };
	});

	return (
		<Animated.View
			style={[
				styles.emptyBlock,
				{ position: "absolute", top: y * GRID_BLOCK_SIZE, left: x * GRID_BLOCK_SIZE },
				animatedStyle,
			]}
		>
			{isDragging && (
				<BlockDroppable
					x={x}
					y={y}
					style={styles.hitbox}
					possibleBoardDropSpots={possibleBoardDropSpots}
				/>
			)}
		</Animated.View>
	);
}

interface BlockDroppableProps {
	children?: any;
	x: number;
	y: number;
	style: any;
	possibleBoardDropSpots: SharedValue<PossibleBoardSpots>;
}

function BlockDroppable({
	children,
	x,
	y,
	style,
	possibleBoardDropSpots,
	...otherProps
}: BlockDroppableProps) {
	const id = `${x},${y}`;
	const { props } = useDroppable({ id });

	// internally of react-native-dnd, the cache of this draggable's layout is only updated in onLayout
	// reanimated styles/animated styles do not call onLayout
	// because of above, react-native-dnd does not see width or height changes and collisions become off
	// below is a very hacky fix
	const updateLayout = () => {
		// this is a weird solution, but pretty much there is a race condition with updating layout immediately
		// after returning a style within useAnimatedStyle on the UI thread
		// 20ms should be good (> 1000ms/60)
		setTimeout(() => {
			(props.onLayout as any)(null);
		}, 1000 / 60);
	};

	const animatedStyle = useAnimatedStyle(() => {
		const active = possibleBoardDropSpots.value[y][x] == 1;
		if (active) {
			// use a smaller size droppable than the block so that detection does not overlap with other blocks.
			return {
				width: HITBOX_SIZE,
				height: HITBOX_SIZE,
			};
		} else {
			return {
				width: 0,
				height: 0,
			};
		}
	}, [props, possibleBoardDropSpots]);

	// only refresh the cached layout when this cell actually becomes (un)droppable,
	// instead of flooding the JS thread on every frame
	useAnimatedReaction(
		() => possibleBoardDropSpots.value[y][x] == 1,
		() => {
			runOnJS(updateLayout)();
		},
	);

	return (
		<Animated.View {...props} style={[style, animatedStyle]} {...otherProps}>
			{children}
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	emptyBlock: {
		width: GRID_BLOCK_SIZE,
		height: GRID_BLOCK_SIZE,
		margin: 0,
		borderWidth: 1,
		borderRadius: 0,
		justifyContent: "center",
		alignItems: "center",
	},
	grid: {
		position: "relative",
		backgroundColor: "rgba(0, 0, 0, 0.8)",
		borderWidth: 3,
		borderRadius: 5,
		borderColor: "rgb(255, 255, 255)",
		opacity: 1,
		shadowColor: "#00C8B4",
		shadowOpacity: 0.35,
		shadowRadius: 24,
		shadowOffset: { width: 0, height: 0 },
		elevation: 12,
	},
	introFlash: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "white",
		borderRadius: 5,
	},
	hitbox: {
		width: HITBOX_SIZE,
		height: HITBOX_SIZE,
	},
});
