import { Dimensions } from "react-native";
import { Color } from "./Color";
import { getRandomPieceColor, PieceData } from "./Piece";

const { width: WINDOW_WIDTH, height: WINDOW_HEIGHT } = Dimensions.get("window");
const IS_PORTRAIT = WINDOW_HEIGHT >= WINDOW_WIDTH;

// The board must fit a 10x10 grid (the largest mode) with some margin,
// and should never eat more than ~46% of the screen height on phones.
const BOARD_WIDTH_BUDGET = WINDOW_WIDTH - 24;
const BOARD_HEIGHT_BUDGET = IS_PORTRAIT ? WINDOW_HEIGHT * 0.5 : WINDOW_HEIGHT * 0.8;

export const GRID_BLOCK_SIZE = Math.max(
  18,
  Math.min(
    46,
    Math.floor(Math.min(BOARD_WIDTH_BUDGET, BOARD_HEIGHT_BUDGET) / 10),
  ),
);
// The hand must fit 5 pieces in one row (the largest hand).
export const HAND_BLOCK_SIZE_MAX = 22;
export const HAND_BLOCK_SIZE = Math.max(
  10,
  Math.min(HAND_BLOCK_SIZE_MAX, Math.floor((WINDOW_WIDTH - 20) / 25)),
);
// thick bevel borders look wrong on small screens, so they scale with the grid
export const BLOCK_BORDER_WIDTH = Math.max(2, Math.round(GRID_BLOCK_SIZE * 0.15));
export const HITBOX_SIZE = Math.max(8, Math.round(GRID_BLOCK_SIZE * 0.26));
export const DRAG_JUMP_LENGTH = Math.round(GRID_BLOCK_SIZE * 2.5);

export interface XYPoint {
  x: number;
  y: number;
}

export enum BoardBlockType {
  EMPTY,
  HOVERED,
  HOVERED_BREAK_FILLED,
  HOVERED_BREAK_EMPTY,
  FILLED,
}

export interface BoardBlock {
  blockType: BoardBlockType;
  color: Color;
  hoveredBreakColor: Color;
}

export type Board = BoardBlock[][];

export function newEmptyBoard(boardLength: number): Board {
  return new Array(boardLength).fill(null).map(() => {
    return new Array(boardLength).fill(null).map(() => {
      return {
        blockType: BoardBlockType.EMPTY,
        color: getRandomPieceColor(), // used in the load up animation where blocks show on the grid
        hoveredBreakColor: { r: 0, g: 0, b: 0 },
      };
    });
  });
}

export type PossibleBoardSpots = number[][];

export function emptyPossibleBoardSpots(
  boardLength: number,
): PossibleBoardSpots {
  "worklet";
  return new Array(boardLength).fill(null).map(() => {
    return new Array(boardLength).fill(null).map(() => {
      return 0;
    });
  });
}

export function JS_emptyPossibleBoardSpots(
  boardLength: number,
): PossibleBoardSpots {
  return new Array(boardLength).fill(null).map(() => {
    return new Array(boardLength).fill(null).map(() => {
      return 0;
    });
  });
}
export function createPossibleBoardSpots(
  board: Board,
  piece: PieceData | null,
): PossibleBoardSpots {
  "worklet";
  const boardLength = board.length;
  if (piece == null) {
    return [];
  }
  const pieceHeight = piece.matrix.length;
  const pieceWidth = piece.matrix[0].length;
  const fitPositions: PossibleBoardSpots = emptyPossibleBoardSpots(boardLength);

  for (let boardY = 0; boardY <= boardLength - pieceHeight; boardY++) {
    for (let boardX = 0; boardX <= boardLength - pieceWidth; boardX++) {
      let canFit = true;

      for (let pieceY = 0; pieceY < pieceHeight; pieceY++) {
        for (let pieceX = 0; pieceX < pieceWidth; pieceX++) {
          if (
            piece.matrix[pieceY][pieceX] === 1 &&
            board[boardY + pieceY][boardX + pieceX].blockType ==
              BoardBlockType.FILLED
          ) {
            canFit = false;
            break;
          }
        }
        if (!canFit) break;
      }

      if (canFit) {
        fitPositions[boardY][boardX] = 1;
      }
    }
  }

  return fitPositions;
}

export function clearHoverBlocks(board: Board): Board {
  "worklet";
  const boardLength = board.length;
  for (let y = 0; y < boardLength; y++) {
    for (let x = 0; x < boardLength; x++) {
      const blockType = board[y][x].blockType;
      if (
        blockType == BoardBlockType.HOVERED ||
        blockType == BoardBlockType.HOVERED_BREAK_EMPTY
      ) {
        board[y][x].blockType = BoardBlockType.EMPTY;
      } else if (blockType == BoardBlockType.HOVERED_BREAK_FILLED) {
        board[y][x].blockType = BoardBlockType.FILLED;
      }
    }
  }
  return board;
}

