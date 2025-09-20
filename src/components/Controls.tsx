import React from 'react';
import { RotateCcw, RotateCw, Plus, Minus, Shuffle } from 'lucide-react';

interface ControlsProps {
  onMove: (move: string, isPrime: boolean) => void;
  onResize: (increase: boolean) => void;
  onScramble: () => void;
  cubeSize: number;
  disabled?: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  onMove,
  onResize,
  onScramble,
  cubeSize,
  disabled = false
}) => {
  const moveButtons = [
    { move: 'U', label: 'U', color: 'bg-white hover:bg-gray-100 border-gray-300' },
    { move: 'F', label: 'F', color: 'bg-green-500 hover:bg-green-600 text-white' },
    { move: 'R', label: 'R', color: 'bg-red-500 hover:bg-red-600 text-white' },
    { move: 'B', label: 'B', color: 'bg-blue-500 hover:bg-blue-600 text-white' },
    { move: 'L', label: 'L', color: 'bg-orange-500 hover:bg-orange-600 text-white' },
    { move: 'D', label: 'D', color: 'bg-yellow-400 hover:bg-yellow-500 text-black' }
  ];

  const handleMoveClick = (move: string, isPrime: boolean) => {
    if (disabled) return;
    onMove(move, isPrime);
  };

  const handleResizeClick = (increase: boolean) => {
    if (disabled) return;
    if (increase || cubeSize > 2) {
      onResize(increase);
    }
  };

  return (
    <div className="fixed top-4 left-4 bg-white rounded-lg shadow-lg p-4 z-10">
      <div className="space-y-4">
        {/* Cube Size Controls */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium">Size: {cubeSize}×{cubeSize}</span>
          <button
            onClick={() => handleResizeClick(false)}
            disabled={disabled || cubeSize <= 2}
            className="p-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Decrease size (Shift + -)"
          >
            <Minus size={16} />
          </button>
          <button
            onClick={() => handleResizeClick(true)}
            disabled={disabled}
            className="p-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
            title="Increase size (Shift + =)"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* Move Controls */}
        <div>
          <h3 className="text-sm font-medium mb-2">Face Rotations</h3>
          <div className="grid grid-cols-3 gap-1">
            {moveButtons.map(({ move, label, color }) => (
              <div key={move} className="flex space-x-1">
                <button
                  onClick={() => handleMoveClick(move, false)}
                  disabled={disabled}
                  className={`px-2 py-1 rounded text-sm font-medium border transition-colors ${color} disabled:opacity-50 disabled:cursor-not-allowed`}
                  title={`${move} move (${move.toLowerCase()} key)`}
                >
                  {label}
                </button>
                <button
                  onClick={() => handleMoveClick(move, true)}
                  disabled={disabled}
                  className={`px-1 py-1 rounded text-xs border transition-colors bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed`}
                  title={`${move}' move (Shift + ${move.toLowerCase()})`}
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Utility Controls */}
        <div className="space-y-2">
          <button
            onClick={onScramble}
            disabled={disabled}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Scramble cube"
          >
            <Shuffle size={16} />
            <span className="text-sm">Scramble</span>
          </button>
        </div>

        {/* Instructions */}
        <div className="text-xs text-gray-600 space-y-1 pt-2 border-t">
          <div><strong>Keyboard Controls:</strong></div>
          <div>R U F L D B - Face moves</div>
          <div>Shift + move - Prime moves</div>
          <div>Shift + / - - Resize cube</div>
          <div>Mouse - Rotate view</div>
          <div>Scroll - Zoom</div>
        </div>
      </div>
    </div>
  );
};