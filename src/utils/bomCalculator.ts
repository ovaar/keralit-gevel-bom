import { Dimensions, Opening, SelectedSides, BOMItem, BOMResult, BOMCategory } from '../types';
import { calculateCuttingPlan } from './cuttingCalculator';

const PRICELIST: Record<string, { name: string; category: BOMCategory; pricePerM?: number; pricePerPiece?: number; pricePerPack?: number; length?: number; packSize: number }> = {
  '2803': { name: 'Basis uitwendig hoekprofiel 2x400 cm', category: 'Hoeksysteem (overlappend)', pricePerM: 8.03, length: 4, packSize: 2 },
  '2812': { name: 'Uitwendig rechthoekprofiel 2x400 cm', category: 'Hoeksysteem (overlappend)', pricePerM: 14.37, length: 4, packSize: 2 },
  '2822': { name: 'Eindkap voor 2812/2803 4 st', category: 'Hoeksysteem (overlappend)', pricePerPiece: 5.09, packSize: 4 },
  '2815': { name: 'Sponningdeel 167 mm 2x600 cm', category: 'Gevelpanelen', pricePerM: 15.64, length: 6, packSize: 2 },
  '2801': { name: 'Keralit schroef Torx (T20) 200 st', category: 'Afwerk- en hulpprofielen', pricePerPack: 19.98, packSize: 200 },
  '2882': { name: 'Tweezijdig ventilatieprofiel 2x400 cm', category: 'Afwerk- en hulpprofielen', pricePerM: 13.73, length: 4, packSize: 2 },
  '2807': { name: 'Basis eindprofiel 2x400 cm', category: 'Afwerk- en hulpprofielen', pricePerM: 5.14, length: 4, packSize: 2 },
  '2806': { name: 'Eindprofiel 17 mm 2x400 cm', category: 'Afwerk- en hulpprofielen', pricePerM: 8.51, length: 4, packSize: 2 },
  '2808': { name: 'Inhaak startprofiel 2x400 cm', category: 'Afwerk- en hulpprofielen', pricePerM: 5.02, length: 4, packSize: 2 },
  '2849': { name: 'Ventilatie trim/kraalprofiel 2x600 cm', category: 'Afwerk- en hulpprofielen', pricePerM: 8.42, length: 6, packSize: 2 },
  'HOUT_5400': { name: 'Vuren C Geschaafd 28x45mm geïmpregneerd, FSC (540cm)', category: 'Regelwerk & Folie', pricePerPiece: 9.45, length: 5.4, packSize: 1 },
  'FOLIE_MV150': { name: 'MorgoVent 150 Blauw/grijs 1500mm rol 50m1', category: 'Regelwerk & Folie', pricePerPiece: 133.88, packSize: 1 },
};

