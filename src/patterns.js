// The cipher rules. Each one takes an uppercase five-letter word and returns the scrambled version.
// `rule` is what the player reads during the round.
// Letters are numbered A=0 to Z=25, the same as the alphabet shown in the game.

const A = 'A'.charCodeAt(0);
const indexOf = (char) => char.charCodeAt(0) - A;
const letterAt = (index) => String.fromCharCode(A + (((index % 26) + 26) % 26));
const isVowel = (char) => 'AEIOU'.includes(char);

// Helpers that build a rule
const mapLetters = (fn) => (word) => [...word].map((char, i) => fn(char, i)).join('');
const shift = (char, amount) => letterAt(indexOf(char) + amount);
const mirror = (char) => letterAt(25 - indexOf(char));
const shiftByPosition = (amounts) => mapLetters((char, i) => shift(char, amounts[i]));
const shiftByType = (vowel, consonant) =>
    mapLetters((char) => shift(char, isVowel(char) ? vowel : consonant));
const reorder = (order) => (word) => order.map((i) => word[i]).join('');

// Labels for the diagram of a rule: what happens to one letter, such as '+2' or 'mirror'.
// Rules without a `step` only move letters around, so the diagram draws where each one went.
const SAME = 'same';
const signed = (amount) => (amount < 0 ? `−${-amount}` : `+${amount}`);
const stepByPosition = (amounts) => (char, i) => signed(amounts[i]);
const stepByType = (vowel, consonant) => (char) => (isVowel(char) ? vowel : consonant);

