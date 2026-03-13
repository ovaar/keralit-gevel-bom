export interface Dimensions {
  width: number;
  depth: number;
  heightFront: number;
  heightBack: number;
  heightLeft: number;
  heightRight: number;
  roofType: 'flat' | 'gable' | 'half-gable';
  roofHeight: number;
}

export interface Opening {
  id: string;
  wall: 'front' | 'back' | 'left' | 'right';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SelectedSides {
  front: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
}

export type BOMCategory = 
  | 'Gevelpanelen' 
  | 'Afwerk- en hulpprofielen' 
  | 'Hoeksysteem (overlappend)' 
  | 'Hoeksysteem (massief)' 
  | 'Eindkapsysteem (incl. connector)'
  | 'Regelwerk & Folie';

export interface BOMItem {
  orderNr: string;
  name: string;
  category: BOMCategory;
  packs: number;
  piecesPerPack: number;
  totalPieces: number;
  priceTotal: number;
}

export interface CalculationDetails {
  totalArea: number;
  totalBottom: number;
  totalTopFlat: number;
  totalTopSlanted: number;
  totalEndProfile: number;
  totalWoodMeters: number;
  totalFoilMeters: number;
  corners: number;
  plankPiecesNeeded: number;
  cornerPiecesNeeded: number;
  pieces2882Needed: number;
  pieces2807Needed: number;
  pieces2806Needed: number;
  pieces2808Needed: number;
  pieces2849Needed: number;
  screwsNeeded: number;
  woodPiecesNeeded: number;
  foilRollsNeeded: number;
}

export interface BOMResult {
  items: BOMItem[];
  details: CalculationDetails;
}
