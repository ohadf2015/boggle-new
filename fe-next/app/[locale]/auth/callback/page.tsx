import type { Metadata } from 'next';
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

import AuthCallbackPageClient from './PageClient';
import { EmailLinkGate } from './EmailLinkGate';

export default function AuthCallbackPage() {
  return (
    <EmailLinkGate>
      <AuthCallbackPageClient />
    </EmailLinkGate>
  );
}
