// Updated RubiksCube.tsx - Main React Component with proper state management

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { CubeModel } from '../models/CubeModel';
import { CubeRenderer } from './CubeRenderer';
import { Controls } from './Controls';
import { KeyboardControls } from '../utils/KeyboardHandler';

export const RubiksCube: React.FC = () => {
  const [cubeSize, setCubeSize] = useState(3);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastMoveSequence, setLastMoveSequence] = useState<string[]>([]);
  
  // CRITICAL FIX: Add a render trigger state
  const [renderKey, setRenderKey] = useState(0);

  // Create cube model instance - ONLY recreate when size changes
  const cubeModel = useMemo(() => new CubeModel(cubeSize), [cubeSize]);
  
  // Force re-render function
  const triggerUpdate = useCallback(() => {
    setRenderKey(prev => prev + 1);
  }, []);

  // Handle moves with proper state update
  const handleMove = useCallback((move: string, isPrime: boolean) => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    
    // Execute the move
    cubeModel.executeMove(move, !isPrime);
    
    // CRITICAL: Force React to re-render by updating state
    setTimeout(() => {
      setIsAnimating(false);
      triggerUpdate(); // This triggers the re-render
    }, 200);
  }, [cubeModel, isAnimating, triggerUpdate]);

  // Handle cube resizing
  const handleResize = useCallback((increase: boolean) => {
    if (isAnimating) return;
    
    const newSize = increase ? cubeSize + 1 : Math.max(2, cubeSize - 1);
    if (newSize !== cubeSize) {
      setCubeSize(newSize); // This will recreate the cubeModel via useMemo
      setLastMoveSequence([]);
      setRenderKey(0); // Reset render key
    }
  }, [cubeSize, isAnimating]);

  // Handle scrambling
  const handleScramble = useCallback(() => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    const sequence = cubeModel.scramble(25);
    setLastMoveSequence(sequence);
    
    setTimeout(() => {
      setIsAnimating(false);
      triggerUpdate(); // Force re-render after scramble
    }, 1000);
  }, [cubeModel, isAnimating, triggerUpdate]);

  // CRITICAL FIX: Get fresh cube data on every render when renderKey changes
  const cubieData = useMemo(() => {
    return cubeModel.getCubies().map(cubie => cubie.getData());
  }, [cubeModel, renderKey]); // Add renderKey as dependency

  const cameraPosition = useMemo(() => {
    return cubeModel.getCameraPosition();
  }, [cubeModel, cubeSize]);

  return (
    <div className="relative w-full h-screen">
      {/* 3D Renderer - Pass renderKey to force re-render */}
      <CubeRenderer 
        key={renderKey} // This forces complete re-render when renderKey changes
        cubies={cubieData}
        cameraPosition={cameraPosition}
      />
      
      {/* Controls */}
      <Controls
        onMove={handleMove}
        onResize={handleResize}
        onScramble={handleScramble}
        cubeSize={cubeSize}
        disabled={isAnimating}
      />
      
      {/* Keyboard Controls */}
      <KeyboardControls
        onMove={handleMove}
        onResize={handleResize}
      />
      
      {/* Status Display */}
      {lastMoveSequence.length > 0 && (
        <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 max-w-md">
          <h4 className="text-sm font-medium mb-2">Last Scramble:</h4>
          <div className="text-xs text-gray-600 flex flex-wrap gap-1">
            {lastMoveSequence.map((move, index) => (
              <span key={index} className="bg-gray-100 px-1 py-0.5 rounded">
                {move}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Statistics */}
      <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg p-3">
        <h4 className="text-sm font-medium mb-2">Cube Info</h4>
        <div className="text-xs space-y-1">
          <div>Size: {cubeSize}×{cubeSize}×{cubeSize}</div>
          <div>Total Pieces: {cubeModel.getTotalPieces()}</div>
          <div>Corners: 8</div>
          <div>Edges: {12 * (cubeSize - 2)}</div>
          <div>Centers: {6 * (cubeSize - 2) * (cubeSize - 2)}</div>
          <div>Render Key: {renderKey}</div> {/* Debug info */}
        </div>
      </div>
      
      {/* Loading Overlay */}
      {isAnimating && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              <span className="text-sm">Processing...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};