import React from 'react';
import { Dimensions, Opening, SelectedSides } from '../types';
import { calculateCuttingPlan, PLANK_LENGTH } from '../utils/cuttingCalculator';

interface CuttingPlanProps {
  dimensions: Dimensions;
  openings: Opening[];
  selectedSides: SelectedSides;
}

export const CuttingPlan: React.FC<CuttingPlanProps> = ({ dimensions, openings, selectedSides }) => {
  const plan = calculateCuttingPlan(dimensions, openings, selectedSides);

  if (plan.bins.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Cutting Plan</h2>
        <p className="text-sm text-gray-500">No planks required for the current selection.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Cutting Plan (Gevelpanelen)</h2>
        <div className="text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-200">
          <span className="font-medium">{plan.bins.length}</span> planks needed (600cm)
        </div>
      </div>

      <div className="space-y-4">
        {plan.bins.map((bin, index) => (
          <div key={bin.id} className="space-y-1">
            <div className="flex justify-between text-xs text-gray-500 px-1">
              <span>Plank {index + 1}</span>
              <span>Used: {bin.used.toFixed(2)}m / {PLANK_LENGTH}m</span>
            </div>
            <div className="h-8 w-full bg-gray-100 rounded-md overflow-hidden flex border border-gray-200">
              {bin.pieces.map((piece) => {
                const widthPercent = (piece.length / PLANK_LENGTH) * 100;
                // Generate a consistent color based on the wall
                const getWallColor = (wall: string) => {
                  switch (wall) {
                    case 'front': return 'bg-blue-400';
                    case 'back': return 'bg-green-400';
                    case 'left': return 'bg-purple-400';
                    case 'right': return 'bg-orange-400';
                    default: return 'bg-gray-400';
                  }
                };

                return (
                  <div
                    key={piece.id}
                    className={`h-full ${getWallColor(piece.wall)} border-r border-white/30 flex items-center justify-center text-xs font-medium text-white shadow-sm`}
                    style={{ width: `${widthPercent}%` }}
                    title={`${piece.wall} wall, y=${piece.y.toFixed(2)}m, length=${piece.length.toFixed(2)}m`}
                  >
                    {piece.length > 0.3 ? `${piece.length.toFixed(2)}m` : ''}
                  </div>
                );
              })}
              {/* Waste portion */}
              <div 
                className="h-full bg-gray-200 flex items-center justify-center text-xs text-gray-400"
                style={{ width: `${((PLANK_LENGTH - bin.used) / PLANK_LENGTH) * 100}%` }}
              >
                {(PLANK_LENGTH - bin.used) > 0.3 ? `${(PLANK_LENGTH - bin.used).toFixed(2)}m waste` : ''}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-blue-400"></div>
          <span className="text-gray-600">Front</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-green-400"></div>
          <span className="text-gray-600">Back</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-purple-400"></div>
          <span className="text-gray-600">Left</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-orange-400"></div>
          <span className="text-gray-600">Right</span>
        </div>
      </div>
    </div>
  );
};
