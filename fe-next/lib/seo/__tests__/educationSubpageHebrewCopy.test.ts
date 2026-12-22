import { describe, it, expect } from 'vitest';
import { getEducationSubpageContent } from '../educationSubpageJsonLd';

describe('Hebrew classroom-game copy', () => {
  it('names the last step with a real imperative', () => {
    const names = getEducationSubpageContent('classroomGame', 'he').steps.map((s) => s.name);
    expect(names).toContain('שחקו וסקרו');
    expect(names.join(' ')).not.toContain('משחקו');
  });
});
