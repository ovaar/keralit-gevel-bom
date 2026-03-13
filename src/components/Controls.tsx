import React from 'react';
import { Dimensions, Opening, SelectedSides } from '../types';
import { Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ControlsProps {
  dimensions: Dimensions;
  setDimensions: React.Dispatch<React.SetStateAction<Dimensions>>;
  openings: Opening[];
  setOpenings: React.Dispatch<React.SetStateAction<Opening[]>>;
  selectedSides: SelectedSides;
  setSelectedSides: React.Dispatch<React.SetStateAction<SelectedSides>>;
}

export const Controls: React.FC<ControlsProps> = ({
  dimensions,
  setDimensions,
  openings,
  setOpenings,
  selectedSides,
  setSelectedSides,
}) => {
  const handleDimChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setDimensions((prev) => ({
      ...prev,
      [name]: name === 'roofType' ? value : parseFloat(value) || 0,
    }));
  };

  const handleSideToggle = (side: keyof SelectedSides) => {
    setSelectedSides((prev) => ({ ...prev, [side]: !prev[side] }));
  };

  const addOpening = () => {
    setOpenings((prev) => [
      ...prev,
      { id: uuidv4(), wall: 'front', x: 0, y: 0, width: 0.9, height: 2.1 },
    ]);
  };

  const updateOpening = (id: string, field: keyof Opening, value: string | number) => {
    setOpenings((prev) =>
      prev.map((op) => (op.id === id ? { ...op, [field]: value } : op))
    );
  };

  const removeOpening = (id: string) => {
    setOpenings((prev) => prev.filter((op) => op.id !== id));
  };

  return (
    <div className="space-y-6 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Shed Dimensions</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Width (m)</label>
            <input
              type="number"
              name="width"
              value={dimensions.width}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Depth (m)</label>
            <input
              type="number"
              name="depth"
              value={dimensions.depth}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Front Height (m)</label>
            <input
              type="number"
              name="heightFront"
              value={dimensions.heightFront || 0}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Back Height (m)</label>
            <input
              type="number"
              name="heightBack"
              value={dimensions.heightBack || 0}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Left Height (m)</label>
            <input
              type="number"
              name="heightLeft"
              value={dimensions.heightLeft || 0}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Right Height (m)</label>
            <input
              type="number"
              name="heightRight"
              value={dimensions.heightRight || 0}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              step="0.1"
              min="0.1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Roof Type</label>
            <select
              name="roofType"
              value={dimensions.roofType}
              onChange={handleDimChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="flat">Flat</option>
              <option value="gable">Gable</option>
              <option value="half-gable">Half Gable (Shared)</option>
            </select>
          </div>
          {(dimensions.roofType === 'gable' || dimensions.roofType === 'half-gable') && (
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Gable Height (m)</label>
              <input
                type="number"
                name="roofHeight"
                value={dimensions.roofHeight}
                onChange={handleDimChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                step="0.1"
                min="0"
              />
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Keralit Cladding</h2>
        <p className="text-sm text-gray-500 mb-3">Select which sides should be fitted with Keralit:</p>
        <div className="grid grid-cols-2 gap-3">
          {(['front', 'back', 'left', 'right'] as const).map((side) => (
            <label key={side} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedSides[side]}
                onChange={() => handleSideToggle(side)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700 capitalize">{side} Wall</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Openings</h2>
          <button
            onClick={addOpening}
            className="flex items-center px-3 py-1.5 text-sm bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 transition-colors"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Opening
          </button>
        </div>
        
        {openings.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No doors or windows added.</p>
        ) : (
          <div className="space-y-4">
            {openings.map((op, index) => (
              <div key={op.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 relative">
                <button
                  onClick={() => removeOpening(op.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Wall</label>
                    <select
                      value={op.wall}
                      onChange={(e) => updateOpening(op.id, 'wall', e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                    >
                      <option value="front">Front</option>
                      <option value="back">Back</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Position X (m)</label>
                    <input
                      type="number"
                      value={op.x}
                      onChange={(e) => updateOpening(op.id, 'x', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                      step="0.1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Width (m)</label>
                    <input
                      type="number"
                      value={op.width}
                      onChange={(e) => updateOpening(op.id, 'width', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                      step="0.1"
                      min="0.1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Height (m)</label>
                    <input
                      type="number"
                      value={op.height}
                      onChange={(e) => updateOpening(op.id, 'height', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                      step="0.1"
                      min="0.1"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Bottom Y (m)</label>
                    <input
                      type="number"
                      value={op.y}
                      onChange={(e) => updateOpening(op.id, 'y', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md"
                      step="0.1"
                      min="0"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
