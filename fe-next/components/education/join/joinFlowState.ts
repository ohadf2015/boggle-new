import type { JoinTarget } from './joinTarget';

export type JoinStep = 'code' | 'name';

/** A class join with no game open: the student stays on this screen and waits for the teacher's game. */
export interface JoinedClassroom {
  classroomId: string;
  alreadyMember: boolean;
  /** The game behind the code they used had just ended; they wait for the next one. */
  endedSession?: boolean;
}

export interface OwnClassRefusal {
  classroomId: string;
  liveGameCode: string | null;
}

export interface JoinFlowState {
  step: JoinStep;
  code: string;
  name: string;
  /** Resolved class/teacher behind the code, or null while unknown. */
  target: JoinTarget | null;
  isChecking: boolean;
  isSubmitting: boolean;
  /** Guest sign-in is busy and is tried again on its own. */
  isWaiting: boolean;
  /** Held tap waiting on an unresolved session. */
  isHolding: boolean;
  /** Guests type a nickname; so does anyone who already typed one. */
  showNameField: boolean;
  /** True once we are SURE the code is wrong. `unverified` never sets this. */
  codeRejected: boolean;
  codeErrorKey: string | null;
  /** Bumps on every refused tap, so the same refusal shown twice still replays its alert. */
  refusalTick: number;
  formErrorKey: string | null;
  nameError: boolean;
  suggestedName: string | null;
  /** After a class join with no game open: the waiting panel that moves them in when the game starts. */
  joined: JoinedClassroom | null;
  /** The game behind this code is over: retrying it can only fail. */
  ended: boolean;
  /** A signed-in teacher submitted their own class: show them how to host instead of a refusal. */
  ownClass: OwnClassRefusal | null;
  canSubmit: boolean;
  setCode: (next: string) => void;
  setName: (next: string) => void;
  /** Pass the freshest code when the caller has it (the sixth keystroke). */
  advance: (codeArg?: string) => void;
  refuseTooLong: () => void;
  backToCode: () => void;
  typeNewCode: () => void;
  submit: (overrideName?: string) => void;
}
