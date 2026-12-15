import { solver } from "bridges-solver";
import { detectBridges } from "./detectBridges";
import type { EmptyPuzzle } from "./emptyPuzzle";
import { fillPuzzleWithBridge } from "./fillPuzzleWithBridge";
import {
  type Island,
  getEdges,
  getPlacements,
  needsIslandOnEveryEdge,
} from "./placement";
import { removeBridges } from "./removeBridges";

export type GeneratedPuzzle = {
  puzzle: number[][];
  solution: string[][];
};

/** Number of attempts after which it is assumed that such a puzzle is not possible. */
const MAX_ATTEMPTS = 100000;

/**
 * Generates a random hashi puzzle that has exactly one solution. Puzzles with 3 or more islands
 * have at least one island in the first and last row and in the first and last column.
 * @param rows Number of rows.
 * @param columns Number of columns.
 * @param numberOfIslands Number of islands in the puzzle.
 * @param doubleBridges Percentage of double bridges in the generated puzzle.
 * The value must be between 0 and 1.
 * @returns Returns the puzzle as a two-dimensional array.
 * @throws If the puzzle is not possible, for example if there are too many islands for its size.
 */
export const generate = (
  rows: number,
  columns: number,
  numberOfIslands: number,
  doubleBridges = 0.25,
): GeneratedPuzzle => {
  // islands can not be next to each other, so at most every second field can have one
  const maxIslands = Math.ceil((rows * columns) / 2);
  if (!(numberOfIslands >= 2 && numberOfIslands <= maxIslands)) {
    throw new RangeError(
      `The number of islands for a ${rows}x${columns} puzzle must be between 2 and ${maxIslands}`,
    );
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const puzzle = generateEmptyPuzzle(rows, columns);

    const islands: Island[] = [];
    const bridges: [number, number, number, number][] = [];

    const islandsPlaced = fillPuzzleWithIslands(
      rows,
      columns,
      islands,
      numberOfIslands,
      puzzle,
      bridges,
    );

    if (!islandsPlaced) {
      continue;
    }

    addDoubleBridges(numberOfIslands, doubleBridges, bridges, puzzle);

    // showPuzzle(puzzle);

    const result = isPuzzleSolvable(puzzle);

    if (!result.solved || !result.solution || result.multipleSolutions) {
      continue;
    }

    return {
      puzzle: removeBridges(puzzle) as number[][],
      solution: result.solution,
    } satisfies GeneratedPuzzle;
  }

  throw new Error(
    `Could not generate a ${rows}x${columns} puzzle with ${numberOfIslands} islands`,
  );
};

function isPuzzleSolvable(puzzle: EmptyPuzzle) {
  const emptyPuzzle = removeBridges(puzzle);
  // also look for other solutions, because a puzzle must have only one
  return solver(emptyPuzzle, 2, true);
}

function addDoubleBridges(
  numberOfIslands: number,
  beta: number,
  bridges: [number, number, number, number][],
  puzzle: EmptyPuzzle,
) {
  const doubleBridges = Math.min(
    Math.floor(numberOfIslands * beta),
    bridges.length,
  );

  for (let i = 0; i < doubleBridges; i++) {
    const index = Math.floor(Math.random() * bridges.length);
    const [row1, col1, row2, col2] = bridges[index];

    fillPuzzleWithBridge(puzzle, row1, col1, row2, col2, 2);
    puzzle[row1][col1]++;
    puzzle[row2][col2]++;
    bridges.splice(index, 1);
  }
}

/**
 * Places the islands one by one, each connected to an existing one.
 * @returns False if not all islands could be placed or if an edge of the puzzle has no island.
 */
function fillPuzzleWithIslands(
  rows: number,
  columns: number,
  islands: Island[],
  numberOfIslands: number,
  puzzle: EmptyPuzzle,
  bridges: [number, number, number, number][],
) {
  // edges that still have no island
  let edges = needsIslandOnEveryEdge(rows, columns, numberOfIslands)
    ? getEdges(rows, columns)
    : [];

  const addIsland = (island: Island) => {
    islands.push(island);
    edges = edges.filter((isOnEdge) => !isOnEdge(island));
  };

  addIsland({
    row: Math.floor(Math.random() * rows),
    col: Math.floor(Math.random() * columns),
  });

  while (islands.length < numberOfIslands) {
    let placements = getPlacements(puzzle, islands);

    // use the last islands for the edges that are still empty
    if (edges.length >= numberOfIslands - islands.length) {
      placements = placements.filter(({ to }) =>
        edges.some((isOnEdge) => isOnEdge(to)),
      );
    }

    if (placements.length === 0) {
      return false;
    }

    const { from, to } =
      placements[Math.floor(Math.random() * placements.length)];
    puzzle[from.row][from.col]++;
    puzzle[to.row][to.col] = 1;
    fillPuzzleWithBridge(puzzle, from.row, from.col, to.row, to.col);
    bridges.push([from.row, from.col, to.row, to.col]);
    addIsland(to);
  }

  return edges.length === 0;
}

function generateEmptyPuzzle(rows: number, columns: number): EmptyPuzzle {
  return new Array(rows).fill(0).map(() => new Array(columns).fill(0));
}
