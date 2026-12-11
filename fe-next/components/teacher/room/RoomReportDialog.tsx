'use client';

import { useState } from 'react';
import { Flag, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { Dialog } from '@/components/ui/dialog';
import { NbDialogBody, NbDialogContent, NbDialogFooter, NbDialogHeader } from '@/components/teacher/nb/NbDialog';
import { NB_BLOCK, NB_INPUT, NB_PRIMARY, NB_SMALL } from '@/components/teacher/nb/nbStyles';
import { reportRoomItem } from '@/lib/education/teacherRoom/client';
import { ROOM_REPORT_REASONS, type RoomReportReason } from '@/lib/education/teacherRoom/types';

export interface RoomReportTarget {
  kind: 'post' | 'comment';
  id: string;
}

export function RoomReportDialog({ target, onClose, onReported }: { target: RoomReportTarget | null; onClose: () => void; onReported: (t: RoomReportTarget) => void }) {
  const { t } = useLanguage();
  const [reason, setReason] = useState<RoomReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!target || !reason) return;
    setSending(true);
    const res = await reportRoomItem(target.kind, target.id, reason, details);
    setSending(false);
    if (!res.ok) {
      toast.error(t('teacherRoom.report.failed'));
      return;
    }
    toast.success(t('teacherRoom.report.thanks'));
    onReported(target);
    setReason(null);
    setDetails('');
  };

  return (
    <Dialog open={target !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <NbDialogContent size="sm">
        <NbDialogHeader
          color="pink"
          icon={<Flag className="size-6" strokeWidth={3} aria-hidden="true" />}
          title={t('teacherRoom.report.title')}
          description={t('teacherRoom.report.description')}
          closeLabel={t('common.close')}
        />
        <NbDialogBody className="space-y-3">
          <div role="radiogroup" aria-label={t('teacherRoom.report.title')} className="grid gap-2.5">
            {ROOM_REPORT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={reason === r}
                onClick={() => setReason(r)}
                className={cn(NB_SMALL, 'w-full justify-start whitespace-normal py-2 text-start', reason === r ? NB_BLOCK.pink : NB_BLOCK.navy)}
              >
                {t(`teacherRoom.report.reason.${r}`)}
              </button>
            ))}
          </div>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder={t('teacherRoom.report.details')}
            aria-label={t('teacherRoom.report.details')}
            className={cn(NB_INPUT, 'resize-none py-2.5 text-sm')}
          />
        </NbDialogBody>
        <NbDialogFooter>
          <button type="button" disabled={!reason || sending} onClick={() => void submit()} className={cn(NB_PRIMARY, 'w-full sm:w-auto')}>
            {sending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
            {t('teacherRoom.report.submit')}
          </button>
        </NbDialogFooter>
      </NbDialogContent>
    </Dialog>
  );
}
