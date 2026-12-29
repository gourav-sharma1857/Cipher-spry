import React from 'react';

const columnX = (i) => 30 + i * 60;
const TOP = 26;
const BOTTOM = 134;

// Draws what the rule did to the example word: before on top, after underneath.
function RuleDiagram({ before, after, step }) {
    const letters = [...before];
    // Without steps the rule only moves letters, so follow each one to where it landed
    const moves = letters.map((char, i) => {
        const to = step ? i : after.indexOf(char);
        const label = step ? step(char, i, before) : null;
        return { from: i, to, label, idle: label === 'same' || (!step && to === i) };
    });
    // Draw the letters that changed last, so their lines sit on top
    const ordered = [...moves].sort((a, b) => b.idle - a.idle);

    return (
        <svg className="diagram" viewBox="0 0 300 160" aria-hidden="true">
            <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                    <path d="M0 0L10 5L0 10z" />
                </marker>
            </defs>
            {ordered.map(({ from, to, label, idle }) => (
                <g key={from} className={idle ? 'idle' : 'moved'}>
                    <path
                        className="move"
                        d={`M${columnX(from)} ${TOP + 22}C${columnX(from)} 84 ${columnX(to)} 76 ${columnX(to)} ${BOTTOM - 23}`}
                        markerEnd={idle ? undefined : 'url(#arrow)'}
                    />
                    {label && !idle && (
                        <>
                            <rect x={columnX(from) - 27} y={67} width={54} height={22} rx={11} />
                            <text className="label" x={columnX(from)} y={83}>{label}</text>
                        </>
                    )}
                </g>
            ))}
            {letters.map((char, i) => (
                <g key={i}>
                    <circle cx={columnX(i)} cy={TOP} r={20} />
                    <text x={columnX(i)} y={TOP + 9}>{char}</text>
                    <circle className="after" cx={columnX(i)} cy={BOTTOM} r={20} />
                    <text className="after" x={columnX(i)} y={BOTTOM + 9}>{after[i]}</text>
                </g>
            ))}
        </svg>
    );
}

export default RuleDiagram;
