import { describe, it, expect } from 'vitest';
import { calculateBOM } from './bomCalculator';
import { Dimensions, Opening, SelectedSides } from '../types';

describe('calculateBOM', () => {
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

  it('should calculate BOM for a simple flat roof without openings', () => {
    const result = calculateBOM(defaultDimensions, [], allSidesSelected);
    
    // Total Area: 3*2.5*2 + 2*2.5*2 = 15 + 10 = 25 m2
    expect(result.details.totalArea).toBeCloseTo(25);
    
    // Total Bottom: 3*2 + 2*2 = 10 m
    expect(result.details.totalBottom).toBeCloseTo(10);
    
    // Total Top Flat: 3*2 + 2*2 = 10 m
    expect(result.details.totalTopFlat).toBeCloseTo(10);
    expect(result.details.totalTopSlanted).toBeCloseTo(0);
    
    // Total End Profile: 0 (no openings, all corners selected)
    expect(result.details.totalEndProfile).toBeCloseTo(0);
    
    // Corners: 4
    expect(result.details.corners).toBe(4);
    
    // Corner Pieces Needed: 4 corners * ceil(2.5/4) = 4 pieces
    expect(result.details.cornerPiecesNeeded).toBe(4);
    
    // Pieces 2882 Needed: ceil(10/4) = 3 pieces
    expect(result.details.pieces2882Needed).toBe(3);
    
    // Pieces 2807 Needed: ceil((10 + 0)/4) = 3 pieces
    expect(result.details.pieces2807Needed).toBe(0);
    
    // Pieces 2806 Needed: ceil(0/4) = 0 pieces
    expect(result.details.pieces2806Needed).toBe(0);
    
    // Pieces 2808 Needed: ceil(10/4) = 3 pieces
    expect(result.details.pieces2808Needed).toBe(3);
    
    // Pieces 2849 Needed: ceil(10/6) = 2 pieces
    expect(result.details.pieces2849Needed).toBe(2);
    
    // Screws Needed: ~1 per 30cm of plank length
    // Total plank length = 30*3 + 30*2 = 150m
    // 150 / 0.3 = 500 screws
    expect(result.details.screwsNeeded).toBe(500);
    
    // Wood & Foil
    // Wood:
    // Front/Back: numVertical = ceil(3/0.3)+1 = 11. Extra corners = 2. Total = 13. avgHeight = 2.5. 13*2.5 = 32.5. Top/Bottom = 3*2 = 6. Total = 38.5 * 2 = 77
    // Left/Right: numVertical = ceil(2/0.3)+1 = 8. Extra corners = 2. Total = 10. avgHeight = 2.5. 10*2.5 = 25. Top/Bottom = 2*2 = 4. Total = 29 * 2 = 58
    // Total wood meters = 77 + 58 = 135
    // Wood pieces = ceil(135 / 5.4) = 25
    expect(result.details.totalWoodMeters).toBeCloseTo(135);
    expect(result.details.woodPiecesNeeded).toBe(25);
    
    // Foil:
    // Front/Back: height = 2.5. strips = ceil(2.5/1.5) = 2. length = 3. total = 2*3 = 6. *2 walls = 12
    // Left/Right: height = 2.5. strips = ceil(2.5/1.5) = 2. length = 2. total = 2*2 = 4. *2 walls = 8
    // Total foil meters = 12 + 8 = 20
    // Foil rolls = ceil(20 / 50) = 1
    expect(result.details.totalFoilMeters).toBeCloseTo(20);
    expect(result.details.foilRollsNeeded).toBe(1);
  });

  it('should account for unselected sides', () => {
    const selectedSides: SelectedSides = {
      front: true,
      back: false,
      left: false,
      right: false
    };

    const result = calculateBOM(defaultDimensions, [], selectedSides);
    
    // Total Area: 3*2.5 = 7.5 m2
    expect(result.details.totalArea).toBeCloseTo(7.5);
    
    // Total Bottom: 3 m
    expect(result.details.totalBottom).toBeCloseTo(3);
    
    // Total Top Flat: 3 m
    expect(result.details.totalTopFlat).toBeCloseTo(3);
    expect(result.details.totalTopSlanted).toBeCloseTo(0);
    
    // Total End Profile: 2.5 (left edge) + 2.5 (right edge) = 5 m
    expect(result.details.totalEndProfile).toBeCloseTo(5);
    
    // Corners: 0
    expect(result.details.corners).toBe(0);
    
    // Corner Pieces Needed: 0
    expect(result.details.cornerPiecesNeeded).toBe(0);
    
    // Pieces 2882 Needed: ceil(0/4) = 0 piece
    expect(result.details.pieces2882Needed).toBe(0);
    
    // Pieces 2807 Needed: ceil(5/4) = 2 pieces
    expect(result.details.pieces2807Needed).toBe(2);
    
    // Pieces 2806 Needed: ceil(5/4) = 2 pieces
    expect(result.details.pieces2806Needed).toBe(2);
    
    // Pieces 2808 Needed: ceil(3/4) = 1 piece
    expect(result.details.pieces2808Needed).toBe(1);
    
    // Pieces 2849 Needed: ceil(3/6) = 1 piece
    expect(result.details.pieces2849Needed).toBe(1);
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
      },
      {
        id: 'window1',
        wall: 'front',
        x: 1,
        y: 1,
        width: 1,
        height: 1
      }
    ];

    const selectedSides: SelectedSides = {
      front: true,
      back: false,
      left: false,
      right: false
    };

    const result = calculateBOM(defaultDimensions, openings, selectedSides);
    
    // Total Area: 7.5 - (1*2) - (1*1) = 4.5 m2
    expect(result.details.totalArea).toBeCloseTo(4.5);
    
    // Total Bottom: 3 - 1 (door) = 2 m
    expect(result.details.totalBottom).toBeCloseTo(2);
    
    // Total Top Flat: 3 m
    expect(result.details.totalTopFlat).toBeCloseTo(3);
    expect(result.details.totalTopSlanted).toBeCloseTo(0);
    
    // Total End Profile: 
    // Wall edges: 2.5 + 2.5 = 5
    // Door: 2*2 (sides) + 1 (top) = 5
    // Window: 2*1 (sides) + 1 (top) + 1 (bottom) = 4
    // Total = 5 + 5 + 4 = 14 m
    expect(result.details.totalEndProfile).toBeCloseTo(14);
    
    // Pieces 2882 Needed: ceil(0/4) = 0 piece
    expect(result.details.pieces2882Needed).toBe(0);
    
    // Pieces 2807 Needed: ceil(14/4) = 4 pieces
    expect(result.details.pieces2807Needed).toBe(4);
    
    // Pieces 2806 Needed: ceil(14/4) = 4 pieces
    expect(result.details.pieces2806Needed).toBe(4);
    
    // Pieces 2808 Needed: ceil(2/4) = 1 piece
    expect(result.details.pieces2808Needed).toBe(1);
    
    // Pieces 2849 Needed: ceil(3/6) = 1 piece
    expect(result.details.pieces2849Needed).toBe(1);
  });

  it('should handle gable roof', () => {
    const dimensions: Dimensions = {
      ...defaultDimensions,
      roofType: 'gable',
      roofHeight: 1
    };

    const result = calculateBOM(dimensions, [], allSidesSelected);
    
    // Total Area: 15 + 10 + 2*(0.5*3*1) = 25 + 3 = 28 m2
    expect(result.details.totalArea).toBeCloseTo(28);
    
    // Total Bottom: 10 m
    expect(result.details.totalBottom).toBeCloseTo(10);
    
    // Total Top Slanted: 2*(2*sqrt(1.5^2 + 1^2)) = 2*(2*1.80277) = 7.2111 m
    expect(result.details.totalTopSlanted).toBeCloseTo(7.211, 2);
    
    // Total Top Flat: 2*2 = 4 m
    expect(result.details.totalTopFlat).toBeCloseTo(4);
    
    // Total End Profile: 0
    expect(result.details.totalEndProfile).toBeCloseTo(0);
    
    // Corners: 4
    expect(result.details.corners).toBe(4);
    
    // Corner Pieces Needed: 4 corners * ceil(2.5/4) = 4 pieces
    expect(result.details.cornerPiecesNeeded).toBe(4);
  });

  it('should handle half-gable roof', () => {
    const dimensions: Dimensions = {
      ...defaultDimensions,
      roofType: 'half-gable',
      roofHeight: 1
    };

    const result = calculateBOM(dimensions, [], allSidesSelected);
    
    // Total Area:
    // Front/Back: 3*2.5 + 0.5*3*1 = 7.5 + 1.5 = 9. Total = 18
    // Left: 2*2.5 = 5
    // Right: 2*(2.5+1) = 7
    // Total = 18 + 5 + 7 = 30 m2
    expect(result.details.totalArea).toBeCloseTo(30);
    
    // Total Bottom: 10 m
    expect(result.details.totalBottom).toBeCloseTo(10);
    
    // Total Top Slanted: Front/Back: sqrt(3^2 + 1^2) = 3.1622. Total = 6.3245
    expect(result.details.totalTopSlanted).toBeCloseTo(6.324, 2);
    
    // Total Top Flat: Left: 2, Right: 2. Total = 4 m
    expect(result.details.totalTopFlat).toBeCloseTo(4);
    
    // Total End Profile: 0
    expect(result.details.totalEndProfile).toBeCloseTo(0);
    
    // Corners: 4
    expect(result.details.corners).toBe(4);
    
    // Corner Pieces Needed:
    // Front-Left: 2.5 -> ceil(2.5/4) = 1
    // Front-Right: 3.5 -> ceil(3.5/4) = 1
    // Back-Left: 2.5 -> ceil(2.5/4) = 1
    // Back-Right: 3.5 -> ceil(3.5/4) = 1
    // Total = 4 pieces
    expect(result.details.cornerPiecesNeeded).toBe(4);
  });
});
