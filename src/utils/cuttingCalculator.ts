import { Dimensions, Opening, SelectedSides } from '../types';

export interface CutPiece {
  id: string;
  length: number;
  wall: string;
  y: number;
}

export interface PlankBin {
  id: string;
  used: number;
  pieces: CutPiece[];
}

export const PLANK_LENGTH = 6.0;
export const PLANK_HEIGHT = 0.167;

export function calculateCuttingPlan(
  dimensions: Dimensions,
  openings: Opening[],
  selectedSides: SelectedSides
): { bins: PlankBin[], totalPieces: number, totalWaste: number } {
  const pieces: CutPiece[] = [];
  let pieceIdCounter = 1;

  const processWall = (wallId: string, W: number, baseHeight: number) => {
    if (!selectedSides[wallId as keyof SelectedSides]) return;

    const wallOpenings = openings.filter(o => o.wall === wallId);
    
    let maxH = baseHeight;
    if (dimensions.roofType === 'gable' && (wallId === 'front' || wallId === 'back')) {
      maxH = baseHeight + dimensions.roofHeight;
    } else if (dimensions.roofType === 'half-gable') {
      if (wallId === 'front' || wallId === 'back') {
        maxH = baseHeight + dimensions.roofHeight;
      } else if (wallId === 'right') {
        maxH = baseHeight + dimensions.roofHeight;
      }
    }

    const numRows = Math.ceil(maxH / PLANK_HEIGHT);

    for (let i = 0; i < numRows; i++) {
      const y = i * PLANK_HEIGHT;
      const yTop = y + PLANK_HEIGHT;

      let spans: [number, number][] = [];

      if (y >= baseHeight) {
        if (dimensions.roofType === 'gable' && (wallId === 'front' || wallId === 'back')) {
          const hAboveBase = y - baseHeight;
          if (hAboveBase < dimensions.roofHeight) {
            const halfWidth = (W / 2) * (1 - hAboveBase / dimensions.roofHeight);
            spans.push([W / 2 - halfWidth, W / 2 + halfWidth]);
          }
        } else if (dimensions.roofType === 'half-gable' && (wallId === 'front' || wallId === 'back')) {
          const hAboveBase = y - baseHeight;
          if (hAboveBase < dimensions.roofHeight) {
            const startX = W * (hAboveBase / dimensions.roofHeight);
            spans.push([startX, W]);
          }
        } else if (dimensions.roofType === 'half-gable' && wallId === 'right') {
           spans.push([0, W]);
        }
      } else {
        spans.push([0, W]);
      }

      for (const op of wallOpenings) {
        if (op.y < yTop && (op.y + op.height) > y) {
          const newSpans: [number, number][] = [];
          for (const span of spans) {
            const [s, e] = span;
            const os = op.x;
            const oe = op.x + op.width;

            if (oe <= s || os >= e) {
              newSpans.push(span);
            } else {
              if (os > s) {
                newSpans.push([s, os]);
              }
              if (oe < e) {
                newSpans.push([oe, e]);
              }
            }
          }
          spans = newSpans;
        }
      }

      for (const span of spans) {
        let length = span[1] - span[0];
        while (length > 0.001) {
          const pieceLen = Math.min(length, PLANK_LENGTH);
          pieces.push({
            id: `P${pieceIdCounter++}`,
            length: pieceLen,
            wall: wallId,
            y: y
          });
          length -= pieceLen;
        }
      }
    }
  };

  processWall('front', dimensions.width, dimensions.heightFront);
  processWall('back', dimensions.width, dimensions.heightBack);
  processWall('left', dimensions.depth, dimensions.heightLeft);
  processWall('right', dimensions.depth, dimensions.heightRight);

  pieces.sort((a, b) => b.length - a.length);

  const bins: PlankBin[] = [];
  for (const piece of pieces) {
    let placed = false;
    for (const bin of bins) {
      if (bin.used + piece.length <= PLANK_LENGTH) {
        bin.pieces.push(piece);
        bin.used += piece.length;
        placed = true;
        break;
      }
    }
    if (!placed) {
      bins.push({
        id: `B${bins.length + 1}`,
        used: piece.length,
        pieces: [piece]
      });
    }
  }

  const totalWaste = bins.reduce((acc, bin) => acc + (PLANK_LENGTH - bin.used), 0);

  return {
    bins,
    totalPieces: pieces.length,
    totalWaste
  };
}
