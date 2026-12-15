import { deepStrictEqual, ok, strictEqual, throws } from "node:assert";
import { test } from "node:test";
import { solver } from "bridges-solver";
import { generate } from "../src";

// [rows, columns, islands, doubleBridges]
const sizes: [number, number, number, number][] = [
  [3, 3, 3, 0.25],
  [3, 9, 6, 0.25],
  [7, 7, 3, 0.25],
  [7, 7, 10, 0],
  [7, 7, 10, 1],
  [7, 7, 16, 0.2],
  [10, 7, 14, 0.5],
  [7, 10, 14, 0.5],
  [10, 10, 20, 0.25],
  [15, 15, 35, 0.25],
];

const isIsland = (value: number) => value > 0;

for (const [rows, columns, islands, doubleBridges] of sizes) {
  test(`${rows}x${columns} with ${islands} islands and ${doubleBridges} double bridges`, () => {
    for (let i = 0; i < 30; i++) {
      const { puzzle, solution } = generate(
        rows,
        columns,
        islands,
        doubleBridges,
      );
      const board = puzzle.map((row) => row.join(" ")).join("\n");

      strictEqual(puzzle.length, rows);
      ok(puzzle.every((row) => row.length === columns));
      strictEqual(puzzle.flat().filter(isIsland).length, islands);

      ok(puzzle[0].some(isIsland), `first row is empty\n${board}`);
      ok(puzzle[rows - 1].some(isIsland), `last row is empty\n${board}`);
      ok(
        puzzle.some((row) => isIsland(row[0])),
        `first column is empty\n${board}`,
      );
      ok(
        puzzle.some((row) => isIsland(row[columns - 1])),
        `last column is empty\n${board}`,
      );

      puzzle.forEach((row, x) =>
        row.forEach((value, y) => {
          const below = puzzle[x + 1]?.[y] ?? 0;
          const right = row[y + 1] ?? 0;
          ok(
            !isIsland(value) || (!isIsland(below) && !isIsland(right)),
            `islands are next to each other\n${board}`,
          );
        }),
      );

      const result = solver(puzzle, 2, true);
      ok(result.solved, `no solution\n${board}`);
      strictEqual(result.multipleSolutions, undefined, `not unique\n${board}`);
      deepStrictEqual(solution, result.solution);
    }
  });
}

test("the share of double bridges", () => {
  const count = (solution: string[][], sign: string) =>
    solution.flat().filter((x) => x === sign).length;

  const none = generate(10, 10, 15, 0).solution;
  strictEqual(count(none, "=") + count(none, "$"), 0);

  const all = generate(10, 10, 15, 1).solution;
  strictEqual(count(all, "-") + count(all, "|"), 0);
});

test("two islands can not be on every edge", () => {
  const { puzzle } = generate(7, 7, 2);
  strictEqual(puzzle.flat().filter(isIsland).length, 2);
});

test("puzzles with a single column", () => {
  const { puzzle } = generate(5, 1, 2);
  strictEqual(puzzle.flat().filter(isIsland).length, 2);
});

test("puzzles that are not possible", () => {
  throws(() => generate(7, 7, 1), RangeError);
  throws(() => generate(7, 7, 26), RangeError);
  throws(() => generate(7, 7, Number.NaN), RangeError);
  // within the limits, but the islands can not be connected
  throws(() => generate(3, 3, 5), /Could not generate/);
});
