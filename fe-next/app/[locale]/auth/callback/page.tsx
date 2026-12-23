import type { Metadata } from 'next';
import { EmailLinkGate } from './EmailLinkGate';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthCallbackPage() {
  return <EmailLinkGate />;
}
