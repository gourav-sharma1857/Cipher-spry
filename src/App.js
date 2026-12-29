import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import Lock, { toPositions, toWord } from './Lock';
import RuleDiagram from './RuleDiagram';
import { LEVELS, createPuzzle, exampleFor, isCorrectGuess } from './game';

const LOGO = `${process.env.PUBLIC_URL}/logo.svg`;
const HOOKS = 10; // keys shown on the rack; the number beside it keeps counting
const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

const Key = () => (
    <svg className="key" viewBox="0 0 24 56" aria-hidden="true">
        <path d="M12 1a11 11 0 0 0-3 21.6V54h6v-5h6v-6h-6v-4h4v-6h-4V22.6A11 11 0 0 0 12 1zm0 5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z" />
    </svg>
);

const Padlock = () => (
    <svg className="padlock" viewBox="0 0 60 76" aria-hidden="true">
        <path className="padlock-shackle" d="M14 38V22a16 16 0 0 1 32 0v16" />
        <rect className="padlock-body" x="3" y="34" width="54" height="40" rx="8" />
        <rect className="padlock-wheels" x="9" y="45" width="42" height="17" rx="2" />
        <path className="padlock-lines" d="M19.5 45v17M30 45v17M40.5 45v17" />
    </svg>
);

function Dial({ remaining, total }) {
    return (
        <div className={`dial ${remaining <= 10 ? 'hurry' : ''}`}>
            <svg viewBox="0 0 80 80" aria-hidden="true">
                <circle className="dial-face" cx="40" cy="40" r="37" />
                <circle className="dial-ticks" cx="40" cy="40" r="32" pathLength="60" />
                <circle className="dial-left" cx="40" cy="40" r="32" pathLength="1"
                    strokeDasharray={`${remaining / total} 1`} />
            </svg>
            <dt>Time</dt>
            <dd data-testid="time">{remaining}</dd>
        </div>
    );
}

