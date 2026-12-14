import { BoardBlockType, newEmptyBoard } from "../Board";
import { hasAnyPossibleMove } from "../Hand";
import { PieceData } from "../Piece";

const single: PieceData = {
	matrix: [[1]],
	distributionPoints: 1,
	color: { r: 0, g: 0, b: 0 },
};
const square: PieceData = {
	matrix: [
		[1, 1],
		[1, 1],
	],
	distributionPoints: 1,
	color: { r: 0, g: 0, b: 0 },
};

describe("hasAnyPossibleMove", () => {
	it("finds room for a piece on an empty board", () => {
		expect(hasAnyPossibleMove(newEmptyBoard(4), [square])).toBe(true);
	});

	it("returns false when the board is full", () => {
		const board = newEmptyBoard(4);
		for (let y = 0; y < 4; y++) {
			for (let x = 0; x < 4; x++) {
				board[y][x].blockType = BoardBlockType.FILLED;
			}
		}
		expect(hasAnyPossibleMove(board, [single])).toBe(false);
	});

	it("ignores empty hand slots", () => {
		expect(hasAnyPossibleMove(newEmptyBoard(4), [null, null])).toBe(false);
	});

	it("distinguishes pieces that still fit from pieces that do not", () => {
		const board = newEmptyBoard(2);
		board[0][0].blockType = BoardBlockType.FILLED;

		expect(hasAnyPossibleMove(board, [square])).toBe(false);
		expect(hasAnyPossibleMove(board, [single])).toBe(true);
	});
});
