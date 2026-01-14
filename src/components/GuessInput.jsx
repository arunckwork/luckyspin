import React from 'react';
import './GuessInput.css';

const GuessInput = ({ guesses, onGuessChange, disabled, correctGuesses }) => {
    const inputRefs = React.useRef([]);

    const handleChange = (index, value) => {
        if (value.length > 1) return; // Only allow 1 digit
        if (value && !/^\d+$/.test(value)) return; // Only allow numbers

        const newGuesses = [...guesses];
        newGuesses[index] = value;
        onGuessChange(newGuesses);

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
        </div>
    );
};

export default GuessInput;
