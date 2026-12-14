import {
	BoardBlockType,
	breakLines,
	cloneBoard,
	explodeBomb,
	newEmptyBoard,
} from "../Board";
import { PieceData } from "../Piece";

function makePiece(matrix: number[][]): PieceData {
	return {
		matrix,
		distributionPoints: 1,
		color: { r: 1, g: 2, b: 3 },
	};
}

function fillBoard(board: ReturnType<typeof newEmptyBoard>) {
	for (let y = 0; y < board.length; y++) {
		for (let x = 0; x < board.length; x++) {
			board[y][x].blockType = BoardBlockType.FILLED;
		}
	}
}

describe("explodeBomb", () => {
	it("destroys a 3x3 area around a 1x1 bomb", () => {
		const board = newEmptyBoard(8);
		fillBoard(board);

		const destroyed = explodeBomb(board, makePiece([[1]]), 3, 3);

		expect(destroyed).toBe(9);
		expect(board[2][2].blockType).toBe(BoardBlockType.EMPTY);
		expect(board[3][3].blockType).toBe(BoardBlockType.EMPTY);
		expect(board[4][4].blockType).toBe(BoardBlockType.EMPTY);
		// outside the blast radius is untouched
		expect(board[1][1].blockType).toBe(BoardBlockType.FILLED);
		expect(board[5][5].blockType).toBe(BoardBlockType.FILLED);
	});

	it("clamps at the board edges", () => {
		const board = newEmptyBoard(8);
		fillBoard(board);

		const destroyed = explodeBomb(board, makePiece([[1]]), 0, 0);

		expect(destroyed).toBe(4);
	});

	it("explodes around every cell of a multi-cell piece", () => {
		const board = newEmptyBoard(8);
		fillBoard(board);

		// 1x2 piece at (3,3): two overlapping 3x3 areas -> 3x4 = 12 cells
		const destroyed = explodeBomb(
			board,
			makePiece([[1, 1]]),
			3,
			3,
		);

		expect(destroyed).toBe(12);
		expect(board[2][2].blockType).toBe(BoardBlockType.EMPTY);
		expect(board[4][5].blockType).toBe(BoardBlockType.EMPTY);
		expect(board[5][5].blockType).toBe(BoardBlockType.FILLED);
	});
});

describe("cloneBoard", () => {
	it("copies cells deeply so the original is never mutated", () => {
		const board = newEmptyBoard(4);
		const copy = cloneBoard(board);

		copy[0][0].blockType = BoardBlockType.FILLED;

		expect(board[0][0].blockType).toBe(BoardBlockType.EMPTY);
		expect(copy[0][0]).not.toBe(board[0][0]);
	});
});

describe("breakLines", () => {
	it("clears full rows and keeps the rest", () => {
		const board = newEmptyBoard(4);
		board[0].forEach((cell) => (cell.blockType = BoardBlockType.FILLED));
		board[2][1].blockType = BoardBlockType.FILLED;

		expect(breakLines(board)).toBe(1);
		expect(board[0].every((cell) => cell.blockType == BoardBlockType.EMPTY)).toBe(
			true,
		);
		expect(board[2][1].blockType).toBe(BoardBlockType.FILLED);
	});
});
