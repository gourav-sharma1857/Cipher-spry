import { PATTERNS } from './patterns';
import { PUZZLE_WORDS } from './words';
import { DICTIONARY } from './dictionary';

export const LEVELS = {
    easy: { label: 'Easy', about: 'Swaps, mirrors and small shifts', seconds: 120 },
    medium: { label: 'Medium', about: 'Shifts that vary by letter', seconds: 90 },
    hard: { label: 'Hard', about: 'Letter arithmetic', seconds: 60 },
};

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

// Picks a word and a rule for the level. Avoids repeating the last rule or word,
// and never returns a puzzle whose "scrambled" word is just the answer.
export function createPuzzle(level, previous = null) {
    const patterns = PATTERNS.filter((p) => p.level === level && p !== previous?.pattern);
    while (true) {
        const word = pickRandom(PUZZLE_WORDS);
        const pattern = pickRandom(patterns);
        const sequence = pattern.apply(word);
        if (sequence !== word && word !== previous?.word) return { word, pattern, sequence };
    }
}

// Under some rules two real words scramble to the same letters, so either one is a right answer.
export function isCorrectGuess(guess, puzzle) {
    return guess === puzzle.word ||
        (DICTIONARY.has(guess) && puzzle.pattern.apply(guess) === puzzle.sequence);
}

// A worked example of the rule, using a word that isn't the answer.
export function exampleFor({ word, pattern }) {
    const example = word === 'OCEAN' ? 'PIANO' : 'OCEAN';
    return { before: example, after: pattern.apply(example) };
}
