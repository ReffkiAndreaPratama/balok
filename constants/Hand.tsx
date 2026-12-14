import { PieceData, getRandomPiece, getRandomPieceWorklet } from "./Piece";
import { Board, createPossibleBoardSpots } from "./Board";

export type Hand = (PieceData | null)[]

export function createRandomHand(size: number): Hand {
	const hand = new Array<PieceData | null>(size);
	for (let i = 0; i < size; i++) {
		hand[i] = getRandomPiece();
	}
	return hand;
}

export function createRandomHandWorklet(size: number): Hand {
	"worklet";
	const hand = new Array<PieceData | null>(size);
	for (let i = 0; i < size; i++) {
		hand[i] = getRandomPieceWorklet();
	}
	return hand;
}

// true if at least one piece of the hand fits somewhere on the board
export function hasAnyPossibleMove(board: Board, hand: Hand): boolean {
	"worklet";
	for (let i = 0; i < hand.length; i++) {
		const piece = hand[i];
		if (piece == null) continue;
		const spots = createPossibleBoardSpots(board, piece);
		for (let y = 0; y < spots.length; y++) {
			for (let x = 0; x < spots[y].length; x++) {
				if (spots[y][x] == 1) return true;
			}
		}
	}
	return false;
}