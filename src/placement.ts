import { detectBridges } from "./detectBridges";
import type { EmptyPuzzle } from "./emptyPuzzle";
import { isSpaceAvailable } from "./isSpaceAvailable";

export type Island = { row: number; col: number };

/** A new island and the existing island that it will be connected to. */
export type Placement = { from: Island; to: Island };

/** Returns true if the position is on a certain edge of the puzzle. */
export type Edge = (position: Island) => boolean;

const directions = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/**
 * Finds all positions where a new island can be placed: in a straight line from an existing
 * island, without anything in between and without another island right next to it.
 */
export function getPlacements(puzzle: EmptyPuzzle, islands: Island[]) {
  const placements: Placement[] = [];
  for (const from of islands) {
    for (const [rowStep, colStep] of directions) {
      let row = from.row + rowStep;
      let col = from.col + colStep;
      let distance = 1;
      while (
        puzzle[row]?.[col] !== undefined &&
        detectBridges(puzzle[row][col]) === 0
      ) {
        // there must be space for a bridge
        if (distance >= 2 && isSpaceAvailable(puzzle, row, col)) {
          placements.push({ from, to: { row, col } });
        }
        row += rowStep;
        col += colStep;
        distance++;
      }
    }
  }
  return placements;
}

/** The first and last row and the first and last column of the puzzle. */
export function getEdges(rows: number, columns: number): Edge[] {
  return [
    ({ row }) => row === 0,
    ({ row }) => row === rows - 1,
    ({ col }) => col === 0,
    ({ col }) => col === columns - 1,
  ];
}

/**
 * Returns true if every edge of the puzzle must have an island. At least 3 islands are needed for
 * that, because only the islands in the corners are on two edges.
 */
export function needsIslandOnEveryEdge(
  rows: number,
  columns: number,
  numberOfIslands: number,
) {
  return rows >= 3 && columns >= 3 && numberOfIslands >= 3;
}
