import { describe, it, expect } from 'vitest';
import { posthogBeforeSend } from '../posthogBeforeSend';

type Ev = { event?: string; properties?: Record<string, unknown> };

const rageclick = (properties: Record<string, unknown>): Ev => ({
  event: '$rageclick',
  properties: { $current_url: 'https://www.lexiclash.live/en/word-tower', ...properties },
});

describe('posthogBeforeSend — by-design rage clicks', () => {
  it('relabels a rage click whose element carries the marker', () => {
    const out = posthogBeforeSend(
      rageclick({ $elements: [{ tag_name: 'button' }, { tag_name: 'div', 'attr__data-feedback-ignore-rage': 'true' }] }),
    );
    expect(out?.event).toBe('rageclick_by_design');
  });

  it('keeps an empty-valued marker counted — those surfaces are still under experiment', () => {
    const out = posthogBeforeSend(
      rageclick({ $elements: [{ tag_name: 'div', 'attr__data-feedback-ignore-rage': '' }] }),
    );
    expect(out?.event).toBe('$rageclick');
  });

  it('relabels when only the serialized element chain carries the marker', () => {
    const out = posthogBeforeSend(
      rageclick({
        $elements_chain:
          'button:nth-child="1"nth-of-type="1";div.bg-neo-navy:attr__data-feedback-ignore-rage="true"nth-child="2"',
      }),
    );
    expect(out?.event).toBe('rageclick_by_design');
  });

  it('leaves a rage click with no marker as $rageclick', () => {
    const out = posthogBeforeSend(rageclick({ $elements: [{ tag_name: 'a', attr__class: 'cta' }] }));
    expect(out?.event).toBe('$rageclick');
  });

});

describe('posthogBeforeSend — letter taps', () => {
  it.each(['', 'true'])('drops an autocaptured tap on a surface marked "%s"', (value) => {
    expect(posthogBeforeSend({ event: '$autocapture', properties: { $elements: [{ tag_name: 'span' }, { tag_name: 'button', 'attr__data-feedback-ignore-rage': value }] } })).toBeNull();
    expect(posthogBeforeSend({ event: '$autocapture', properties: { $elements_chain: `span:text="A";button:attr__data-feedback-ignore-rage="${value}"nth-child="2"` } })).toBeNull();
  });

  it('keeps every other click', () => {
    const click = { event: '$autocapture', properties: { $elements: [{ tag_name: 'a', attr__class: 'cta' }, null] } };
    expect(posthogBeforeSend(click)?.event).toBe('$autocapture');
    expect(posthogBeforeSend({ event: '$autocapture', properties: { $elements_chain: 'a.cta:nth-child="1"' } })?.event).toBe('$autocapture');
    expect(posthogBeforeSend({ event: '$autocapture' })?.event).toBe('$autocapture');
  });
});

describe('posthogBeforeSend — exception filtering still applies', () => {
  it('drops an exception with an empty payload', () => {
    expect(posthogBeforeSend({ event: '$exception', properties: { $exception_list: [] } })).toBeNull();
  });

  it('keeps a real exception', () => {
    const event = { event: '$exception', properties: { $exception_list: [{ type: 'TypeError', value: 'x' }] } };
    expect(posthogBeforeSend(event)).toEqual(event);
  });

  it('passes null through', () => {
    expect(posthogBeforeSend(null)).toBeNull();
  });
});

describe('posthogBeforeSend — person-only events without a person profile', () => {
  it.each(['$identify', '$create_alias', '$merge_dangerously', '$groupidentify', '$set', '$set_once'])('drops %s when the profile is off', (event) => {
    expect(posthogBeforeSend({ event, properties: { $process_person_profile: false } })).toBeNull();
  });

  it('keeps them when the visitor has a profile, and keeps ordinary events either way', () => {
    expect(posthogBeforeSend({ event: '$identify', properties: { $process_person_profile: true } })?.event).toBe('$identify');
    expect(posthogBeforeSend({ event: '$identify', properties: {} })?.event).toBe('$identify');
    expect(posthogBeforeSend({ event: 'word_found', properties: { $process_person_profile: false } })?.event).toBe('word_found');
  });
});

describe('posthogBeforeSend — room and class codes', () => {
  it('drops every code field, nested ones included, and keeps the rest', () => {
    const codes = { gameCode: 'SECRET', game_code: 'SECRET', roomCode: 'SECRET', room_id: 'SECRET', roomId: 'SECRET', classCode: 'SECRET', join_code: 'SECRET', from_code: 'SECRET', toCode: 'SECRET', 'socket.game_code': 'SECRET' };
    const kept = { classroom_id: 'c1', code: 'E42', code_length: 6, $geoip_country_code: 'IL', hasRoomLink: true };
    const out = posthogBeforeSend({ event: 'invite_landed', properties: { ...codes, ...kept, $set: { ...codes, plan: 'pro' } }, $set_once: { ...codes, first: 1 } } as Ev);
    expect(out).toEqual({ event: 'invite_landed', properties: { ...kept, $set: { plan: 'pro' } }, $set_once: { first: 1 } });
  });

  it('leaves a recorded page alone', () => {
    const event = { event: '$snapshot', properties: { $snapshot_data: [{ data: { gameCode: 'x' } }] } };
    expect(posthogBeforeSend(event)).toEqual(event);
  });
});
