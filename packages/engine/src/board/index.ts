export {
  BARE_MOVE_COST,
  IN_LINE,
  MOTIONLESS,
  MOVE_KINDS,
  type MoveKind,
  WALKS,
  UPPER,
  BLOCKS_ENEMIES,
  BLOCKS_EVERYBODY,
  BLOCKS_NOBODY,
  Board,
  MOVEMENT_BLOCKS,
  SIDES,
  LOWER,
  HOME_ZONE_MAX_DEPTH,
  ITEM_KINDS,
  KILLER,
  type Item,
  type ItemKind,
  homeZone,
  opposing,
  type MovementBlock,
  type Side,
  type Terrain,
  type Unit,
} from './board';
export { controlOfSide, escapesOf, isCornered, isInCheck } from './check';
export { controlOf, effectiveCoverage } from './control';
export {
  CONE,
  CROSS,
  type Coverage,
  FORWARD_DIAGONALS,
  NOTHING,
  RAY,
  SHAPES,
  STAR,
  type Shape,
  coveredFrom,
  needsFacing,
} from './coverage';
export {
  DIAGONAL,
  DIRECTIONS,
  ORTHOGONAL,
  areAligned,
  between,
  distance,
  neighbors,
  orthogonalNeighbors,
  ray,
  rayFrom,
  step,
  type Direction,
} from './geometry';
export { reachableFrom } from './movement';
export { isTerrainName, parseCoverage, parsePosition, renderPosition } from './notation';
export { renderBoard, renderSquareNumbers, renderSquareSet } from './text';
export { SquareSet } from './square-set';
export {
  FILE_COUNT,
  FILE_LETTERS,
  RANK_COUNT,
  SQUARE_COUNT,
  allSquares,
  fileOf,
  isSquare,
  rankOf,
  squareFromName,
  squareName,
  squareOf,
  type Square,
} from './square';
