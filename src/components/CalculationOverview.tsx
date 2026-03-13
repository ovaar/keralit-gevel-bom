import React from 'react';
import { CalculationDetails } from '../types';

interface CalculationOverviewProps {
  details: CalculationDetails;
}

export const CalculationOverview: React.FC<CalculationOverviewProps> = ({ details }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-6">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-900">Calculation Overview</h3>
        <p className="text-sm text-gray-500">Intermediate values used to determine the Bill of Materials</p>
      </div>
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3 border-b pb-2">Measurements</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Area to Cover:</dt>
              <dd className="font-medium text-gray-900">{details.totalArea.toFixed(2)} m²</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Bottom Edge:</dt>
              <dd className="font-medium text-gray-900">{details.totalBottom.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Top Edge (Flat):</dt>
              <dd className="font-medium text-gray-900">{details.totalTopFlat.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Top Edge (Slanted):</dt>
              <dd className="font-medium text-gray-900">{details.totalTopSlanted.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total End Profile Edge:</dt>
              <dd className="font-medium text-gray-900">{details.totalEndProfile.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Wood Frame Length:</dt>
              <dd className="font-medium text-gray-900">{details.totalWoodMeters.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Total Foil Length (1.5m wide):</dt>
              <dd className="font-medium text-gray-900">{details.totalFoilMeters.toFixed(2)} m</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Number of Corners:</dt>
              <dd className="font-medium text-gray-900">{details.corners}</dd>
            </div>
          </dl>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3 border-b pb-2">Pieces Needed (Before Packing)</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Planks (6m):</dt>
              <dd className="font-medium text-gray-900">{details.plankPiecesNeeded} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Corner Profiles (4m):</dt>
              <dd className="font-medium text-gray-900">{details.cornerPiecesNeeded} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Tweezijdig ventilatieprofiel 2882 (4m):</dt>
              <dd className="font-medium text-gray-900">{details.pieces2882Needed} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Basis eindprofiel 2807 (4m):</dt>
              <dd className="font-medium text-gray-900">{details.pieces2807Needed} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Eindprofiel 17 mm 2806 (4m):</dt>
              <dd className="font-medium text-gray-900">{details.pieces2806Needed} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Inhaak startprofiel 2808 (4m):</dt>
              <dd className="font-medium text-gray-900">{details.pieces2808Needed} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Ventilatie trim/kraalprofiel 2849 (6m):</dt>
              <dd className="font-medium text-gray-900">{details.pieces2849Needed} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Screws:</dt>
              <dd className="font-medium text-gray-900">{details.screwsNeeded} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Wood Beams (5.4m):</dt>
              <dd className="font-medium text-gray-900">{details.woodPiecesNeeded} pieces</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Vapor Foil Rolls (50m):</dt>
              <dd className="font-medium text-gray-900">{details.foilRollsNeeded} rolls</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
