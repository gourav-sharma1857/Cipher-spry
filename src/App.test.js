import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import * as game from './game';
import { PATTERNS } from './patterns';

const swap = PATTERNS.find((p) => p.name === 'first_last_swap');

beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(game, 'createPuzzle').mockReturnValue({ word: 'APPLE', pattern: swap, sequence: 'EPPLA' });
});

afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
});

const startEasy = () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Easy/ }));
};
const press = (key) => fireEvent.keyDown(document.activeElement, { key });
const type = (word) => [...word].forEach(press);
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const wheels = () => screen.getAllByRole('spinbutton').map((wheel) => wheel.value).join('');

test('a round shows the rule and an example without asking', () => {
    startEasy();
    expect(screen.getByRole('heading', { name: swap.rule })).toBeInTheDocument();
    expect(screen.getByText(/OCEAN would become NCEAO/)).toBeInTheDocument();
    expect(screen.queryByText(/hint/i)).not.toBeInTheDocument();
});

test('the wheels start on the scrambled letters and can be typed or rolled', () => {
    startEasy();
    expect(wheels()).toBe('EPPLA');
    expect(screen.getByRole('button', { name: 'Open the lock' })).toBeDisabled();
    type('a');
    expect(wheels()).toBe('APPLA');
    click('Roll letter 1 back');
    expect(wheels()).toBe('ZPPLA');
    press('ArrowDown'); // typing moved on to the second wheel
    expect(wheels()).toBe('ZQPLA');
    press('Backspace');
    expect(wheels()).toBe('ZPPLA');
});

test('phone keyboards, which only report the changed text, work too', () => {
    startEasy();
    const [first, second] = screen.getAllByRole('spinbutton');
    fireEvent.change(first, { target: { value: 'EA' } });
    fireEvent.change(second, { target: { value: 'PP' } });
    expect(wheels()).toBe('APPLA');
    expect(screen.getAllByRole('spinbutton')[2]).toHaveFocus();
});

test('a right answer opens the lock and earns a key', () => {
    startEasy();
    type('apple');
    press('Enter');
    expect(screen.getByRole('status')).toHaveTextContent("It's open!");
    expect(screen.getByTestId('score')).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Next locker' })).toHaveFocus();
});

test('a wrong answer shows the word, what was tried, and costs a key', () => {
    startEasy();
    type('apple');
    press('Enter');
    click('Next locker');
    type('ample');
    press('Enter');
    expect(screen.getByRole('status')).toHaveTextContent("AMPLE doesn't fit. The word was APPLE.");
    expect(screen.getByTestId('score')).toHaveTextContent('0');
});

test('the round ends when time runs out', () => {
    startEasy();
    for (let i = 0; i < 121; i++) act(() => { jest.advanceTimersByTime(1000); });
    expect(screen.getByRole('status')).toHaveTextContent("Time's up. The word was APPLE.");
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
});
