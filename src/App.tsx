import React, { useState, useEffect, useMemo } from 'react';
import { Dimensions, Opening, SelectedSides } from './types';
import { calculateBOM } from './utils/bomCalculator';
import { Controls } from './components/Controls';
import { ShedVisualizer } from './components/ShedVisualizer';
import { BOMTable } from './components/BOMTable';
import { CalculationOverview } from './components/CalculationOverview';
import { CuttingPlan } from './components/CuttingPlan';
import { HardHat } from 'lucide-react';

function useLocalStorage<T>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

export default function App() {
  const [dimensions, setDimensions] = useLocalStorage<Dimensions>('keralit-dimensions', {
    width: 2,
    depth: 2,
    heightFront: 2.5,
    heightBack: 2.5,
    heightLeft: 2.5,
    heightRight: 2.5,
    roofType: 'gable',
    roofHeight: 1,
  });

  // Migration for old local storage format
  useEffect(() => {
    if ((dimensions as any).height !== undefined && dimensions.heightFront === undefined) {
      setDimensions(prev => {
        const oldHeight = (prev as any).height || 2.5;
        const newDim = { ...prev };
        delete (newDim as any).height;
        return {
          ...newDim,
          heightFront: oldHeight,
          heightBack: oldHeight,
          heightLeft: oldHeight,
          heightRight: oldHeight,
        };
      });
    }
  }, [dimensions, setDimensions]);

  const [openings, setOpenings] = useLocalStorage<Opening[]>('keralit-openings', []);

  const [selectedSides, setSelectedSides] = useLocalStorage<SelectedSides>('keralit-selectedSides', {
    front: true,
    back: true,
    left: true,
    right: true,
  });

  const bomResult = useMemo(() => {
    return calculateBOM(dimensions, openings, selectedSides);
  }, [dimensions, openings, selectedSides]);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <HardHat className="w-8 h-8 text-indigo-600 mr-3" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Keralit BOM Calculator</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar: Controls */}
          <div className="lg:col-span-4 space-y-6">
            <Controls
              dimensions={dimensions}
              setDimensions={setDimensions}
              openings={openings}
              setOpenings={setOpenings}
              selectedSides={selectedSides}
              setSelectedSides={setSelectedSides}
            />
          </div>

          {/* Main Area: 3D View and BOM Table */}
          <div className="lg:col-span-8 space-y-8 flex flex-col">
            <div className="h-[500px] w-full rounded-xl shadow-sm border border-gray-200 bg-white p-2">
              <ShedVisualizer
                dimensions={dimensions}
                openings={openings}
                selectedSides={selectedSides}
              />
            </div>

            <BOMTable items={bomResult.items} />
            <CalculationOverview details={bomResult.details} />
            <CuttingPlan
              dimensions={dimensions}
              openings={openings}
              selectedSides={selectedSides}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

