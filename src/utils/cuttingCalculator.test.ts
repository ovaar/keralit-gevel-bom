import { describe, it, expect } from 'vitest';
import { calculateCuttingPlan, PLANK_LENGTH, PLANK_HEIGHT } from './cuttingCalculator';
import { Dimensions, Opening, SelectedSides } from '../types';

describe('calculateCuttingPlan', () => {
  const defaultDimensions: Dimensions = {
    width: 3,
    depth: 2,
    heightFront: 2.5,
    heightBack: 2.5,
    heightLeft: 2.5,
    heightRight: 2.5,
    roofType: 'flat',
    roofHeight: 0
  };

  const allSidesSelected: SelectedSides = {
    front: true,
    back: true,
    left: true,
    right: true
  };

  it('should calculate cutting plan for a simple flat roof without openings', () => {
    const result = calculateCuttingPlan(defaultDimensions, [], allSidesSelected);
    
    // Front and back: 3m wide, 2.5m high
    // Left and right: 2m wide, 2.5m high
    // 2.5m / 0.167m (PLANK_HEIGHT) = 14.97 -> 15 rows per wall
    // Front + Back = 15 rows * 2 = 30 pieces of 3m
    // Left + Right = 15 rows * 2 = 30 pieces of 2m
    // Total pieces = 60
    
    expect(result.totalPieces).toBe(60);
    
    // A 6m plank can fit two 3m pieces or three 2m pieces
    // 30 pieces of 3m -> 15 planks
    // 30 pieces of 2m -> 10 planks
    // Total planks = 25
    expect(result.bins.length).toBe(25);
  });

  it('should handle unselected sides', () => {
    const selectedSides: SelectedSides = {
      front: true,
      back: false,
      left: false,
      right: false
    };

    const result = calculateCuttingPlan(defaultDimensions, [], selectedSides);
    
    // Front only: 3m wide, 2.5m high
    // 15 rows -> 15 pieces of 3m
    expect(result.totalPieces).toBe(15);
    
    // 15 pieces of 3m -> 8 planks (7 full with 2 pieces, 1 with 1 piece)
    expect(result.bins.length).toBe(8);
  });

  it('should account for openings', () => {
    const openings: Opening[] = [
      {
        id: 'door1',
        wall: 'front',
        x: 1,
        y: 0,
        width: 1,
        height: 2
      }
    ];

    const selectedSides: SelectedSides = {
      front: true,
      back: false,
      left: false,
      right: false
    };

    const result = calculateCuttingPlan(defaultDimensions, openings, selectedSides);
    
    // Front wall: 3m wide, 2.5m high (15 rows)
    // Door is 1m wide, 2m high, at x=1, y=0.
    // 2m / 0.167 = 11.97 -> 12 rows are affected by the door.
    // For these 12 rows, the 3m plank is split into two 1m planks (0 to 1, and 2 to 3).
    // So 12 rows * 2 pieces = 24 pieces of 1m.
    // The remaining 3 rows (above the door) are full 3m pieces.
    // Total pieces = 24 + 3 = 27 pieces.
    expect(result.totalPieces).toBe(27);
  });

  it('should handle gable roof', () => {
    const dimensions: Dimensions = {
      ...defaultDimensions,
      roofType: 'gable',
      roofHeight: 1
    };

    const selectedSides: SelectedSides = {
      front: true,
      back: false,
      left: false,
      right: false
    };

    const result = calculateCuttingPlan(dimensions, [], selectedSides);
    
    // Front wall: 3m wide, 2.5m base height + 1m roof height = 3.5m total height
    // 3.5m / 0.167 = 20.95 -> 21 rows
    // 15 rows are full 3m width.
    // 6 rows are in the gable part, getting progressively shorter.
    // Total pieces = 21
    expect(result.totalPieces).toBe(21);
  });
});
