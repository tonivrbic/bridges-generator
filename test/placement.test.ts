import { deepStrictEqual, strictEqual } from "node:assert";
import { test } from "node:test";
import { detectBridges } from "../src/detectBridges";
import { fillPuzzleWithBridge } from "../src/fillPuzzleWithBridge";
import { isSpaceAvailable } from "../src/isSpaceAvailable";
import {
  getEdges,
  getPlacements,
  needsIslandOnEveryEdge,
} from "../src/placement";
import { removeBridges } from "../src/removeBridges";

const positions = (puzzle: (string | number)[][], row: number, col: number) =>
  getPlacements(puzzle as number[][], [{ row, col }]).map(({ to }) => [
    to.row,
    to.col,
  ]);

test("placements are at least 2 fields away in every direction", () => {
  const puzzle = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]);
  const expected = [
    [0, 2],
    [2, 4],
    [4, 2],
    [2, 0],
  ];
  // the first island has no bridges yet, so its value is still 0
  deepStrictEqual(positions(puzzle, 2, 2), expected);
  puzzle[2][2] = 1;
  deepStrictEqual(positions(puzzle, 2, 2), expected);
});

test("placements are not behind islands or bridges", () => {
  deepStrictEqual(positions([[1, 0, 0, 0, 1, 0, 0]], 0, 0), [[0, 2]]);
  deepStrictEqual(positions([[1, 0, 0, "|", 0, 0]], 0, 0), [[0, 2]]);
});

test("placements are not next to another island", () => {
  deepStrictEqual(
    positions(
      [
        [1, 0, 0, 0, 0],
        [0, 0, 1, 0, 0],
      ],
      0,
      0,
    ),
    [
      [0, 3],
      [0, 4],
    ],
  );
});

test("isSpaceAvailable", () => {
  const puzzle = [
    [0, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 0, 0],
  ];
  for (const [row, col] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ]) {
    strictEqual(isSpaceAvailable(puzzle, row, col), false);
  }
  // diagonal neighbors are allowed
  strictEqual(isSpaceAvailable(puzzle, 0, 0), true);
  strictEqual(isSpaceAvailable(puzzle, 2, 2), true);
});

test("getEdges", () => {
  const on = (row: number, col: number) =>
    getEdges(4, 5).map((isOnEdge) => isOnEdge({ row, col }));
  deepStrictEqual(on(0, 0), [true, false, true, false]);
  deepStrictEqual(on(3, 4), [false, true, false, true]);
  deepStrictEqual(on(1, 1), [false, false, false, false]);
});

test("needsIslandOnEveryEdge", () => {
  strictEqual(needsIslandOnEveryEdge(3, 3, 3), true);
  strictEqual(needsIslandOnEveryEdge(3, 3, 2), false);
  strictEqual(needsIslandOnEveryEdge(2, 7, 3), false);
  strictEqual(needsIslandOnEveryEdge(7, 2, 3), false);
});

test("bridges are drawn and removed", () => {
  const puzzle: (string | number)[][] = [
    [2, 0, 1],
    [0, 0, 0],
    [2, 0, 0],
  ];
  const empty = JSON.parse(JSON.stringify(puzzle));
  fillPuzzleWithBridge(puzzle, 0, 0, 0, 2);
  fillPuzzleWithBridge(puzzle, 2, 0, 0, 0, 2);
  deepStrictEqual(puzzle, [
    [2, "-", 1],
    ["$", 0, 0],
    [2, 0, 0],
  ]);
  deepStrictEqual(removeBridges(puzzle), empty);
  // the original is not changed
  strictEqual(puzzle[0][1], "-");
});

test("detectBridges", () => {
  deepStrictEqual(
    ["-", "|", "=", "$", 0, 5].map(detectBridges),
    [1, 1, 2, 2, 0, 3],
  );
});
