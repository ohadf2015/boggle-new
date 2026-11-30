import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..', '..');
const workflow = readFileSync(join(root, '.github', 'workflows', 'persona-qa.yml'), 'utf8');
const personas = readFileSync(join(root, 'fe-next', 'e2e', 'persona-qa', 'personas.md'), 'utf8');

describe('weekly persona exploratory QA', () => {
  it('runs weekly and on demand', () => {
    expect(workflow).toMatch(/schedule:\s*\n\s*- cron:/);
    expect(workflow).toContain('workflow_dispatch:');
  });

  it('only matrixes personas that exist in the persona file', () => {
    const list = workflow.match(/persona: \[([^\]]+)\]/);
    expect(list).not.toBeNull();
    for (const p of list![1].split(',').map((s) => s.trim())) {
      expect(personas).toContain(`\`${p}\``);
    }
  });

  it('is read-only on prod and fails loudly without a key or report', () => {
    expect(personas).toMatch(/Never sign up/);
    expect(workflow).toContain('::error::ANTHROPIC_API_KEY secret is missing');
    expect(workflow).toContain('::error::no report written');
  });
});
