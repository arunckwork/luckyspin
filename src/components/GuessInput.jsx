import React from 'react';
import './GuessInput.css';

const GuessInput = ({ guesses, onGuessChange, disabled, correctGuesses }) => {
    const handleChange = (index, value) => {
        if (value.length > 1) return; // Only allow 1 digit
        if (value && !/^\d+$/.test(value)) return; // Only allow numbers

        const newGuesses = [...guesses];
        newGuesses[index] = value;
        onGuessChange(newGuesses);
    };

    return (
        <div className="guess-container">
            <h3>Guess the Numbers</h3>
            <div className="guess-inputs">
                {[0, 1, 2].map((index) => (
                    <input
                        key={index}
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
