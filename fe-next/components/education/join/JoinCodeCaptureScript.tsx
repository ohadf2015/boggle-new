import { JOIN_CODE_CAPTURE_SCRIPT } from '@/lib/education/joinCodeCapture';

/** Server-only: notes a class code typed before the join form hydrates. See lib/education/joinCodeCapture. */
export function JoinCodeCaptureScript() {
  return <script dangerouslySetInnerHTML={{ __html: JOIN_CODE_CAPTURE_SCRIPT }} />;
}
