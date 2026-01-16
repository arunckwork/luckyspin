import React from 'react';
import './GuessInput.css';

const GuessInput = ({ guesses, onGuessChange, disabled, correctGuesses, userBalance, poolAmount }) => {
    const inputRefs = React.useRef([]);
    const [isGlancing, setIsGlancing] = React.useState(false);

    const handleChange = (index, value) => {
        if (value.length > 1) return; // Only allow 1 digit
        if (value && !/^\d+$/.test(value)) return; // Only allow numbers

        const newGuesses = [...guesses];
        newGuesses[index] = value;
        onGuessChange(newGuesses);

        // Trigger glance effect
        setIsGlancing(false); // Reset first to allow re-triggering if typing fast
        setTimeout(() => setIsGlancing(true), 10);

        // Remove effect after animation
        setTimeout(() => setIsGlancing(false), 600);

        // Auto-focus logic
        if (value.length === 1) {
            if (index < 2) {
                inputRefs.current[index + 1]?.focus();
            } else {
                document.getElementById('spin-button')?.focus();
            }
        }
    };

    return (
        <div className="guess-container">
            <h3>Guess the Numbers</h3>
            <div className="guess-row">
                <div className="coin-container">
                    <div className={`coin ${isGlancing ? 'glance' : ''}`}>
                        <span>$</span>
                    </div>
                    <span className="coin-count">{userBalance !== undefined ? userBalance : 0}</span>
                </div>

                <div className="guess-inputs">
                    {[0, 1, 2].map((index) => (
                        <input
                            key={index}
                            ref={(el) => (inputRefs.current[index] = el)}
                            type="text"
                            inputMode="numeric"
                            className={`guess-box ${correctGuesses[index] ? 'correct' : ''}`}
                            value={guesses[index]}
                            onChange={(e) => handleChange(index, e.target.value)}
                            disabled={disabled}
                            placeholder="-"
                            maxLength={1}
                        />
                    ))}
                </div>

                <div className="coin-container">
                    <div className={`coin ${isGlancing ? 'glance' : ''}`}>
                        <span>$</span>
                    </div>
                    <span className="coin-count">{poolAmount !== undefined ? poolAmount : 0}</span>
                </div>
            </div>
        </div>
    );
};

export default GuessInput;
