import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { FichasYAtrilSection } from '../FichasYAtrilSection';
import { PHONE_DIMS, TABLET_DIMS } from '@/lib/word-craft/boardDimensions';
import { distribution, values } from '@/lib/word-craft/tileBags/es';

describe('FichasYAtrilSection', () => {
  it('links to both playable WordCraft entries', () => {
    render(<FichasYAtrilSection locale="es" />);
    expect(screen.getByRole('link', { name: /contra el bot/i })).toHaveAttribute('href', '/es/word-craft');
    expect(screen.getByRole('link', { name: /dos jugadores/i })).toHaveAttribute('href', '/es/word-craft?vs=human');
  });

  it('states the tile values and board sizes the game really uses', () => {
    const { container } = render(<FichasYAtrilSection locale="es" />);
    const text = container.textContent ?? '';
    expect(text).toContain(`La Ñ vale ${values['Ñ']} puntos y la Z, ${values.Z}`);
    expect(distribution._).toBe(2);
    expect(text).toContain(`${PHONE_DIMS.size}×${PHONE_DIMS.size}`);
    expect(text).toContain(`${TABLET_DIMS.size}×${TABLET_DIMS.size}`);
  });
});