export const PATTERNS = [
    // --- Easy: swaps, mirrors and small shifts ---
    { name: 'first_last_swap', level: 'easy', apply: reorder([4, 1, 2, 3, 0]),
      rule: 'The first and last letters swapped places.' },
    { name: 'palindrome_or_reverse', level: 'easy', apply: reorder([4, 3, 2, 1, 0]),
      rule: 'The word was written backwards.' },
    { name: 'letter_pair_swap', level: 'easy', apply: reorder([1, 0, 3, 2, 4]),
      rule: 'Letters 1 and 2 swapped places, and so did letters 3 and 4.' },
    { name: 'middle_three_reverse', level: 'easy', apply: reorder([0, 3, 2, 1, 4]),
      rule: 'The middle three letters were written backwards.' },
    { name: 'vowel_position_swap', level: 'easy',
      apply: (word) => {
          const letters = [...word];
          const vowels = letters.map((_, i) => i).filter((i) => isVowel(word[i]));
          if (vowels.length >= 2) {
              const first = vowels[0];
              const last = vowels[vowels.length - 1];
              [letters[first], letters[last]] = [letters[last], letters[first]];
          }
          return letters.join('');
      },
      rule: 'The first and last vowels swapped places.' },
    { name: 'all_vowel_reflection', level: 'easy',
      step: stepByType('mirror', SAME),
      apply: mapLetters((c) => (isVowel(c) ? mirror(c) : c)),
      rule: 'Vowels were mirrored in the alphabet, so A became Z and E became V. Consonants stayed the same.' },
    { name: 'reverse_alphabet_substitution', level: 'easy',
      step: () => 'mirror',
      apply: mapLetters(mirror),
      rule: 'Every letter was mirrored in the alphabet: A became Z, B became Y, and so on.' },
    { name: 'odd_even_position_shift', level: 'easy',
      step: stepByPosition([1, 3, 1, 3, 1]),
      apply: shiftByPosition([1, 3, 1, 3, 1]),
      rule: 'Letters 1, 3 and 5 moved forward 1. Letters 2 and 4 moved forward 3.' },
    { name: 'alternating_shift_2_minus_2', level: 'easy',
      step: stepByPosition([2, -2, 2, -2, 2]),
      apply: shiftByPosition([2, -2, 2, -2, 2]),
      rule: 'Letters 1, 3 and 5 moved forward 2. Letters 2 and 4 moved back 2.' },
    { name: 'position_plus_letter_shift', level: 'easy',
      step: stepByPosition([2, 3, 4, 5, 6]),
      apply: shiftByPosition([2, 3, 4, 5, 6]),
      rule: 'The letters moved forward 2, 3, 4, 5 and 6, in that order.' },

    // --- Medium: growing shifts, and vowels versus consonants ---
    { name: 'position_doubling_shift', level: 'medium',
      step: stepByPosition([2, 4, 6, 8, 10]),
      apply: shiftByPosition([2, 4, 6, 8, 10]),
      rule: 'The letters moved forward 2, 4, 6, 8 and 10, in that order.' },
    { name: 'cumulative_position_shift', level: 'medium',
      step: stepByPosition([1, 3, 6, 10, 15]),
      apply: shiftByPosition([1, 3, 6, 10, 15]),
      rule: 'The letters moved forward 1, 3, 6, 10 and 15, in that order.' },
    { name: 'prime_position_shift', level: 'medium',
      step: stepByPosition([2, 3, 5, 7, 11]),
      apply: shiftByPosition([2, 3, 5, 7, 11]),
      rule: 'The letters moved forward by the prime numbers 2, 3, 5, 7 and 11, in that order.' },
    { name: 'fibonacci_shift', level: 'medium',
      step: stepByPosition([1, 1, 2, 3, 5]),
      apply: shiftByPosition([1, 1, 2, 3, 5]),
      rule: 'The letters moved forward by the Fibonacci numbers 1, 1, 2, 3 and 5, in that order.' },
    { name: 'alternating_sign_shift', level: 'medium',
      step: stepByPosition([1, -2, 3, -4, 5]),
      apply: shiftByPosition([1, -2, 3, -4, 5]),
      rule: 'The letters moved forward 1, back 2, forward 3, back 4 and forward 5.' },
    { name: 'vowel_consonant_opposite_shift', level: 'medium',
      step: stepByType(signed(3), signed(-3)),
      apply: shiftByType(3, -3),
      rule: 'Vowels moved forward 3. Consonants moved back 3.' },
    { name: 'vowel_boost_shift', level: 'medium',
      step: stepByType(signed(5), signed(1)),
      apply: shiftByType(5, 1),
      rule: 'Vowels moved forward 5. Consonants moved forward 1.' },
    { name: 'vowel_forward_2_consonant_backward_1', level: 'medium',
      step: stepByType(signed(2), signed(-1)),
      apply: shiftByType(2, -1),
      rule: 'Vowels moved forward 2. Consonants moved back 1.' },
    { name: 'consonant_double_vowel_single_shift', level: 'medium',
      step: stepByType(signed(1), signed(2)),
      apply: shiftByType(1, 2),
      rule: 'Vowels moved forward 1. Consonants moved forward 2.' },
    { name: 'consonant_reverse_reflection', level: 'medium',
      step: stepByType(SAME, 'mirror'),
      apply: mapLetters((c) => (isVowel(c) ? c : mirror(c))),
      rule: 'Consonants were mirrored in the alphabet, so B became Y and C became X. Vowels stayed the same.' },

    // --- Hard: multiplying, and rules that depend on the word itself ---
    { name: 'alphabet_reflect_by_position', level: 'hard',
      step: (c, i) => (i % 2 === 0 ? 'mirror' : SAME),
      apply: mapLetters((c, i) => (i % 2 === 0 ? mirror(c) : c)),
      rule: 'Letters 1, 3 and 5 were mirrored in the alphabet, so A became Z. Letters 2 and 4 stayed the same.' },
    { name: 'even_position_reflection', level: 'hard',
      step: (c, i) => (i % 2 === 1 ? 'mirror' : SAME),
      apply: mapLetters((c, i) => (i % 2 === 1 ? mirror(c) : c)),
      rule: 'Letters 2 and 4 were mirrored in the alphabet, so A became Z. Letters 1, 3 and 5 stayed the same.' },
    { name: 'consonant_count_shift', level: 'hard', step: (c, i, word) => signed([...word].filter((x) => !isVowel(x)).length),
      apply: (word) => {
          const consonants = [...word].filter((c) => !isVowel(c)).length;
          return mapLetters((c) => shift(c, consonants))(word);
      },
      rule: 'Every letter moved forward by the number of consonants in the word.' },
    { name: 'last_letter_shift', level: 'hard', step: (c, i, word) => signed(indexOf(word[4])),
      apply: (word) => mapLetters((c) => shift(c, indexOf(word[4])))(word),
      rule: "Every letter moved forward by the last letter's number." },
    { name: 'double_index_mod_26', level: 'hard',
      step: () => '×2',
      apply: mapLetters((c) => letterAt(indexOf(c) * 2)),
      rule: "Each letter's number was doubled." },
    { name: 'ascending_shift_by_letter_index', level: 'hard',
      step: () => '×2 +1',
      apply: mapLetters((c) => letterAt(indexOf(c) * 2 + 1)),
      rule: "Each letter's number was doubled, then 1 was added." },
    { name: 'index_square_mod_26', level: 'hard',
      step: () => '× itself',
      apply: mapLetters((c) => letterAt(indexOf(c) ** 2)),
      rule: "Each letter's number was multiplied by itself." },
    { name: 'position_index_product', level: 'hard',
      step: (c, i) => `×${i + 1}`,
      apply: mapLetters((c, i) => letterAt(indexOf(c) * (i + 1))),
      rule: "Each letter's number was multiplied by its place in the word, from 1 to 5." },
    { name: 'consonant_index_triple_mod_26', level: 'hard', step: stepByType(SAME, '×3'),
      apply: mapLetters((c) => (isVowel(c) ? c : letterAt(indexOf(c) * 3))),
      rule: "Each consonant's number was tripled. Vowels stayed the same." },
    { name: 'character_order_reverse', level: 'hard', apply: (word) => [...word].sort().reverse().join(''),
      rule: 'The letters were sorted from Z to A.' },
];
