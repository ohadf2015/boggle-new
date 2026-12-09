/**
 * Remotion Root - registers all compositions for rendering.
 */

import React from 'react';
import { Composition } from 'remotion';
import { RedditGameplayDemo } from '../components/promo/RedditGameplayDemo';
import { RedditMultilingualShowcase } from '../components/promo/RedditMultilingualShowcase';
import { RedditVSBattle } from '../components/promo/RedditVSBattle';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Reddit Landscape Promos (1920x1080) */}
      <Composition
        id="RedditGameplayDemo"
        component={RedditGameplayDemo}
        durationInFrames={450}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RedditMultilingualShowcase"
        component={RedditMultilingualShowcase}
        durationInFrames={500}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RedditVSBattle"
        component={RedditVSBattle}
        durationInFrames={350}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
