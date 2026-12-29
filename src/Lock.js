import React, { useRef, useEffect } from 'react';

const letterAt = (position) => String.fromCharCode(65 + (((position % 26) + 26) % 26));

export const toPositions = (word) => [...word].map((char) => char.charCodeAt(0) - 65);
export const toWord = (positions) => positions.map(letterAt).join('');

// Rolls a wheel to a letter the short way round. Positions can run past 0 and 25
// so that rolling from A to Z is one step, not twenty-five.
export const rollTo = (position, char) => {
    let steps = (((char.charCodeAt(0) - 65 - position) % 26) + 26) % 26;
    if (steps > 13) steps -= 26;
    return position + steps;
};

const SPARKS = Array.from({ length: 14 }, (_, i) => i);

// `result` is null while the round is being played, then 'correct', 'incorrect', 'timeout' or 'revealed'
function Lock({ stamped, positions, onChange, onEnter, result = null, round }) {
    const inputs = useRef([]);
    const locked = result !== null;

    // Start each round on the first wheel, except on touch screens, where it would open the keyboard
    useEffect(() => {
        if (!locked && !window.matchMedia?.('(pointer: coarse)').matches) inputs.current[0]?.focus();
    }, [round, locked]);

    const setWheel = (index, position) =>
        onChange(positions.map((current, i) => (i === index ? position : current)));

    const typeLetter = (index, char) => {
        setWheel(index, rollTo(positions[index], char));
        inputs.current[index + 1]?.focus();
    };

    const handleKeyDown = (e, index) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (/^[a-z]$/i.test(e.key)) typeLetter(index, e.key.toUpperCase());
        else if (e.key === 'ArrowUp') setWheel(index, positions[index] - 1);
        else if (e.key === 'ArrowDown') setWheel(index, positions[index] + 1);
        else if (e.key === 'ArrowLeft') inputs.current[index - 1]?.focus();
        else if (e.key === 'ArrowRight') inputs.current[index + 1]?.focus();
        else if (e.key === 'Backspace') {
            setWheel(index, rollTo(positions[index], stamped[index]));
            inputs.current[index - 1]?.focus();
        } else if (e.key === 'Enter') onEnter();
        else return;
        e.preventDefault();
    };

    // Phone keyboards don't report which key was pressed, so read the letter that was added instead
    const handleInput = (e, index) => {
        const added = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').replace(letterAt(positions[index]), '');
        if (added) typeLetter(index, added[0]);
    };

    return (
        <div className={`lock ${result ? `is-${result}` : ''}`}>
            <div className="hasp" aria-hidden="true" />
            <svg className="shackle" viewBox="0 0 200 170" aria-hidden="true">
                <path className="shackle-edge" d="M20 170V94a80 80 0 0 1 160 0v76" />
                <path className="shackle-steel" d="M20 170V94a80 80 0 0 1 160 0v76" />
                <path className="shackle-shine" d="M15 170V94a85 85 0 0 1 85-85" />
            </svg>
            {result === 'correct' && (
                <div className="sparks" aria-hidden="true">
                    {SPARKS.map((i) => <i key={i} style={{ '--turn': `${(i / SPARKS.length) * 360}deg` }} />)}
                </div>
            )}
            <div className="lock-body">
                <div className="stamped" data-testid="sequence" aria-label={`Scrambled word: ${[...stamped].join(' ')}`} role="img">
                    {[...stamped].map((char, i) => <span key={i}>{char}</span>)}
                </div>
                <div className="wheels" data-testid="wheels">
                    {positions.map((position, i) => (
                        <div key={i} className="wheel">
                            <div className="letters" aria-hidden="true">
                                {[-2, -1, 0, 1, 2].map((offset) => (
                                    <span
                                        key={position + offset}
                                        className={offset === 0 ? 'current' : ''}
                                        style={{ '--offset': offset }}
                                    >
                                        {letterAt(position + offset)}
                                    </span>
                                ))}
                            </div>
                            {!locked && (
                                <>
                                    <button type="button" className="roll roll-up" tabIndex={-1}
                                        aria-label={`Roll letter ${i + 1} back`} onClick={() => setWheel(i, position - 1)} />
                                    <input
                                        ref={(element) => { inputs.current[i] = element; }}
                                        role="spinbutton"
                                        aria-label={`Letter ${i + 1}`}
                                        aria-valuenow={(((position % 26) + 26) % 26)}
                                        aria-valuemin={0}
                                        aria-valuemax={25}
                                        aria-valuetext={letterAt(position)}
                                        value={letterAt(position)}
                                        onChange={(e) => handleInput(e, i)}
                                        onKeyDown={(e) => handleKeyDown(e, i)}
                                        maxLength={2}
                                        autoComplete="off"
                                        autoCapitalize="characters"
                                        spellCheck="false"
                                    />
                                    <button type="button" className="roll roll-down" tabIndex={-1}
                                        aria-label={`Roll letter ${i + 1} forward`} onClick={() => setWheel(i, position + 1)} />
                                </>
                            )}
                        </div>
                    ))}
                </div>
                <div className="keyhole" aria-hidden="true" />
            </div>
        </div>
    );
}

export default Lock;
