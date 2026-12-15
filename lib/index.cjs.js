"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if ((from && typeof from === "object") || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, {
          get: () => from[key],
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable,
        });
  }
  return to;
};
var __toCommonJS = (mod) =>
  __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  generate: () => generate,
});
module.exports = __toCommonJS(index_exports);
var import_bridges_solver = require("bridges-solver");

// src/fillPuzzleWithBridge.ts
function fillPuzzleWithBridge(puzzle, x1, y1, x2, y2, numberOfBridges = 1) {
  if (numberOfBridges === 0) {
    return;
  }
  let sign = "";
  if (x1 === x2) {
    sign = numberOfBridges === 2 ? "=" : "-";
    for (let j = Math.min(y1, y2) + 1; j <= Math.max(y1, y2) - 1; j++) {
      if (puzzle[x1][j] === "=") {
        break;
      }
      if (puzzle[x1][j] === "-" && sign === "-") {
      }
      puzzle[x1][j] = sign;
    }
  } else if (y1 === y2) {
    sign = numberOfBridges === 2 ? "$" : "|";
    for (let i = Math.min(x1, x2) + 1; i <= Math.max(x1, x2) - 1; i++) {
      if (puzzle[i][y1] === "$") {
        break;
      }
      if (puzzle[i][y1] === "|" && sign === "|") {
      }
      puzzle[i][y1] = sign;
    }
  }
}

// src/detectBridges.ts
function detectBridges(field) {
  if (field === "=" || field === "$") {
    return 2;
  }
  if (field === "-" || field === "|") {
    return 1;
  }
  if (typeof field === "number" && field > 0 && field < 9) {
    return 3;
  }
  return 0;
}

// src/isSpaceAvailable.ts
function isSpaceAvailable(puzzle, row, col) {
  const rows = puzzle.length;
  const columns = puzzle[0].length;
  if (row > 0 && puzzle[row - 1][col] > 0) {
    return false;
  }
  if (row + 1 < rows && puzzle[row + 1][col] > 0) {
    return false;
  }
  if (col > 0 && puzzle[row][col - 1] > 0) {
    return false;
  }
  if (col + 1 < columns && puzzle[row][col + 1] > 0) {
    return false;
  }
  return true;
}

// src/placement.ts
var directions = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];
function getPlacements(puzzle, islands) {
  const placements = [];
  for (const from of islands) {
    for (const [rowStep, colStep] of directions) {
      let row = from.row + rowStep;
      let col = from.col + colStep;
      let distance = 1;
      while (
        puzzle[row]?.[col] !== void 0 &&
        detectBridges(puzzle[row][col]) === 0
      ) {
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
function getEdges(rows, columns) {
  return [
    ({ row }) => row === 0,
    ({ row }) => row === rows - 1,
    ({ col }) => col === 0,
    ({ col }) => col === columns - 1,
  ];
}
function needsIslandOnEveryEdge(rows, columns, numberOfIslands) {
  return rows >= 3 && columns >= 3 && numberOfIslands >= 3;
}

// src/removeBridges.ts
function removeBridges(puzzle) {
  const newPuzzle = JSON.parse(JSON.stringify(puzzle));
  newPuzzle.forEach((row, i) =>
    row.forEach((field, j) => {
      switch (field) {
        case "-":
        case "=":
        case "|":
        case "$":
          newPuzzle[i][j] = 0;
          break;
        default:
          break;
      }
    }),
  );
  return newPuzzle;
}

// src/index.ts
var MAX_ATTEMPTS = 1e5;
var generate = (rows, columns, numberOfIslands, doubleBridges = 0.25) => {
  const maxIslands = Math.ceil((rows * columns) / 2);
  if (!(numberOfIslands >= 2 && numberOfIslands <= maxIslands)) {
    throw new RangeError(
      `The number of islands for a ${rows}x${columns} puzzle must be between 2 and ${maxIslands}`,
    );
  }
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const puzzle = generateEmptyPuzzle(rows, columns);
    const islands = [];
    const bridges = [];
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
    const result = isPuzzleSolvable(puzzle);
    if (!result.solved || !result.solution || result.multipleSolutions) {
      continue;
    }
    return {
      puzzle: removeBridges(puzzle),
      solution: result.solution,
    };
  }
  throw new Error(
    `Could not generate a ${rows}x${columns} puzzle with ${numberOfIslands} islands`,
  );
};
function isPuzzleSolvable(puzzle) {
  const emptyPuzzle = removeBridges(puzzle);
  return (0, import_bridges_solver.solver)(emptyPuzzle, 2, true);
}
function addDoubleBridges(numberOfIslands, beta, bridges, puzzle) {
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
function fillPuzzleWithIslands(
  rows,
  columns,
  islands,
  numberOfIslands,
  puzzle,
  bridges,
) {
  let edges = needsIslandOnEveryEdge(rows, columns, numberOfIslands)
    ? getEdges(rows, columns)
    : [];
  const addIsland = (island) => {
    islands.push(island);
    edges = edges.filter((isOnEdge) => !isOnEdge(island));
  };
  addIsland({
    row: Math.floor(Math.random() * rows),
    col: Math.floor(Math.random() * columns),
  });
  while (islands.length < numberOfIslands) {
    let placements = getPlacements(puzzle, islands);
    if (edges.length >= numberOfIslands - islands.length) {
      placements = placements.filter(({ to: to2 }) =>
        edges.some((isOnEdge) => isOnEdge(to2)),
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
function generateEmptyPuzzle(rows, columns) {
  return new Array(rows).fill(0).map(() => new Array(columns).fill(0));
}
// Annotate the CommonJS export names for ESM import in node:
0 &&
  (module.exports = {
    generate,
  });
