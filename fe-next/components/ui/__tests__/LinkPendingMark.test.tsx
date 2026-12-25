import { fireEvent, render, screen } from '@testing-library/react';
import { LandingButton, LandingPage, LinkPills, TileGrid } from '@/components/landing/kit';

let pending = false;
vi.mock('next/link', () => ({
  default: ({ children, href, className }: { children: React.ReactNode; href: string; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
  useLinkStatus: () => ({ pending }),
}));

const page = (
  <LandingPage locale="ru" play={{ href: '/ru/multiplayer', label: 'Top' }}>
    <LandingButton href="/ru/multiplayer">Hero</LandingButton>
    <TileGrid items={[{ title: 'Tile', href: '/ru/multiplayer' }]} />
    <LinkPills items={[{ href: '/ru/multiplayer', label: 'Pill' }]} />
  </LandingPage>
);

describe('landing play links while the next page loads', () => {
  it.each(['Top', 'Hero', 'Tile', 'Pill'])('%s shows the loader, keeps its name and ignores repeat clicks', (name) => {
    pending = true;
    render(page);
    const link = screen.getByRole('link', { name });
    expect(link.querySelector('[data-link-pending]')).toHaveClass('absolute', 'inset-0');
    expect(link).toHaveClass('relative', 'has-data-link-pending:pointer-events-none');
  });

  it('a repeated Enter neither navigates again nor reaches click tracking', () => {
    pending = true;
    const onClick = vi.fn();
    render(<div onClick={onClick}>{page}</div>);
    const link = screen.getByRole('link', { name: 'Hero' });
    // false = default prevented
    expect(fireEvent.keyDown(link, { key: 'Enter' })).toBe(false);
    expect(fireEvent.keyDown(link, { key: 'Tab' })).toBe(true);
    expect(fireEvent.click(link)).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows nothing extra at rest', () => {
    pending = false;
    render(page);
    expect(document.querySelector('[data-link-pending]')).toBeNull();
  });
});
