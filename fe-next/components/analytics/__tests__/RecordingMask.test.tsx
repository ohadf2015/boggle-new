// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RecordingMask from '../RecordingMask';

const path = vi.hoisted(() => ({ current: '/' }));
vi.mock('next/navigation', () => ({ usePathname: () => path.current }));

describe('RecordingMask', () => {
  it('masks classroom screens and lifts the mask on public ones', () => {
    const masked = () => document.documentElement.classList.contains('rr-mask');
    const view = render(<RecordingMask />);
    for (const p of ['/en/teacher/reports', '/he/student', '/join/AB12', '/es/multiplayer', '/en/education/live/host', '/ja/admin/education']) {
      path.current = p;
      view.rerender(<RecordingMask />);
      expect(masked(), p).toBe(true);
    }
    for (const p of ['/en', '/he/legal/privacy', '/en/education/esl-word-games', '/en/teachers-guide']) {
      path.current = p;
      view.rerender(<RecordingMask />);
      expect(masked(), p).toBe(false);
    }
  });

  it('masks the class name and join code on the home cards, and hides secret addresses', () => {
    const read = (f: string) => readFileSync(`${process.cwd()}/components/${f}`, 'utf8');
    expect(read('education/TeacherClassEntryCard.tsx').match(/rr-mask/g)).toHaveLength(2);
    expect(read('home-preview/ClassroomStrip.tsx')).toContain('rr-mask');
    expect(read('analytics/GrowthRadarTags.tsx')).toContain('data-private-paths={PRIVATE_PATHS}');
  });
});
