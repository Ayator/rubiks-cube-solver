import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { CubeModel } from '../models/CubeModel';
import { CubeRenderer } from './CubeRenderer';
import { Controls } from './Controls';
import { KeyboardControls } from '../utils/KeyboardHandler';

export const RubiksCube: React.FC = () => {
  const [cubeSize, setCubeSize] = useState(3);
  const [lastMoveSequence, setLastMoveSequence] = useState<string[]>([]);
  
  const animationFrameId = useRef<number|undefined>(undefined);
  const [renderKey, setRenderKey] = useState(0); // Used to force a render
  
  // Create cube model instance - only recreate when size changes
  const cubeModelRef = useRef<CubeModel>(new CubeModel(cubeSize));
  // This ensures cubeModel re-creates only when size changes:
  useEffect(() => {
    cubeModelRef.current = new CubeModel(cubeSize);
    setRenderKey(x => x + 1); // force rerender on cube size change too
  }, [cubeSize]);
  const cubeModel = cubeModelRef.current;

  // Force re-render helper
  const triggerUpdate = useCallback(() => setRenderKey(x => x + 1), []);

  // Main animation loop
  useEffect(() => {
    function animate(now: number) {
      // Advance animation in model
      const needsContinue = cubeModel.updateAnimation(now);
      // Always force a render: the animation system implements smooth interpolation
      triggerUpdate();
      // Continue animation
      if (needsContinue || cubeModel.isAnimating() || cubeModel.getMoveQueue().length > 0) {
        animationFrameId.current = requestAnimationFrame(animate);
      } else {
        animationFrameId.current = undefined;
      }
    }
    
    // Only start animation loop if cube is animating or has moves queued
    if (cubeModel.isAnimating() || cubeModel.getMoveQueue().length > 0) {
      if (!animationFrameId.current) {
        animationFrameId.current = requestAnimationFrame(animate);
      }
    }
    // Cleanup
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = undefined;
      }
    };
  }, [renderKey]);

  // Handle move input (queue moves even during animation)
  const handleMove = useCallback((move: string, isPrime: boolean) => {
    cubeModel.queueMove(move, !isPrime);
    triggerUpdate();
  }, [cubeModel, triggerUpdate]);

  // Handle cube resizing
  const handleResize = useCallback((increase: boolean) => {
    const newSize = increase ? cubeSize + 1 : Math.max(2, cubeSize - 1);
    if (newSize !== cubeSize) {
      setCubeSize(newSize);
      setLastMoveSequence([]);
      // cubeModelRef is reset automatically on next render because of above
      triggerUpdate();
    }
  }, [cubeSize, triggerUpdate]);

  // Handle scrambling - instantly applies scramble (not animated)
  const handleScramble = useCallback(() => {
    const sequence = cubeModel.scramble(25);
    setLastMoveSequence(sequence);
    triggerUpdate();
  }, [cubeModel, triggerUpdate]);

  // Get fresh cube data for rendering
  const cubieData = useMemo(() => cubeModelRef.current.getCubies().map(c => c.getData()), [renderKey]);

  // const cubieData = useMemo(() => {
  //   return cubeModel.getCubies().map(cubie => cubie.getData());
  // }, [cubeModel, cubeModel.isAnimating(), cubeModel.getMoveQueue().length]);

  const cameraPosition = useMemo(() => {
    return cubeModel.getCameraPosition();
  }, [cubeModel, cubeSize]);

  // Animation/move queue for state display/debug UI
  const isAnimating = cubeModel.isAnimating();
  const moveQueue = cubeModel.getMoveQueue();

  return (
    <div className="relative w-full h-screen">
      <CubeRenderer
        cubies={cubieData}
        cameraPosition={cameraPosition}
      />
      <Controls
        onMove={handleMove}
        onResize={handleResize}
        onScramble={handleScramble}
        cubeSize={cubeSize}
        disabled={false}
      />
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
          <div>Animating: {isAnimating ? 'Yes' : 'No'}</div>
          <div>Move Queue: {moveQueue.map(m => (m.move + (m.clockwise ? "" : "'"))).join(' ')}</div>
        </div>
      </div>
      {/* Animation Overlay if needed */}
      {isAnimating && (
        <div className="fixed inset-0 pointer-events-none z-10"></div>
      )}
    </div>
  );
};
