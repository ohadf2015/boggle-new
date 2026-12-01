import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('@/lib/education/useTeacherAccess', () => ({
  useTeacherAccess: () => ({ hasAccess: true, status: 'approved', isLoading: true }),
}));
vi.mock('@/hooks/useExperiment', () => ({ useExperiment: () => ({ variant: 'control', trackExposure: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }), usePathname: () => '/en/teacher' }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
const prefetch = vi.fn();
vi.mock('@/lib/education/teacherProStatusRead', () => ({ prefetchTeacherProStatus: () => prefetch() }));

import { TeacherGate } from '../TeacherGate';

describe('<TeacherGate> — status prefetch', () => {
  it('starts the Pro status read while access is still loading, not after the gate opens', () => {
    render(<TeacherGate><div>INSIDE</div></TeacherGate>);
    expect(prefetch).toHaveBeenCalledTimes(1);
  });
});
