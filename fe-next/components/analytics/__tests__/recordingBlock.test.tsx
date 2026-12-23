// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Avatar from '@/components/Avatar';
import AvatarLite from '@/components/AvatarLite';
import LiveWordFeed from '@/components/education/projector/LiveWordFeed';
import { ReadyMeter } from '@/components/multiplayer/lobby/ReadyMeter';

// The recorder stores only an empty box for [data-gr-block], nothing under it.
const blocked = (el: Element | null) => !!el?.closest('[data-gr-block]');

describe('parts left out of session recordings', () => {
  it('blocks avatars from the first render', () => {
    expect(blocked(render(<Avatar userId="maya" />).container.firstElementChild)).toBe(true);
    expect(blocked(render(<AvatarLite userId="maya" />).container.firstElementChild)).toBe(true);
  });

  it.each([
    'multiplayer/AvatarStack',
    'multiplayer/entry/EntryIdentity',
    'multiplayer/entry/SheetIdentityRow',
    'multiplayer/desktop/RosterRail',
    'multiplayer/shell/MpRosterStrip',
    'multiplayer/wheel/MpWheelLiveStrip',
    'multiplayer/wordcraft/WordcraftProjectorView',
    'game/in-game/ClosestRivalsPanel',
    'game/shell/ShellStandings',
    'wordhunt/WordHuntMPLeaderboard',
    'results/WordHuntResultsSummary',
    'blast/results/BlastMpCollection',
    'education/boss/BossOutcomeCard',
    'education/boss/CompactBossOutcome',
    'education/controls/ClassRosterSheet',
    'education/duels/LiveClassroomLeaderboard',
    'education/live/ProjectorStageFallback',
    'education/live/EduPhoneTestPrompt',
    'education/results/ClassNeedsHelp',
    'education/results/WinnerSpotlight',
    'education/vocabQuiz/VocabQuizRankRail',
    'education/ClassSetupInviteCode',
    'education/projector/ProjectorJoinPanel',
    'teacher/hq/HqProjectorSheet',
    'teacher/hq/GetStudentsInCard',
    'teacher/joinSheet/JoinSheet',
    'modals/UnifiedShareModal',
    'teacher/pro/ParentReportPack',
    'education/missGap/MissGapTeacherCompose',
    'profile/showcase/ShowcaseStage',
    'avatar/editor/EditorStage',
    'avatar/reveal/RevealStage',
    'avatar/chest/ChestPartPrize',
    'education/economy/chestChips',
  ])('%s keeps its block', (file) => {
    expect(readFileSync(`${process.cwd()}/components/${file}.tsx`, 'utf8')).toContain('data-gr-block=""');
  });

  it('blocks the Google Classroom menu link, which carries the join link', () => {
    const read = (file: string) => readFileSync(`${process.cwd()}/components/teacher/${file}.tsx`, 'utf8');
    expect(read('classroom/ClassCard')).toContain('href={googleHref} external unrecorded');
    expect(read('CardOverflowMenu')).toContain("data-gr-block={unrecorded ? '' : undefined}");
  });

  it('keeps names in data attributes inside a blocked box', () => {
    const feed = render(<LiveWordFeed entries={[{ id: '1', username: 'maya', word: 'cat', lesson: false } as never]} t={(k: string) => k} />);
    expect(blocked(feed.container.querySelector('[data-name="maya"]'))).toBe(true);
    const meter = render(<ReadyMeter meId="x" seats={[{ id: 'maya', name: 'maya', isReady: true } as never]} />);
    expect(blocked(meter.container.querySelector('[data-player="maya"]'))).toBe(true);
  });
});
