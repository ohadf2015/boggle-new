import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { EDU_SKY_ROOT_SCRIPT } from '@/lib/education/eduSkyRoot';
import { EduSkyRoot } from '../EduSkyRoot';
import { EduSkyScope } from '../EduSkyScope';

const isSky = () => document.documentElement.hasAttribute('data-edu-sky');

describe('EduSkyRoot', () => {
  afterEach(() => document.documentElement.removeAttribute('data-edu-sky'));

  it('themes the document while mounted and clears it after', () => {
    const { unmount } = render(<EduSkyRoot />);
    expect(isSky()).toBe(true);
    unmount();
    expect(isSky()).toBe(false);
  });

  it('stays while another holder is mounted', () => {
    const page = render(<EduSkyRoot />);
    const card = render(<EduSkyRoot />);
    card.unmount();
    expect(isSky()).toBe(true);
    page.unmount();
    expect(isSky()).toBe(false);
  });

  it('follows a condition, as the multiplayer page uses it', () => {
    const { rerender } = render(<div>{null}</div>);
    expect(isSky()).toBe(false);
    rerender(<div><EduSkyRoot /></div>);
    expect(isSky()).toBe(true);
    rerender(<div>{null}</div>);
    expect(isSky()).toBe(false);
  });

  it('is themed at the end of a move between two classroom routes', () => {
    const { rerender } = render(<EduSkyScope key="a">a</EduSkyScope>);
    rerender(<EduSkyScope key="b">b</EduSkyScope>);
    expect(isSky()).toBe(true);
  });

  it('themes a server-rendered page before its content is parsed, and leaving clears that too', () => {
    const html = renderToString(<EduSkyScope><p>hi</p></EduSkyScope>);
    expect(html.indexOf(EDU_SKY_ROOT_SCRIPT)).toBeGreaterThan(-1);
    expect(html.indexOf(EDU_SKY_ROOT_SCRIPT)).toBeLessThan(html.indexOf('<p>'));
    new Function(EDU_SKY_ROOT_SCRIPT)();
    expect(isSky()).toBe(true);
    render(<EduSkyScope>x</EduSkyScope>).unmount();
    expect(isSky()).toBe(false);
  });
});
