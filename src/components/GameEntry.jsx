
import React, { useState, useEffect } from 'react';
import Wheel from './Wheel';
import Controls from './Controls';
import ResultDisplay from './ResultDisplay';
import GuessInput from './GuessInput';
import '../App.css';
import { supabase } from '../supabaseClient';
import confetti from 'canvas-confetti';

function GameEntry() {
    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);
    const [collectedNumbers, setCollectedNumbers] = useState([]);
    const [targetNumber, setTargetNumber] = useState(null);
    const [guesses, setGuesses] = useState(['', '', '']);
    const [correctGuesses, setCorrectGuesses] = useState([false, false, false]);
    const [userBalance, setUserBalance] = useState(0);
    const [hasDeducted, setHasDeducted] = useState(false);

    // Calculate current bet: 10 coins per filled digit
    const currentBet = guesses.filter(g => g !== '').length * 10;
    const poolAmount = currentBet; // Total bet goes to pool

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                // Get user from cookie/session (simplified: use latest created or from auth context if we had one)
                // Since we don't have global auth context easily accessible here without refactor, 
                // let's grab the token from cookie and fetch user.
                const getCookie = (name) => {
                    const value = `; ${document.cookie}`;
                    const parts = value.split(`; ${name}=`);
                    if (parts.length === 2) return parts.pop().split(';').shift();
                };
                const token = getCookie('token');

                if (token) {
                    const { data, error } = await supabase
                        .from('users')
                        .select('coins')
                        .eq('token', token)
                        .single();

                    if (data) {
                        setUserBalance(data.coins);
                    }
                }
            } catch (error) {
                console.error("Error fetching balance:", error);
            }
        };
        fetchBalance();
    }, []);

    const NUM_SEGMENTS = 10;
    const DEGREES_PER_SEGMENT = 360 / NUM_SEGMENTS;

    const triggerWinEffect = (count) => {
        // increased ticks for longer duration, added scalar for mobile visibility
        const defaults = { startVelocity: 30, spread: 360, ticks: 200, zIndex: 0, gravity: 0.5, scalar: 1.2, drift: 0 };
        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        // Adjusted particle count for mobile performance
        const particleCount = 30 * count;

        // Simple bursts based on count
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
                });
                confetti({
                    ...defaults,
                    particleCount,
                    origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
                });
            }, i * 800); // Increased stagger interval for longer perceived duration
        }
    };

    const spinWheel = async () => {
        if (collectedNumbers.length >= 3) return;

        // Coin Logic
        if (collectedNumbers.length === 0) {
            // First spin: Deduct coins
            if (userBalance < currentBet) {
                alert("Insufficient coins!");
                return;
            }

            // Deduct locally
            const newBalance = userBalance - currentBet;
            setUserBalance(newBalance);
            setHasDeducted(true);

            // Update DB
            const getCookie = (name) => {
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop().split(';').shift();
            };
            const token = getCookie('token');
            if (token) {
                await supabase
                    .from('users')
                    .update({ coins: newBalance })
                    .eq('token', token);
            }
        }

        setIsSpinning(true);

        const newTargetNumber = Math.floor(Math.random() * 10);
        setTargetNumber(newTargetNumber);

        const extraSpins = 5 * 360;
        const jitter = Math.floor(Math.random() * 11) - 5; // -5 to +5
        const targetAngleBase = -1 * (newTargetNumber * DEGREES_PER_SEGMENT + 18) + jitter;
        const minNextRotation = rotation + extraSpins;
        const K = Math.ceil((minNextRotation - targetAngleBase) / 360);
        const finalRotation = targetAngleBase + (K * 360);

        setRotation(finalRotation);
    };

    const handSpinEnd = async () => {
        setIsSpinning(false);
        if (targetNumber !== null) {
            setCollectedNumbers(prev => {
                const newCollected = [...prev, targetNumber];
                const currentIndex = newCollected.length - 1;

                if (guesses[currentIndex] !== '' && parseInt(guesses[currentIndex]) === targetNumber) {
                    setCorrectGuesses(prevCorrect => {
                        const newCorrect = [...prevCorrect];
                        newCorrect[currentIndex] = true;

                        // Calculate total correct guesses so far (including this one)
                        const totalCorrect = newCorrect.filter(Boolean).length;

                        // Determine Reward
                        let reward = 0;
                        if (totalCorrect === 1) reward = 100; // 1st match (accumulative logic? No, specific count)
                        // Wait, logic request: "if any single digit matched... add 100". 
                        // "if two digit matches... add 500". "if all three... add 1000".
                        // This implies the reward is triggered PER SPIN based on TOTAL matches? 
                        // OR just for this specific match?
                        // "after EACH spin... if two digit matches..." implies cumulative state check.

                        // Let's implement cumulative check:
                        if (totalCorrect === 1) reward = 100;
                        else if (totalCorrect === 2) reward = 500;
                        else if (totalCorrect === 3) reward = 1000;

                        // Update Balance
                        setUserBalance(prevBal => {
                            const newBal = prevBal + reward;

                            // Update DB
                            const getCookie = (name) => {
                                const value = `; ${document.cookie}`;
                                const parts = value.split(`; ${name}=`);
                                if (parts.length === 2) return parts.pop().split(';').shift();
                            };
                            const token = getCookie('token');
                            if (token && reward > 0) {
                                // We need to increment, so we fetch latest or just increment?
                                // Safest is to use the local state + reward as source of truth for now, 
                                // preventing race conditions is hard without backend logic.
                                supabase.from('users').update({ coins: newBal }).eq('token', token).then();
                            }

                            return newBal;
                        });

                        // Trigger Effect
                        triggerWinEffect(totalCorrect);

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
        setHasDeducted(false);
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
                    userBalance={userBalance - (hasDeducted ? 0 : currentBet)} // Show projected balance
                    poolAmount={poolAmount}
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

export default GameEntry;
