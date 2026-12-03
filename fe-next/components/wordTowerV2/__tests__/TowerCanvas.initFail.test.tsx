// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TowerCanvas from '../TowerCanvas';

vi.mock('pixi.js', () => ({
  Application: class {
    init = () => Promise.reject(new Error('WebGL unavailable'));
  },
  Container: class {},
  Graphics: class {},
  Text: class {},
  TextStyle: class {},
  Texture: class {},
  Sprite: class {},
  Rectangle: class {},
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k }) }));

describe('TowerCanvas', () => {
  it('offers a reload instead of a blank stage when the renderer cannot start', async () => {
    const props = { labels: new Map(), world: {}, fxQueue: [] } as unknown as React.ComponentProps<typeof TowerCanvas>;
    render(<TowerCanvas {...props} />);
    expect(await screen.findByRole('button', { name: 'common.retry' })).toBeTruthy();
  });
});
