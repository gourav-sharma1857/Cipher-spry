# Cipher-spry

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logo-wordmark-white.svg">
  <img src="public/logo-wordmark.svg" alt="Cipher Spry" width="420">
</picture>

Cipher-spry is a pattern recognition and word puzzle game built with React.  
Players are presented with a "transformed" word and must undo the rule that scrambled it. The rule is shown every round, and you enter the answer by rolling the letter wheels of a combination lock.

## Features

- 30 cipher rules across three difficulty levels: harder levels use harder rules and a shorter timer
- Timer and scoring system
- The rule, a worked example and a diagram are shown in every round
- Letter wheels you can type on, roll with the arrow keys, or tap
- Numbered alphabet for the arithmetic rules
- Responsive design for desktop and mobile

## How to Play

1. Choose a level.
2. Read the rule. It tells you how the word was scrambled.
3. Undo it: set each wheel to the original letter, by typing or rolling.
4. Open the lock before the time runs out. A right answer earns a key. A wrong one, or showing the word, costs one.

## Running Locally

1. Clone the repository:
   ```
   git clone https://github.com/gourav-sharma1857/Cipher-spry.git
   ```
2. Install dependencies:
   ```
   npm install
   ```
3. Start the development server:
   ```
   npm start
   ```
   The app will open at [http://localhost:3000](http://localhost:3000).

## Deployment

This project is deployed using GitHub Pages:  
[https://gourav-sharma1857.github.io/Cipher-spry/](https://gourav-sharma1857.github.io/Cipher-spry/)

## How It Works

The whole game runs in the browser, so rounds start instantly.

- `src/patterns.js` – the cipher rules, their levels and descriptions
- `src/words.js` – the words puzzles are picked from
- `src/dictionary.js` – every word accepted as a guess
- `src/Lock.js` – the combination lock
- `src/RuleDiagram.js` – the drawing of what each rule does
- `src/game.js` – picking puzzles and checking answers

Run the tests with `npm test`.

## Backend

[cipher-spry-backend](https://github.com/gourav-sharma1857/cipher-spry-backend) is a Flask API that serves the same 30 rules. The game no longer needs it to run.
