
import React, { useState } from 'react';
import Wheel from './components/Wheel';
import Controls from './components/Controls';
import ResultDisplay from './components/ResultDisplay';
import GuessInput from './components/GuessInput';
import './App.css';

function App() {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [collectedNumbers, setCollectedNumbers] = useState([]);
  const [targetNumber, setTargetNumber] = useState(null);
  const [guesses, setGuesses] = useState(['', '', '']);
  const [correctGuesses, setCorrectGuesses] = useState([false, false, false]);

  const NUM_SEGMENTS = 10;
  const DEGREES_PER_SEGMENT = 360 / NUM_SEGMENTS;
  // NOTE: Wheel numbers are [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] in clockwise order
  // When rotation is 0, the arrow (at top) points to the boundary between 9 and 0... wait.
  // We need to calibrate.
  // In Wheel.jsx:
  // Segment 0 is at 0 degrees.
  // Arrow is at top. 0 degrees rotation means segment 0 is at top.
  // Wait, if 0 is at top, and we rotate clockwise, segment 9 comes to top? No, segment 1 goes to right, 9 goes to left.
  // To get a number X to top, we need to rotate the wheel such that segment X is at -90deg?

  // Let's assume standard mathematics: 0 deg is right. -90 (or 270) is top.
  // Wheel styles: arrow is at top. Segment 0 starts at 0 rotation which is typically "East".
  // But we have `transform: rotate(rotation)`.
  // Inside Wheel, we might need adjustments.

  // Let's simplify:
  // Randomly pick a number 0-9.
  // Calculate the angle required to point to that number.
  // Add 5 full spins (5 * 360).
  // Update rotation.

  const spinWheel = () => {
    if (collectedNumbers.length >= 3) return;

    setIsSpinning(true);

    // 1. Pick a random number
    const newTargetNumber = Math.floor(Math.random() * 10);
    setTargetNumber(newTargetNumber);

    // 2. Calculate angle
    // Segment 0 center is at 0 deg.
    // Arrow is at TOP (which corresponds to -90 deg or 270 deg in standard CSS if 0 is right).
    // Actually, usually in CSS rotate(0) is original position.
    // If we want index N under the arrow. 
    // And Arrow is at top.

    // Let's assume the wheel renders such that index 0 is at top initially?
    // In Wheel.css: 
    // .wheel-segment is centered. transform: rotate(index * 36deg).
    // So index 0 is at 0 deg. Index 1 at 36 deg.
    // 0 deg in CSS usually points UP if it's a div... no, 0 deg rotation doesn't change position. 
    // If the content inside is layouted ...
    // Let's assume we need to adjust via trial or safe calculation.

    // Safe calculation:
    // To bring index N to the top (which is -90 deg relative to 0 deg? OR just 0 deg if 0 is already top?).
    // In Wheel.jsx:
    // <div className="wheel-segment" style={{ transform: rotate(index * 36deg) }}> ... </span>
    // So Segment 0 is at 0deg.
    // If 0deg is "North" (12 o'clock), then it's already under the arrow if arrow is at 12 o'clock.
    // To bring Segment 1 (at 36deg CW) to 12 o'clock, we must rotate the WHEEL by -36deg (CCW).

    // So targetRotation = -1 * newTargetNumber * 36;

    // Add extra spins
    const extraSpins = 5 * 360;

    // Adjust logic to prevent rewinding. We always add.
    // We need to reach a value that is congruent to (-newTargetNumber * 36) mod 360.
    // New Rotation must be > current Rotation.

    const currentRotationMod = rotation % 360;
    const desiredRotationInOneTurn = (-newTargetNumber * DEGREES_PER_SEGMENT);
    // Normalize desired to be positive 0-360 range for easier calculation?? No need.
    // We want target = some K * 360 + desired.

    // Let's just do: 
    // newRotation = rotation + extraSpins + diff;

    // But we need to align exactly.
    // Let's determine the exact target angle first.
    // Target Angle = - (newTargetNumber * 36).
    // e.g. Target 1 => -36 deg. Target 0 => 0 deg. Target 9 => -324 or +36 deg.

    // We wan't to go from current 'rotation' to 'target angle' BUT adding at least `extraSpins`.
    // And we must ensure we end up at `Target Angle + N * 360`.

    // Safe jitter: +/- 5 degrees to ensure it stays well within sector.
    const jitter = Math.floor(Math.random() * 11) - 5; // -5 to +5

    // Target Rotation Base = - (N * 36 + 18) + jitter
    // This aligns the Center of the Sector (18 deg offset) to the Arrow.
    const targetAngleBase = -1 * (newTargetNumber * DEGREES_PER_SEGMENT + 18) + jitter;

    // Current rotation could be anything, e.g. 1080.
    // We want next rotation to be > 1080 + extraSpins.
    const minNextRotation = rotation + extraSpins;

    // Find K such that (targetAngleBase + K * 360) >= minNextRotation.
    const K = Math.ceil((minNextRotation - targetAngleBase) / 360);
    const finalRotation = targetAngleBase + (K * 360);

    // Add a random offset within the segment for realism? 
    // Segment is 36 deg wide. Center is at 0. Edges at -18 and +18.
    // Let's keep it centered for now to ensure it points to the number clearly.

    setRotation(finalRotation);
  };

  const handSpinEnd = () => {
    setIsSpinning(false);
    if (targetNumber !== null) {
      setCollectedNumbers(prev => {
        const newCollected = [...prev, targetNumber];

        // Check guess for this specific spin (which index is this?)
        // The index of the number we just collected is newCollected.length - 1
        const currentIndex = newCollected.length - 1;

        if (guesses[currentIndex] !== '' && parseInt(guesses[currentIndex]) === targetNumber) {
          setCorrectGuesses(prevCorrect => {
            const newCorrect = [...prevCorrect];
            newCorrect[currentIndex] = true;
            return newCorrect;
          });
        }

        return newCollected;
      });
    }
  };

  const handleReset = () => {
    setCollectedNumbers([]);
    setTargetNumber(null);
    setRotation(0);
    setIsSpinning(false);
    setGuesses(['', '', '']);
    setCorrectGuesses([false, false, false]);
  };

  return (
    <div className="App">
      <header>
        <h1>Lucky Wheel</h1>
        <p>Spin 3 times to discover your fortune!</p>
      </header>

      <main>
        <Wheel
          rotation={rotation}
          isSpinning={isSpinning}
          onSpinEnd={handSpinEnd}
          targetNumber={targetNumber}
        />

        <GuessInput
          guesses={guesses}
          onGuessChange={setGuesses}
          disabled={collectedNumbers.length > 0 || isSpinning}
          correctGuesses={correctGuesses}
        />

        <ResultDisplay collectedNumbers={collectedNumbers} />

        <Controls
          onSpin={spinWheel}
          onReset={handleReset}
          isSpinning={isSpinning}
          disabled={collectedNumbers.length >= 3}
          gameOver={collectedNumbers.length >= 3}
          spinCount={collectedNumbers.length}
        />
      </main>
    </div>
  );
}

export default App;
