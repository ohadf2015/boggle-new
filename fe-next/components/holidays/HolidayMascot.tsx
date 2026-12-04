import Image from 'next/image';
import { cn } from '@/lib/utils';
import { HOLIDAY_MASCOT_ART } from '@/lib/holidays/mascotArt';

interface Props {
  defaultSrc: string;
  defaultWidth: number;
  defaultHeight: number;
  sizes: string;
  className?: string;
}

export default function HolidayMascot({ defaultSrc, defaultWidth, defaultHeight, sizes, className }: Props) {
  return (
    <>
      <Image
        src={defaultSrc}
        alt=""
        width={defaultWidth}
        height={defaultHeight}
        loading="eager"
        sizes={sizes}
        className={cn('holiday-mascot-default', className)}
      />
      {HOLIDAY_MASCOT_ART.map((a) => (
        <Image
          key={a.key}
          src={a.src}
          alt=""
          width={a.width}
          height={a.height}
          loading="lazy"
          sizes={sizes}
          className={cn(`holiday-mascot-${a.key}`, className)}
        />
      ))}
    </>
  );
}
