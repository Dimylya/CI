import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import App from './App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('App (gradient generator)', () => {
  it('renders the heading and the generate button', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Генератор градиентов' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Новый градиент' })).toBeTruthy();
  });

  it('shows the initial gradient colors and CSS', () => {
    render(<App />);

    expect(screen.getByTestId('color-1').textContent).toBe('#ff6b6b');
    expect(screen.getByTestId('color-2').textContent).toBe('#4ecdc4');
    expect(screen.getByTestId('gradient-css').textContent).toBe(
      'linear-gradient(135deg, #ff6b6b, #4ecdc4)',
    );
  });

  it('applies the gradient to the preview block', () => {
    render(<App />);

    const preview = screen.getByTestId('preview');
    // jsdom normalizes hex colors to rgb() in style properties, so we verify structure
    expect(preview.style.background).toContain('linear-gradient');
    expect(preview.style.background).toContain('135deg');
    expect(preview.style.background).toContain('rgb(255, 107, 107)');
    expect(preview.style.background).toContain('rgb(78, 205, 196)');
  });

  it('generates a new gradient when the button is clicked', () => {
    // regenerate() calls randomColor() for color1, randomColor() for color2, then random() for angle
    const random = vi.spyOn(Math, 'random');
    random
      .mockReturnValueOnce(0) // color1 -> #000000
      .mockReturnValueOnce(0.5) // color2 -> #7fffff
      .mockReturnValueOnce(0.25); // angle -> 90

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Новый градиент' }));

    expect(screen.getByTestId('color-1').textContent).toBe('#000000');
    expect(screen.getByTestId('color-2').textContent).toBe('#7fffff');
    expect(screen.getByTestId('gradient-css').textContent).toBe(
      'linear-gradient(90deg, #000000, #7fffff)',
    );
    // preview reflects the same gradient (jsdom normalizes hex to rgb())
    const previewBg = screen.getByTestId('preview').style.background;
    expect(previewBg).toContain('90deg');
    expect(previewBg).toContain('rgb(0, 0, 0)');
    expect(previewBg).toContain('rgb(127, 255, 255)');
  });

  it('generates different values on another click (uses fresh random values)', () => {
    const random = vi.spyOn(Math, 'random');
    // first click: color1, color2, angle
    random
      .mockReturnValueOnce(0.1) // 0x199999
      .mockReturnValueOnce(0.2) // 0x333333
      .mockReturnValueOnce(0.5) // 180deg
      // second click: color1, color2, angle
      .mockReturnValueOnce(0.9) // 0xe66665
      .mockReturnValueOnce(0.3) // 0x4ccccc
      .mockReturnValueOnce(0); // 0deg

    render(<App />);
    const button = screen.getByRole('button', { name: 'Новый градиент' });

    fireEvent.click(button);
    const first = {
      c1: screen.getByTestId('color-1').textContent,
      c2: screen.getByTestId('color-2').textContent,
      css: screen.getByTestId('gradient-css').textContent,
    };
    expect(first).toEqual({
      c1: '#199999',
      c2: '#333333',
      css: 'linear-gradient(180deg, #199999, #333333)',
    });

    fireEvent.click(button);
    const second = {
      c1: screen.getByTestId('color-1').textContent,
      c2: screen.getByTestId('color-2').textContent,
      css: screen.getByTestId('gradient-css').textContent,
    };
    expect(second).toEqual({
      c1: '#e66665',
      c2: '#4ccccc',
      css: 'linear-gradient(0deg, #e66665, #4ccccc)',
    });
    expect(second.css).not.toBe(first.css);
  });
});
