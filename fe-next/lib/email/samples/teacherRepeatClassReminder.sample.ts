import { teacherRepeatClassReminder } from '../templates/teacherRepeatClassReminder';
import { TEACHER_LOCALES, type EmailSample } from './types';

export const samples: EmailSample[] = TEACHER_LOCALES.map((locale) => ({
  name: 'teacherRepeatClassReminder.default',
  locale,
  render: () =>
    teacherRepeatClassReminder({
      fullName: 'Dana Levi',
      locale,
      className: '9c English',
      joinCode: 'QX7K2M',
      classroomId: 'c-1',
      gameMode: 'vocab-quiz',
      players: 14,
      rounds: 4,
      weeksAgo: 1,
    }),
}));