export function calculateBOM(dim: Dimensions, openings: Opening[], selected: SelectedSides): BOMResult {
  let totalArea = 0;
  let totalBottom = 0;
  let totalTopFlat = 0;
  let totalTopSlanted = 0;
  let totalEndProfile = 0;
  let totalWoodMeters = 0;
  let totalFoilMeters = 0;

  const getEdgeHeight = (corner: 'front-left' | 'front-right' | 'back-left' | 'back-right') => {
    let h1 = 0;
    let h2 = 0;
    if (corner === 'front-left') { h1 = dim.heightFront; h2 = dim.heightLeft; }
    if (corner === 'front-right') { h1 = dim.heightFront; h2 = dim.heightRight; }
    if (corner === 'back-left') { h1 = dim.heightBack; h2 = dim.heightLeft; }
    if (corner === 'back-right') { h1 = dim.heightBack; h2 = dim.heightRight; }

    const baseH = Math.max(h1, h2);

    if (dim.roofType === 'half-gable') {
      if (corner === 'front-right' || corner === 'back-right') {
        return baseH + dim.roofHeight;
      }
    }
    return baseH;
  };

  let cornersCount = 0;
  let cornerPieces = 0;

  const checkCorner = (w1: keyof SelectedSides, w2: keyof SelectedSides, corner: 'front-left' | 'front-right' | 'back-left' | 'back-right') => {
    const h = getEdgeHeight(corner);
    if (selected[w1] && selected[w2]) {
      cornersCount++;
      cornerPieces += Math.ceil(h / 4);
    } else {
      if (selected[w1]) totalEndProfile += h;
      if (selected[w2]) totalEndProfile += h;
    }
  };

  checkCorner('front', 'left', 'front-left');
  checkCorner('front', 'right', 'front-right');
  checkCorner('back', 'left', 'back-left');
  checkCorner('back', 'right', 'back-right');

  const processWall = (wall: 'front' | 'back' | 'left' | 'right', w: number, h: number) => {
    if (!selected[wall]) return;

    let area = 0;
    let grossArea = 0;
    let wallTopFlat = 0;
    let wallTopSlanted = 0;

    if (dim.roofType === 'flat') {
      grossArea = w * h;
      area = grossArea;
      wallTopFlat = w;
    } else if (dim.roofType === 'gable') {
      grossArea = w * h;
      if (wall === 'front' || wall === 'back') {
        grossArea += 0.5 * w * dim.roofHeight;
        wallTopSlanted = 2 * Math.sqrt(Math.pow(w / 2, 2) + Math.pow(dim.roofHeight, 2));
      } else {
        wallTopFlat = w;
      }
      area = grossArea;
    } else if (dim.roofType === 'half-gable') {
      if (wall === 'front' || wall === 'back') {
        grossArea = w * h + 0.5 * w * dim.roofHeight;
        wallTopSlanted = Math.sqrt(Math.pow(w, 2) + Math.pow(dim.roofHeight, 2));
      } else if (wall === 'left') {
        grossArea = w * h;
        wallTopFlat = w;
      } else if (wall === 'right') {
        grossArea = w * (h + dim.roofHeight);
        wallTopFlat = w;
      }
      area = grossArea;
    }

    const wallOpenings = openings.filter(o => o.wall === wall);
    
    // Foil calculation: 1.5m wide rolls
    let maxHeight = h;
    if (dim.roofType === 'gable' && (wall === 'front' || wall === 'back')) {
      maxHeight = h + dim.roofHeight;
    } else if (dim.roofType === 'half-gable' && (wall === 'front' || wall === 'back' || wall === 'right')) {
      maxHeight = h + dim.roofHeight;
    }
    const stripsNeeded = Math.ceil(maxHeight / 1.5);
    const foilMetersForWall = stripsNeeded * w;

    let wallBottom = w;
    let woodForWall = 0;

    // Wood & Foil calculation
    // Vertical battens every 30cm (0.3m)
    let numVertical = Math.ceil(w / 0.3) + 1;
    
    // Add an extra piece of wood for each corner this wall forms
    let extraBeams = 0;
    if (wall === 'front' || wall === 'back') {
      if (selected.left) extraBeams++;
      if (selected.right) extraBeams++;
    } else if (wall === 'left' || wall === 'right') {
      if (selected.front) extraBeams++;
      if (selected.back) extraBeams++;
    }
    numVertical += extraBeams;

    const avgHeight = grossArea / w;
    woodForWall += numVertical * avgHeight;
    // Horizontal top and bottom plates
    woodForWall += w * 2;

    for (const op of wallOpenings) {
      area -= op.width * op.height;
      
      // End profiles for left and right of opening
      totalEndProfile += 2 * op.height;
      // If window (y > 0), bottom of window gets end profile
      if (op.y > 0) {
        totalEndProfile += op.width;
      }

      // Top of the opening gets an end profile (instead of start profile)
      totalEndProfile += op.width;

      // Start profile logic
      if (op.y === 0) {
        wallBottom -= op.width; // Door interrupts the bottom start profile
      }

      // Remove vertical beams that would have been in the opening
      // Beams are spaced every 0.3m, so the number of beams in the opening is roughly op.width / 0.3
      const beamsInOpening = op.width / 0.3;
      woodForWall -= beamsInOpening * op.height;
    }

    totalArea += area;
    totalBottom += Math.max(0, wallBottom);
    totalTopFlat += wallTopFlat;
    totalTopSlanted += wallTopSlanted;
    totalWoodMeters += woodForWall;
    totalFoilMeters += foilMetersForWall;
  };

  processWall('front', dim.width, dim.heightFront);
  processWall('back', dim.width, dim.heightBack);
  processWall('left', dim.depth, dim.heightLeft);
  processWall('right', dim.depth, dim.heightRight);

  const cuttingPlan = calculateCuttingPlan(dim, openings, selected);
  const plankPieces = cuttingPlan.bins.length;

  // 2882: Corners + Top Slanted
  const pieces2882 = Math.ceil((cornersCount * 2.5 + totalTopSlanted) / 4);

  // 2807: Openings (Sides, Top, Bottom if y>0)
  const pieces2807 = Math.ceil(totalEndProfile / 4);

  // 2806: Openings + Top Slanted
  const pieces2806 = Math.ceil((totalEndProfile + totalTopSlanted) / 4);

  // 2808: Bottom Edges
  const pieces2808 = Math.ceil(totalBottom / 4);

  // 2849: Top Flat
  const pieces2849 = Math.ceil(totalTopFlat / 6);

  // Screws: roughly 1 per 30cm of plank length
  const totalPlankLength = cuttingPlan.bins.reduce((acc, bin) => acc + bin.used, 0);
  const screws = Math.ceil(totalPlankLength / 0.3);

  // Calculate wood pieces based on total length without waste margin
  const woodPiecesNeeded = Math.ceil(totalWoodMeters / 5.4);
  // Calculate foil rolls needed (50m per roll)
  const foilRollsNeeded = Math.ceil(totalFoilMeters / 50);

  const items: BOMItem[] = [];

  const addItem = (orderNr: keyof typeof PRICELIST, piecesNeeded: number) => {
    if (piecesNeeded <= 0) return;
    const item = PRICELIST[orderNr];
    let priceTotal = 0;
    
    const packs = Math.ceil(piecesNeeded / item.packSize);
    const totalPieces = packs * item.packSize;
    
    if ('pricePerM' in item) {
      const totalMeters = totalPieces * (item.length || 0);
      priceTotal = totalMeters * item.pricePerM;
    } else if ('pricePerPiece' in item) {
      priceTotal = totalPieces * item.pricePerPiece;
    } else if ('pricePerPack' in item) {
      priceTotal = packs * item.pricePerPack;
    }

    items.push({
      orderNr,
      name: item.name,
      category: item.category,
      packs,
      piecesPerPack: item.packSize,
      totalPieces,
      priceTotal
    });
  };

  addItem('2803', cornerPieces);
  addItem('2812', cornerPieces);
  addItem('2822', cornersCount); // 1 piece per corner, packs of 4
  addItem('2815', plankPieces);
  addItem('2801', screws); // We need 'screws' pieces, each pack is 200
  addItem('2882', pieces2882);
  addItem('2807', pieces2807);
  addItem('2806', pieces2806);
  addItem('2808', pieces2808);
  addItem('2849', pieces2849);
  addItem('HOUT_5400', woodPiecesNeeded);
  addItem('FOLIE_MV150', foilRollsNeeded);

  return {
    items,
    details: {
      totalArea,
      totalBottom,
      totalTopFlat,
      totalTopSlanted,
      totalEndProfile,
      totalWoodMeters,
      totalFoilMeters,
      corners: cornersCount,
      plankPiecesNeeded: plankPieces,
      cornerPiecesNeeded: cornerPieces,
      pieces2882Needed: pieces2882,
      pieces2807Needed: pieces2807,
      pieces2806Needed: pieces2806,
      pieces2808Needed: pieces2808,
      pieces2849Needed: pieces2849,
      screwsNeeded: screws,
      woodPiecesNeeded,
      foilRollsNeeded
    }
  };
}
