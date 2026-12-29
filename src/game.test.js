import { PATTERNS } from './patterns';
import { PUZZLE_WORDS } from './words';
import { DICTIONARY } from './dictionary';
import { LEVELS, createPuzzle, exampleFor, isCorrectGuess } from './game';

const pattern = (name) => PATTERNS.find((p) => p.name === name);

test.each([
    ['first_last_swap', 'EPPLA'],
    ['reverse_alphabet_substitution', 'ZKKOV'],
    ['fibonacci_shift', 'BQROJ'],
    ['vowel_consonant_opposite_shift', 'DMMIH'],
    ['last_letter_shift', 'ETTPI'],
])('%s turns APPLE into %s', (name, expected) => {
    expect(pattern(name).apply('APPLE')).toBe(expected);
});

test('every rule has a description and a level, and no two rules do the same thing', () => {
    PATTERNS.forEach((p) => {
        expect(p.rule).toBeTruthy();
        expect(LEVELS).toHaveProperty(p.level);
    });
    const outputs = PATTERNS.map((p) => PUZZLE_WORDS.map(p.apply).join());
    expect(new Set(outputs).size).toBe(PATTERNS.length);
});

test('puzzle words are unique, five letters long and accepted as guesses', () => {
    expect(new Set(PUZZLE_WORDS).size).toBe(PUZZLE_WORDS.length);
    PUZZLE_WORDS.forEach((word) => {
        expect(word).toMatch(/^[A-Z]{5}$/);
        expect(DICTIONARY.has(word)).toBe(true);
    });
});

test.each(Object.keys(LEVELS))('%s puzzles are scrambled, on level and do not repeat a rule', (level) => {
    let previous = null;
    for (let i = 0; i < 500; i++) {
        const puzzle = createPuzzle(level, previous);
        expect(puzzle.pattern.level).toBe(level);
        expect(puzzle.sequence).not.toBe(puzzle.word);
        if (previous) expect(puzzle.pattern).not.toBe(previous.pattern);
        previous = puzzle;
    }
});

test('any real word that fits the rule is correct, but made-up words are not', () => {
    const anagram = pattern('character_order_reverse');
    const puzzle = { word: 'HEART', pattern: anagram, sequence: anagram.apply('HEART') };
    expect(isCorrectGuess('HEART', puzzle)).toBe(true);
    expect(isCorrectGuess('EARTH', puzzle)).toBe(true);
    expect(isCorrectGuess('TRHEA', puzzle)).toBe(false);
    expect(isCorrectGuess('HOUSE', puzzle)).toBe(false);
});

test('the example always shows the rule doing something, and never gives away the answer', () => {
    ['OCEAN', 'HOUSE'].forEach((word) => PATTERNS.forEach((p) => {
        const { before, after } = exampleFor({ word, pattern: p });
        expect(before).not.toBe(word);
        expect(after).not.toBe(before);
    }));
});

test('rules without diagram steps only move letters around', () => {
    const sorted = (word) => [...word].sort().join('');
    PATTERNS.filter((p) => !p.step).forEach((p) => {
        const { before, after } = exampleFor({ word: 'HOUSE', pattern: p });
        expect(sorted(after)).toBe(sorted(before));
    });
});

test('diagram labels match what the rule does', () => {
    const shifts = PATTERNS.filter((p) => p.step && /^[+−]\d+$/.test(p.step('O', 0, 'OCEAN')));
    expect(shifts).toHaveLength(14);
    shifts.forEach((p) => {
        const { before, after } = exampleFor({ word: 'HOUSE', pattern: p });
        [...before].forEach((char, i) => {
            const amount = Number(p.step(char, i, before).replace('−', '-'));
            expect((after.charCodeAt(i) - char.charCodeAt(0) - amount) % 26).toBeCloseTo(0);
        });
    });
});
