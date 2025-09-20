import React, { useEffect, useRef } from 'react';

interface KeyboardHandlerProps {
  onMove: (move: string, isPrime: boolean) => void;
  onResize: (increase: boolean) => void;
}

/**
 * Custom React hook to handle keyboard controls for Rubik's Cube interactions.
 * Supports face moves (R U F L D B), their prime (counter-clockwise) versions (with Shift),
 * and resizing the cube using Shift + '=' (increase) and Shift + '-' (decrease).
 */
export const useKeyboardControls = ({ onMove, onResize }: KeyboardHandlerProps) => {
  const keysPressed = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const isShift = event.shiftKey;
      
      // Prevent default behavior for our handled keys
      const handledKeys = ['r', 'u', 'f', 'l', 'd', 'b', '=', '-', '+'];
      if (handledKeys.includes(key)) {
        event.preventDefault();
      }

      // Avoid key repeat
      if (keysPressed.current.has(key)) return;
      keysPressed.current.add(key);

      // Handle cube moves
      switch (key) {
        case 'r':
          onMove('R', isShift);
          break;
        case 'u':
          onMove('U', isShift);
          break;
        case 'f':
          onMove('F', isShift);
          break;
        case 'l':
          onMove('L', isShift);
          break;
        case 'd':
          onMove('D', isShift);
          break;
        case 'b':
          onMove('B', isShift);
          break;
        case '=':
        case '+':
          if (isShift) {
            onResize(true);
          }
          break;
        case '-':
        case '_':
          if (isShift) {
            onResize(false);
          }
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      keysPressed.current.delete(event.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onMove, onResize]);
};

export const KeyboardControls: React.FC<KeyboardHandlerProps> = ({ onMove, onResize }) => {
  useKeyboardControls({ onMove, onResize });
  return null; // This component only handles keyboard events
};