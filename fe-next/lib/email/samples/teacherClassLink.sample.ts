import { buildQrMatrix } from '../kit/qrTable';
import { teacherClassLink } from '../templates/teacherClassLink';
import { TEACHER_LOCALES, type EmailSample } from './types';

export const samples: EmailSample[] = (['tap', 'auto'] as const).flatMap((trigger) => TEACHER_LOCALES.map((locale) => ({
  name: trigger === 'auto' ? 'teacherClassLink.auto' : 'teacherClassLink.default',
  locale,
  render: async () =>
    teacherClassLink({
      fullName: 'Dana Levi',
      locale,
      className: '9c English',
      joinCode: 'QX7K2M',
      classroomId: 'c-1',
      classLanguage: 'en',
      qr: await buildQrMatrix('https://www.lexiclash.live/en/join/QX7K2M'),
      trigger,
    }),
})));
