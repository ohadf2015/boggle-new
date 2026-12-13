import { describe, it, expect } from 'vitest';
import { describeContext, parsePromptContext } from '../promptContext';

describe('parsePromptContext', () => {
  it('keeps a well-formed context', () => {
    expect(parsePromptContext({ prompt: 'clarity', surface: 'daily', answer: 'unclear', gameMode: 'connections', role: 'player' })).toEqual({
      prompt: 'clarity', surface: 'daily', answer: 'unclear', gameMode: 'connections', role: 'player',
    });
  });

  it('rejects unknown prompts, answers and odd surfaces', () => {
    expect(parsePromptContext({ prompt: 'x', surface: 'daily', answer: 'bad' })).toBeNull();
    expect(parsePromptContext({ prompt: 'clarity', surface: 'daily', answer: 'meh' })).toBeNull();
    expect(parsePromptContext({ prompt: 'clarity', surface: 'Daily<script>', answer: 'clear' })).toBeNull();
    expect(parsePromptContext('clarity')).toBeNull();
  });

  it('drops a bad game mode and defaults the role to player', () => {
    expect(parsePromptContext({ prompt: 'rating_followup', surface: 'mp_round', answer: 'ok', gameMode: 'Blast Mode!', role: 'admin' })).toEqual({
      prompt: 'rating_followup', surface: 'mp_round', answer: 'ok', gameMode: null, role: 'player',
    });
  });

  it('describes the question for the owner', () => {
    expect(describeContext({ prompt: 'teacher_session', surface: 'teacher_home', answer: 'great', gameMode: null, role: 'teacher' }))
      .toBe('teacher on teacher_home, asked "how did class go", answered great');
  });
});
