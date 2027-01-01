export interface HonestyStripLink {
  href: string;
  testId: string;
  labelKey: string;
}

export interface HonestyStripConfig {
  testId: string;
  headingId: string;
  eyebrowKey: string;
  titleKey: string;
  ledeKey: string;
  competitorCard: { testId: string; titleKey: string; bodyKey: string };
  lexiCard: { testId: string; titleKey: string; bodyKey: string };
  citePrefixKey: string;
  links: HonestyStripLink[];
  citeSuffixKey: string;
  ctaTestId: string;
  ctaKey: string;
}

export const HONESTY_STRIPS = {
  blooketFreeTier: {
    testId: 'blooket-free-tier-honesty-strip',
    headingId: 'blooket-free-tier-honesty-heading',
    eyebrowKey: 'education.vsBlooket.freeTier.eyebrow',
    titleKey: 'education.vsBlooket.freeTier.title',
    ledeKey: 'education.vsBlooket.freeTier.lede',
    competitorCard: {
      testId: 'blooket-free-tier-caps-card',
      titleKey: 'education.vsBlooket.freeTier.blooketTitle',
      bodyKey: 'education.vsBlooket.freeTier.blooketBody',
    },
    lexiCard: {
      testId: 'lexiclash-free-tier-50-card',
      titleKey: 'education.vsBlooket.freeTier.lexiTitle',
      bodyKey: 'education.vsBlooket.freeTier.lexiBody',
    },
    citePrefixKey: 'education.vsBlooket.freeTier.citePrefix',
    links: [
      {
        href: 'https://help.blooket.com/hc/en-us/articles/17351034967959-Is-Blooket-Free',
        testId: 'blooket-free-tier-is-free-link',
        labelKey: 'education.vsBlooket.freeTier.citeIsFreeLabel',
      },
      {
        href: 'https://help.blooket.com/hc/en-us/articles/16376933513879-Blooket-Plus-Features',
        testId: 'blooket-free-tier-plus-link',
        labelKey: 'education.vsBlooket.freeTier.citePlusLabel',
      },
      {
        href: 'https://dashboard.blooket.com/upgrade',
        testId: 'blooket-free-tier-upgrade-link',
        labelKey: 'education.vsBlooket.freeTier.citeUpgradeLabel',
      },
    ],
    citeSuffixKey: 'education.vsBlooket.freeTier.citeSuffix',
    ctaTestId: 'blooket-free-tier-cta',
    ctaKey: 'education.vsBlooket.freeTier.cta',
  },
  blooketGapsSet: {
    testId: 'blooket-gaps-set-honesty-strip',
    headingId: 'blooket-gaps-set-honesty-heading',
    eyebrowKey: 'education.vsBlooket.gapsSet.eyebrow',
    titleKey: 'education.vsBlooket.gapsSet.title',
    ledeKey: 'education.vsBlooket.gapsSet.lede',
    competitorCard: {
      testId: 'blooket-gaps-set-manual-card',
      titleKey: 'education.vsBlooket.gapsSet.blooketTitle',
      bodyKey: 'education.vsBlooket.gapsSet.blooketBody',
    },
    lexiCard: {
      testId: 'lexiclash-miss-gap-deeplink-card',
      titleKey: 'education.vsBlooket.gapsSet.lexiTitle',
      bodyKey: 'education.vsBlooket.gapsSet.lexiBody',
    },
    citePrefixKey: 'education.vsBlooket.gapsSet.citePrefix',
    links: [
      {
        href: 'https://help.blooket.com/hc/en-us/articles/16181721206935-How-to-Identify-Opportunities-for-Further-Review-Blooket-Reports',
        testId: 'blooket-gaps-set-evidence-link',
        labelKey: 'education.vsBlooket.gapsSet.citeLabel',
      },
    ],
    citeSuffixKey: 'education.vsBlooket.gapsSet.citeSuffix',
    ctaTestId: 'blooket-gaps-set-cta',
    ctaKey: 'education.vsBlooket.gapsSet.cta',
  },
  classPointBasicFree: {
    testId: 'classpoint-basic-free-honesty-strip',
    headingId: 'classpoint-basic-free-honesty-heading',
    eyebrowKey: 'education.vsClassPoint.basicFree.eyebrow',
    titleKey: 'education.vsClassPoint.basicFree.title',
    ledeKey: 'education.vsClassPoint.basicFree.lede',
    competitorCard: {
      testId: 'classpoint-basic-free-25-5q-caps-card',
      titleKey: 'education.vsClassPoint.basicFree.cpTitle',
      bodyKey: 'education.vsClassPoint.basicFree.cpBody',
    },
    lexiCard: {
      testId: 'lexiclash-classpoint-basic-free-50-card',
      titleKey: 'education.vsClassPoint.basicFree.lexiTitle',
      bodyKey: 'education.vsClassPoint.basicFree.lexiBody',
    },
    citePrefixKey: 'education.vsClassPoint.basicFree.citePrefix',
    links: [
      {
        href: 'https://www.classpoint.io/pricing',
        testId: 'classpoint-basic-free-pricing-link',
        labelKey: 'education.vsClassPoint.basicFree.citePlansLabel',
      },
      {
        href: 'https://www.classpoint.io/schools-districts',
        testId: 'classpoint-basic-free-schools-link',
        labelKey: 'education.vsClassPoint.basicFree.citeSchoolsLabel',
      },
    ],
    citeSuffixKey: 'education.vsClassPoint.basicFree.citeSuffix',
    ctaTestId: 'classpoint-basic-free-cta',
    ctaKey: 'education.vsClassPoint.basicFree.cta',
  },
  gimkitProExclusiveModes: {
    testId: 'gimkit-pro-exclusive-modes-honesty-strip',
    headingId: 'gimkit-pro-exclusive-modes-honesty-heading',
    eyebrowKey: 'education.vsGimkit.proExclusiveModes.eyebrow',
    titleKey: 'education.vsGimkit.proExclusiveModes.title',
    ledeKey: 'education.vsGimkit.proExclusiveModes.lede',
    competitorCard: {
      testId: 'gimkit-pro-exclusive-modes-card',
      titleKey: 'education.vsGimkit.proExclusiveModes.gimkitTitle',
      bodyKey: 'education.vsGimkit.proExclusiveModes.gimkitBody',
    },
    lexiCard: {
      testId: 'lexiclash-whole-class-vocab-card',
      titleKey: 'education.vsGimkit.proExclusiveModes.lexiTitle',
      bodyKey: 'education.vsGimkit.proExclusiveModes.lexiBody',
    },
    citePrefixKey: 'education.vsGimkit.proExclusiveModes.citePrefix',
    links: [
      {
        href: 'https://help.gimkit.com/en/article/player-maximums-18mbcz0/',
        testId: 'gimkit-player-maximums-evidence-link',
        labelKey: 'education.vsGimkit.proExclusiveModes.citePlayerMaximumsLabel',
      },
      {
        href: 'https://help.gimkit.com/en/article/gimkit-pro-faq-14h6d62/',
        testId: 'gimkit-pro-faq-evidence-link',
        labelKey: 'education.vsGimkit.proExclusiveModes.citeProFaqLabel',
      },
    ],
    citeSuffixKey: 'education.vsGimkit.proExclusiveModes.citeSuffix',
    ctaTestId: 'gimkit-pro-exclusive-modes-cta',
    ctaKey: 'education.vsGimkit.proExclusiveModes.cta',
  },
  kahootGoLimit: {
    testId: 'kahoot-go-limit-honesty-strip',
    headingId: 'kahoot-go-limit-honesty-heading',
    eyebrowKey: 'education.vsKahoot.goLimit.eyebrow',
    titleKey: 'education.vsKahoot.goLimit.title',
    ledeKey: 'education.vsKahoot.goLimit.lede',
    competitorCard: {
      testId: 'kahoot-go-limit-ambiguous-card',
      titleKey: 'education.vsKahoot.goLimit.kahootTitle',
      bodyKey: 'education.vsKahoot.goLimit.kahootBody',
    },
    lexiCard: {
      testId: 'lexiclash-clear-limit-card',
      titleKey: 'education.vsKahoot.goLimit.lexiTitle',
      bodyKey: 'education.vsKahoot.goLimit.lexiBody',
    },
    citePrefixKey: 'education.vsKahoot.goLimit.citePrefix',
    links: [
      {
        href: 'https://kahoot.com/schools/plans/',
        testId: 'kahoot-go-limit-evidence-link',
        labelKey: 'education.vsKahoot.goLimit.citeLabel',
      },
    ],
    citeSuffixKey: 'education.vsKahoot.goLimit.citeSuffix',
    ctaTestId: 'kahoot-go-limit-cta',
    ctaKey: 'education.vsKahoot.goLimit.cta',
  },
  mentimeterFreeTier: {
    testId: 'mentimeter-free-tier-honesty-strip',
    headingId: 'mentimeter-free-tier-honesty-heading',
    eyebrowKey: 'education.vsMentimeter.free50.eyebrow',
    titleKey: 'education.vsMentimeter.free50.title',
    ledeKey: 'education.vsMentimeter.free50.lede',
    competitorCard: {
      testId: 'mentimeter-free-50-caps-card',
      titleKey: 'education.vsMentimeter.free50.mentiTitle',
      bodyKey: 'education.vsMentimeter.free50.mentiBody',
    },
    lexiCard: {
      testId: 'lexiclash-mentimeter-free-tier-50-card',
      titleKey: 'education.vsMentimeter.free50.lexiTitle',
      bodyKey: 'education.vsMentimeter.free50.lexiBody',
    },
    citePrefixKey: 'education.vsMentimeter.free50.citePrefix',
    links: [
      {
        href: 'https://help.mentimeter.com/en/articles/1258367-what-is-included-in-the-free-account',
        testId: 'mentimeter-free-help-link',
        labelKey: 'education.vsMentimeter.free50.citeHelpLabel',
      },
      {
        href: 'https://www.mentimeter.com/plans?view=standard',
        testId: 'mentimeter-free-plans-link',
        labelKey: 'education.vsMentimeter.free50.citePlansLabel',
      },
    ],
    citeSuffixKey: 'education.vsMentimeter.free50.citeSuffix',
    ctaTestId: 'mentimeter-free-tier-cta',
    ctaKey: 'education.vsMentimeter.free50.cta',
  },
  nearpodSilverFreeTier: {
    testId: 'nearpod-silver-free-tier-honesty-strip',
    headingId: 'nearpod-silver-free-tier-honesty-heading',
    eyebrowKey: 'education.vsNearpod.silverFree.eyebrow',
    titleKey: 'education.vsNearpod.silverFree.title',
    ledeKey: 'education.vsNearpod.silverFree.lede',
    competitorCard: {
      testId: 'nearpod-silver-free-caps-card',
      titleKey: 'education.vsNearpod.silverFree.nearpodTitle',
      bodyKey: 'education.vsNearpod.silverFree.nearpodBody',
    },
    lexiCard: {
      testId: 'lexiclash-nearpod-free-tier-50-card',
      titleKey: 'education.vsNearpod.silverFree.lexiTitle',
      bodyKey: 'education.vsNearpod.silverFree.lexiBody',
    },
    citePrefixKey: 'education.vsNearpod.silverFree.citePrefix',
    links: [
      {
        href: 'https://nearpod.com/pricing',
        testId: 'nearpod-silver-pricing-link',
        labelKey: 'education.vsNearpod.silverFree.citePricingLabel',
      },
    ],
    citeSuffixKey: 'education.vsNearpod.silverFree.citeSuffix',
    ctaTestId: 'nearpod-silver-free-tier-cta',
    ctaKey: 'education.vsNearpod.silverFree.cta',
  },
  padletNeonFree: {
    testId: 'padlet-neon-free-honesty-strip',
    headingId: 'padlet-neon-free-honesty-heading',
    eyebrowKey: 'education.vsPadlet.neonFree.eyebrow',
    titleKey: 'education.vsPadlet.neonFree.title',
    ledeKey: 'education.vsPadlet.neonFree.lede',
    competitorCard: {
      testId: 'padlet-neon-free-caps-card',
      titleKey: 'education.vsPadlet.neonFree.padletTitle',
      bodyKey: 'education.vsPadlet.neonFree.padletBody',
    },
    lexiCard: {
      testId: 'lexiclash-padlet-neon-free-foil-card',
      titleKey: 'education.vsPadlet.neonFree.lexiTitle',
      bodyKey: 'education.vsPadlet.neonFree.lexiBody',
    },
    citePrefixKey: 'education.vsPadlet.neonFree.citePrefix',
    links: [
      {
        href: 'https://padlet.help/l/en/article/d7d009lugq-is-it-free',
        testId: 'padlet-neon-free-help-link',
        labelKey: 'education.vsPadlet.neonFree.citeHelpLabel',
      },
      {
        href: 'https://padlet.com/site/subscriptions',
        testId: 'padlet-neon-free-subs-link',
        labelKey: 'education.vsPadlet.neonFree.citeSubsLabel',
      },
    ],
    citeSuffixKey: 'education.vsPadlet.neonFree.citeSuffix',
    ctaTestId: 'padlet-neon-free-cta',
    ctaKey: 'education.vsPadlet.neonFree.cta',
  },
  pearDeckTeacherFree: {
    testId: 'peardeck-teacher-free-honesty-strip',
    headingId: 'peardeck-teacher-free-honesty-heading',
    eyebrowKey: 'education.vsPearDeck.teacherFree.eyebrow',
    titleKey: 'education.vsPearDeck.teacherFree.title',
    ledeKey: 'education.vsPearDeck.teacherFree.lede',
    competitorCard: {
      testId: 'peardeck-teacher-free-named-response-card',
      titleKey: 'education.vsPearDeck.teacherFree.pdTitle',
      bodyKey: 'education.vsPearDeck.teacherFree.pdBody',
    },
    lexiCard: {
      testId: 'lexiclash-peardeck-teacher-free-roster-card',
      titleKey: 'education.vsPearDeck.teacherFree.lexiTitle',
      bodyKey: 'education.vsPearDeck.teacherFree.lexiBody',
    },
    citePrefixKey: 'education.vsPearDeck.teacherFree.citePrefix',
    links: [
      {
        href: 'https://www.peardeck.com/pricing',
        testId: 'peardeck-teacher-free-pricing-link',
        labelKey: 'education.vsPearDeck.teacherFree.citePlansLabel',
      },
      {
        href: 'https://help.peardeck.com/migration/en/handling-inappropriate-responses',
        testId: 'peardeck-teacher-free-help-link',
        labelKey: 'education.vsPearDeck.teacherFree.citeHelpLabel',
      },
    ],
    citeSuffixKey: 'education.vsPearDeck.teacherFree.citeSuffix',
    ctaTestId: 'peardeck-teacher-free-cta',
    ctaKey: 'education.vsPearDeck.teacherFree.cta',
  },
  socrativeFreeTier: {
    testId: 'socrative-free-tier-honesty-strip',
    headingId: 'socrative-free-tier-honesty-heading',
    eyebrowKey: 'education.vsSocrative.freeTier.eyebrow',
    titleKey: 'education.vsSocrative.freeTier.title',
    ledeKey: 'education.vsSocrative.freeTier.lede',
    competitorCard: {
      testId: 'socrative-free-5-1-50-caps-card',
      titleKey: 'education.vsSocrative.freeTier.socTitle',
      bodyKey: 'education.vsSocrative.freeTier.socBody',
    },
    lexiCard: {
      testId: 'lexiclash-socrative-free-tier-50-card',
      titleKey: 'education.vsSocrative.freeTier.lexiTitle',
      bodyKey: 'education.vsSocrative.freeTier.lexiBody',
    },
    citePrefixKey: 'education.vsSocrative.freeTier.citePrefix',
    links: [
      {
        href: 'https://www.socrative.com/pricing',
        testId: 'socrative-free-pricing-link',
        labelKey: 'education.vsSocrative.freeTier.citePlansLabel',
      },
      {
        href: 'https://help.socrative.com/en/articles/8228775-choosing-the-right-socrative-plan',
        testId: 'socrative-free-help-link',
        labelKey: 'education.vsSocrative.freeTier.citeHelpLabel',
      },
    ],
    citeSuffixKey: 'education.vsSocrative.freeTier.citeSuffix',
    ctaTestId: 'socrative-free-tier-cta',
    ctaKey: 'education.vsSocrative.freeTier.cta',
  },
  waygroundStarterLimit: {
    testId: 'wayground-starter-limit-honesty-strip',
    headingId: 'wayground-starter-limit-honesty-heading',
    eyebrowKey: 'education.vsWayground.starterLimit.eyebrow',
    titleKey: 'education.vsWayground.starterLimit.title',
    ledeKey: 'education.vsWayground.starterLimit.lede',
    competitorCard: {
      testId: 'wayground-starter-limit-card',
      titleKey: 'education.vsWayground.starterLimit.waygroundTitle',
      bodyKey: 'education.vsWayground.starterLimit.waygroundBody',
    },
    lexiCard: {
      testId: 'lexiclash-reteach-live-card',
      titleKey: 'education.vsWayground.starterLimit.lexiTitle',
      bodyKey: 'education.vsWayground.starterLimit.lexiBody',
    },
    citePrefixKey: 'education.vsWayground.starterLimit.citePrefix',
    links: [
      {
        href: 'https://wayground.com/home/plans',
        testId: 'wayground-starter-plans-link',
        labelKey: 'education.vsWayground.starterLimit.citePlansLabel',
      },
      {
        href: 'https://help.wayground.com/support/solutions/articles/158000404038-wayground-starter-basic-plan',
        testId: 'wayground-starter-limit-evidence-link',
        labelKey: 'education.vsWayground.starterLimit.citeHelpLabel',
      },
    ],
    citeSuffixKey: 'education.vsWayground.starterLimit.citeSuffix',
    ctaTestId: 'wayground-starter-limit-cta',
    ctaKey: 'education.vsWayground.starterLimit.cta',
  },
  wooclapStarter: {
    testId: 'wooclap-starter-honesty-strip',
    headingId: 'wooclap-starter-honesty-heading',
    eyebrowKey: 'education.vsWooclap.starter5.eyebrow',
    titleKey: 'education.vsWooclap.starter5.title',
    ledeKey: 'education.vsWooclap.starter5.lede',
    competitorCard: {
      testId: 'wooclap-starter-5-caps-card',
      titleKey: 'education.vsWooclap.starter5.wooTitle',
      bodyKey: 'education.vsWooclap.starter5.wooBody',
    },
    lexiCard: {
      testId: 'lexiclash-wooclap-starter-5-card',
      titleKey: 'education.vsWooclap.starter5.lexiTitle',
      bodyKey: 'education.vsWooclap.starter5.lexiBody',
    },
    citePrefixKey: 'education.vsWooclap.starter5.citePrefix',
    links: [
      {
        href: 'https://docs.wooclap.com/en/articles/14402104-what-is-wooclap-s-pricing',
        testId: 'wooclap-starter-help-link',
        labelKey: 'education.vsWooclap.starter5.citeHelpLabel',
      },
      {
        href: 'https://www.wooclap.com/en/pricing/pricing-education/',
        testId: 'wooclap-starter-plans-link',
        labelKey: 'education.vsWooclap.starter5.citePlansLabel',
      },
    ],
    citeSuffixKey: 'education.vsWooclap.starter5.citeSuffix',
    ctaTestId: 'wooclap-starter-cta',
    ctaKey: 'education.vsWooclap.starter5.cta',
  },
} satisfies Record<string, HonestyStripConfig>;

export type HonestyStripName = keyof typeof HONESTY_STRIPS;