export function placePieceOntoBoard(
  board: Board,
  piece: PieceData,
  dropX: number,
  dropY: number,
  blockType: BoardBlockType,
) {
  "worklet";
  for (let y = 0; y < piece.matrix.length; y++) {
    for (let x = 0; x < piece.matrix[0].length; x++) {
      if (piece.matrix[y][x] == 1) {
        board[dropY + y][dropX + x].blockType = blockType;
        board[dropY + y][dropX + x].color = piece.color;
      }
    }
  }
}

export function updateHoveredBreaks(
  board: Board,
  piece: PieceData,
  dropX: number,
  dropY: number,
) {
  "worklet";
  const boardLength = board.length;
  const tempBoard = [...board];
  placePieceOntoBoard(tempBoard, piece, dropX, dropY, BoardBlockType.HOVERED);

  const rowsToClear = new Set<number>();
  const colsToClear = new Set<number>();

  for (let row = 0; row < boardLength; row++) {
    if (
      tempBoard[row].every(
        (cell) =>
          cell.blockType == BoardBlockType.FILLED ||
          cell.blockType == BoardBlockType.HOVERED,
      )
    ) {
      rowsToClear.add(row);
    }
  }

  for (let col = 0; col < boardLength; col++) {
    if (
      tempBoard.every(
        (row) =>
          row[col].blockType == BoardBlockType.FILLED ||
          row[col].blockType == BoardBlockType.HOVERED,
      )
    ) {
      colsToClear.add(col);
    }
  }

  const count = rowsToClear.size + colsToClear.size;

  if (count > 0) {
    rowsToClear.forEach((row) => {
      for (let col = 0; col < boardLength; col++) {
        if (board[row][col].blockType == BoardBlockType.FILLED) {
          board[row][col].blockType = BoardBlockType.HOVERED_BREAK_FILLED;
          board[row][col].hoveredBreakColor = piece.color;
        } else {
          board[row][col].blockType = BoardBlockType.HOVERED_BREAK_EMPTY;
        }
      }
    });

    colsToClear.forEach((col) => {
      for (let row = 0; row < boardLength; row++) {
        if (board[row][col].blockType == BoardBlockType.FILLED) {
          board[row][col].blockType = BoardBlockType.HOVERED_BREAK_FILLED;
          board[row][col].hoveredBreakColor = piece.color;
        } else {
          board[row][col].blockType = BoardBlockType.HOVERED_BREAK_EMPTY;
        }
      }
    });
  }
}

export function breakLines(board: Board): number {
  "worklet";
  const boardLength = board.length;
  const rowsToClear = new Set<number>();
  const colsToClear = new Set<number>();

  for (let row = 0; row < boardLength; row++) {
    if (board[row].every((cell) => cell.blockType == BoardBlockType.FILLED)) {
      rowsToClear.add(row);
    }
  }

  for (let col = 0; col < boardLength; col++) {
    if (board.every((row) => row[col].blockType == BoardBlockType.FILLED)) {
      colsToClear.add(col);
    }
  }

  const count = rowsToClear.size + colsToClear.size;

  if (count > 0) {
    rowsToClear.forEach((row) => {
      for (let col = 0; col < boardLength; col++) {
        board[row][col].blockType = BoardBlockType.EMPTY;
      }
    });

    colsToClear.forEach((col) => {
      for (let row = 0; row < boardLength; row++) {
        board[row][col].blockType = BoardBlockType.EMPTY;
      }
    });
  }

  return count;
}

export function cloneBoard(board: Board): Board {
  "worklet";
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

// Clears every block in a 3x3 radius around each occupied cell of the piece.
// Returns how many blocks were destroyed.
export function explodeBomb(
  board: Board,
  piece: PieceData,
  dropX: number,
  dropY: number,
): number {
  "worklet";
  const boardLength = board.length;
  let destroyed = 0;

  for (let pieceY = 0; pieceY < piece.matrix.length; pieceY++) {
    for (let pieceX = 0; pieceX < piece.matrix[0].length; pieceX++) {
      if (piece.matrix[pieceY][pieceX] != 1) continue;

      const centerX = dropX + pieceX;
      const centerY = dropY + pieceY;

      for (let offsetY = -1; offsetY <= 1; offsetY++) {
        for (let offsetX = -1; offsetX <= 1; offsetX++) {
          const x = centerX + offsetX;
          const y = centerY + offsetY;
          if (x < 0 || y < 0 || x >= boardLength || y >= boardLength) continue;
          if (board[y][x].blockType == BoardBlockType.EMPTY) continue;
          board[y][x].blockType = BoardBlockType.EMPTY;
          destroyed++;
        }
      }
    }
  }

  return destroyed;
}

export function forEachBoardBlock(board: Board, each: ((block: BoardBlock, x: number, y: number) => boolean) | ((block: BoardBlock, x: number, y: number) => void)) {
  const length = board.length;
  for (let y = 0; y < length; y++) {
    for (let x = 0; x < length; x++) {
      each(board[y][x], x, y);
    }
  }
}