function App() {
    const [level, setLevel] = useState(null); // null on the start screen, otherwise a key of LEVELS
    const [puzzle, setPuzzle] = useState(null); // { word, pattern, sequence }
    // 'playing' until the round ends, then 'correct', 'incorrect', 'timeout' or 'revealed'
    const [status, setStatus] = useState('playing');
    const [positions, setPositions] = useState([]); // where each wheel is, A=0 to Z=25
    const [tried, setTried] = useState(null); // the wrong word the player submitted, if any
    const [score, setScore] = useState(0); // shown to the player as keys
    const [locker, setLocker] = useState(1); // counts the words seen since the level was picked
    const [timeRemaining, setTimeRemaining] = useState(0);

    const nextButtonRef = useRef(null);
    const isPlaying = level !== null && status === 'playing';
    const answer = toWord(positions);

    // --- Starting rounds ---
    const startRound = (nextLevel) => {
        const nextPuzzle = createPuzzle(nextLevel, puzzle);
        setPuzzle(nextPuzzle);
        setPositions(toPositions(nextPuzzle.sequence)); // the wheels start on the scrambled letters
        setStatus('playing');
        setTried(null);
        setTimeRemaining(LEVELS[nextLevel].seconds);
    };

    const handleLevelSelect = (nextLevel) => {
        setLevel(nextLevel);
        setScore(0);
        setLocker(1);
        startRound(nextLevel);
    };

    const handleNextWord = () => {
        setLocker((prev) => prev + 1);
        startRound(level);
    };

    // --- Ending rounds ---
    const losePoint = () => setScore((prev) => Math.max(0, prev - 1));

    const endWithAnswer = (nextStatus) => {
        setStatus(nextStatus);
        setPositions(toPositions(puzzle.word));
    };

    const handleSubmit = () => {
        if (!isPlaying || answer === puzzle.sequence) return;
        if (isCorrectGuess(answer, puzzle)) {
            setStatus('correct');
            setScore((prev) => prev + 1);
        } else {
            setTried(answer);
            endWithAnswer('incorrect');
            losePoint();
        }
    };

    const handleReveal = () => {
        endWithAnswer('revealed');
        losePoint();
    };

    // --- Timer ---
    useEffect(() => {
        if (!isPlaying) return undefined;
        if (timeRemaining <= 0) {
            setStatus('timeout');
            setPositions(toPositions(puzzle.word));
            return undefined;
        }
        const timer = setTimeout(() => setTimeRemaining((prev) => prev - 1), 1000);
        return () => clearTimeout(timer);
    }, [isPlaying, timeRemaining, puzzle]);

    // The level buttons can be far down a phone screen, so bring the rule and timer into view
    useEffect(() => {
        document.documentElement.scrollTop = 0;
    }, [level]);

    // When a round ends, Enter goes to the next word
    useEffect(() => {
        if (level !== null && !isPlaying) nextButtonRef.current?.focus();
    }, [level, isPlaying]);

    // --- Start screen ---
    if (level === null) {
        return (
            <main className="hallway">
                <div className="sign">
                    <img src={LOGO} alt="" />
                    <h1>Cipher Spry</h1>
                </div>
                <p className="intro">
                    Each locker hides a five-letter word, scrambled by a rule.
                    You get the rule. Undo it before the time runs out.
                </p>
                <div className="lockers">
                    {Object.entries(LEVELS).map(([key, { label, about, seconds }]) => (
                        <button key={key} className={`locker ${key}`} onClick={() => handleLevelSelect(key)}>
                            <span className="vents" aria-hidden="true" />
                            <strong className="plate">{label}</strong>
                            <span className="about">{about}</span>
                            <Padlock />
                            <span className="seconds">{seconds} seconds</span>
                        </button>
                    ))}
                </div>
            </main>
        );
    }

    // --- Game screen ---
    const example = exampleFor(puzzle);
    const message = {
        playing: '',
        correct: answer === puzzle.word ? "It's open! You got a key." : `It's open! ${puzzle.word} fits too. You got a key.`,
        incorrect: `${tried} doesn't fit. The word was ${puzzle.word}.`,
        timeout: `Time's up. The word was ${puzzle.word}.`,
        revealed: `The word was ${puzzle.word}.`,
    }[status];

    return (
        <main className="game">
            <header>
                <img className="logo" src={LOGO} alt="" />
                <div className="title">
                    <h1>Cipher Spry</h1>
                    <button className="link" onClick={() => setLevel(null)}>Change level</button>
                </div>
                <dl>
                    <div className="keys">
                        <div className="rack" aria-hidden="true">
                            {Array.from({ length: HOOKS }, (_, i) => (
                                <span key={i} className="hook">{i < score && <Key />}</span>
                            ))}
                        </div>
                        <dt>Keys</dt>
                        <dd data-testid="score">{score}</dd>
                    </div>
                    <Dial remaining={timeRemaining} total={LEVELS[level].seconds} />
                </dl>
            </header>

            <div className={`door ${level}`} key={locker}>
                <div className="door-top">
                    <span className="vents" aria-hidden="true" />
                    <p className="plate">{LEVELS[level].label} locker {locker}</p>
                </div>

                <section className="note">
                    <h2>{puzzle.pattern.rule}</h2>
                    <RuleDiagram {...example} step={puzzle.pattern.step} />
                    <p className="example">So {example.before} would become {example.after}. Undo the rule to find this word.</p>
                </section>

                <div className="bench">
                    <Lock
                        round={puzzle}
                        stamped={puzzle.sequence}
                        positions={positions}
                        onChange={setPositions}
                        onEnter={handleSubmit}
                        result={isPlaying ? null : status}
                    />

                    <p className="message" role="status">{message}</p>

                    <div className="actions">
                        {isPlaying ? (
                            <>
                                <button className="primary" onClick={handleSubmit} disabled={answer === puzzle.sequence}>
                                    Open the lock
                                </button>
                                <button className="link" onClick={handleNextWord}>Skip this word</button>
                                <button className="link" onClick={handleReveal}>Show the word (−1 key)</button>
                            </>
                        ) : (
                            <button className="primary" ref={nextButtonRef} onClick={handleNextWord}>
                                Next locker
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="ruler">
                <ol aria-label="Letter numbers, from A is 0 to Z is 25">
                    {ALPHABET.map((char, index) => (
                        <li key={char}><b>{char}</b>{index}</li>
                    ))}
                </ol>
                <p>Past Z, the alphabet starts again at A.</p>
            </div>
        </main>
    );
}

export default App;
