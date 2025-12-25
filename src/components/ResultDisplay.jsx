import React from 'react';
import './ResultDisplay.css';

const ResultDisplay = ({ collectedNumbers }) => {
    return (
        <div className="result-container">
            <h3>Your Lucky Number</h3>
            <div className="digits-display">
                {[0, 1, 2].map((i) => (
                    <div key={i} className={`digit-box ${collectedNumbers[i] !== undefined ? 'filled' : 'empty'}`}>
                        {collectedNumbers[i] !== undefined ? collectedNumbers[i] : '?'}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ResultDisplay;
