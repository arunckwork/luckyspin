import React, { useEffect, useState } from 'react';
import './Wheel.css';

const Wheel = ({ rotation, isSpinning, onSpinEnd, targetNumber }) => {
  // Numbers on the wheel: 0-9
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const segmentAngle = 360 / numbers.length;

  useEffect(() => {
    if (!isSpinning && rotation > 0) {
      // Simulate "slow rotation needs to stop" logic handled by parent via rotation prop transition
      // But we need to trigger onSpinEnd when transition finishes.
      // This is often better handled by onTransitionEnd event on the DOM element.
    }
  }, [isSpinning, rotation]);

  const handleTransitionEnd = () => {
    if (isSpinning) {
      onSpinEnd();
    }
  };

  return (
    <div className="wheel-container">
      <div className="pointer-arrow"></div>
      <div
        className="wheel"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning ? 'transform 4s cubic-bezier(0.1, 0.7, 0.1, 1)' : 'none'
        }}
        onTransitionEnd={handleTransitionEnd}
      >
        {numbers.map((number, index) => (
          <div
            key={number}
            className="wheel-segment"
            style={{
              '--i': index,
              transform: `rotate(${index * segmentAngle + 270 + 18}deg)`,
            }}
          >
            <span className="number" style={{ transform: `rotate(${-(index * segmentAngle + 270 + 18)}deg)` }}>
              {number}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wheel;
