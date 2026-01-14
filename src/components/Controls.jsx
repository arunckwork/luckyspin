import React from 'react';
import './Controls.css';

const Controls = ({ onSpin, onReset, isSpinning, disabled, gameOver, spinCount }) => {
    return (
        <div className="controls-container">
            {gameOver ? (
                <button className="btn-reset" onClick={onReset}>
                    Start New Game
                </button>
            ) : (
                <button
                    id="spin-button"
                    className="btn-spin"
                    onClick={onSpin}
                    disabled={disabled || isSpinning}
                >
                    {isSpinning ? 'Spinning...' : `Spin (${3 - spinCount} left)`}
                </button>
            )}
        </div>
    );
};

export default Controls;
