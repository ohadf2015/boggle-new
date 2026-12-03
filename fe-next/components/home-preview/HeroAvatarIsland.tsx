'use client';

import { createPortal } from 'react-dom';
import Avatar from '@/components/Avatar';
import { useHeroAvatarBridge } from './heroAvatarBridge';

/**
 * Every avatar on the homepage, carried in its own lazy chunk. NEVER import
 * this module statically (or via a literal import()) from anything LandingView
 * can reach — that is exactly the leak LandingView.bundleGraph.test.ts guards:
 * this module pulls in Avatar.tsx, which import()s AvatarRenderer and the
 * ~477 KiB SVG part library. HeroAvatarMount loads it with a runtime import()
 * after first paint and it portals into the slot <div>s the home-preview
 * components published on heroAvatarBridge.
 */
export default function HeroAvatarIsland() {
  const { crew } = useHeroAvatarBridge();

  return (
    <>
      {Object.entries(crew).map(([key, slot]) =>
        createPortal(
          <Avatar
            userId={slot.userId}
            customAvatar={slot.customAvatar ?? undefined}
            avatarImage={slot.avatarImage ?? undefined}
            pixelSize={slot.pixelSize}
          />,
          slot.el,
          key,
        ),
      )}
    </>
  );
}
