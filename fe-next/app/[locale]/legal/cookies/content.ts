// Cookie Policy content — server-renderable for SEO

export type CookiesContent = {
  title: string;
  intro: string;
  whatAreCookies: { title: string; content: string };
  cookiesWeUse: {
    title: string;
    intro: string;
    essential: { title: string; items: string[] };
    analytics: { title: string; items: string[] };
    advertising: { title: string; items: string[] };
  };
  thirdPartyCookies: { title: string; intro: string; items: string[] };
  managingCookies: { title: string; intro: string; items: string[] };
  consent: { title: string; intro: string; items: string[] };
  changes: { title: string; content: string };
  contactUs: { title: string; content: string };
};

export const contentByLocale: Record<string, CookiesContent> = {
  en: {
    title: 'Cookie Policy',
    intro: 'This Cookie Policy explains how LexiClash uses cookies and similar technologies when you visit our website at lexiclash.live.',
    whatAreCookies: {
      title: '1. What Are Cookies',
      content: 'Cookies are small text files stored on your device by your web browser when you visit a website. They help websites remember your preferences, keep you logged in, and understand how you use the site. Similar technologies include localStorage and sessionStorage.',
    },
    cookiesWeUse: {
      title: '2. Cookies We Use',
      intro: 'We use the following categories of cookies:',
      essential: {
        title: 'Essential Cookies',
        items: [
          'Authentication tokens (Supabase) — keep you logged in securely',
          'User preferences (localStorage) — remember your username and settings',
          'Theme settings — remember your dark/light mode choice',
          'Language preference — remember your chosen language',
          'Your cookie choice — remembers what you picked in the cookie banner',
        ],
      },
      analytics: {
        title: 'Analytics Cookies',
        items: [
          'PostHog, Google Analytics and LogRocket — only if you accept analytics cookies; they help us understand how players use the game so we can improve it',
        ],
      },
      advertising: {
        title: 'Advertising Cookies',
        items: [
          "Google advertising — only if you accept advertising cookies, and never on classroom or education pages. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.",
          'Ad cookies may also be used for ad frequency capping and aggregated ad reporting',
        ],
      },
    },
    thirdPartyCookies: {
      title: '3. Third-Party Cookies',
      intro: 'Some cookies are placed by third-party services we use:',
      items: [
        "Google — for serving and measuring ads when you have accepted advertising cookies. See Google's advertising privacy practices at https://policies.google.com/technologies/ads for details.",
        'PostHog, Google Analytics and LogRocket — for analytics and session replay, only when you have accepted analytics cookies.',
      ],
    },
    managingCookies: {
      title: '4. Managing Cookies',
      intro: 'You have several options to control cookies:',
      items: [
        '"Manage cookies" — use the Manage cookies button in the footer or the menu to change your analytics and advertising choices at any time',
        'Browser settings — most browsers let you block or delete cookies through their settings menu',
        'Opt out of Google ad personalization at Google Ads Settings (https://adssettings.google.com)',
        "Opt out of some other vendors' personalized-ad cookies at https://www.aboutads.info/choices",
        "Learn more about Google's data practices at https://policies.google.com/privacy",
      ],
    },
    consent: {
      title: '5. Cookie Consent',
      intro: "When you first visit LexiClash, we show a cookie consent banner. Here's how it works:",
      items: [
        'Accept — allows analytics and advertising cookies',
        'Decline — only essential cookies are used (authentication, preferences, language)',
        'You can change your choice at any time with the "Manage cookies" button in the footer or the menu',
      ],
    },
    changes: {
      title: '6. Changes to This Policy',
      content: 'We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated date. Continued use of LexiClash after changes constitutes acceptance of the updated policy.',
    },
    contactUs: {
      title: '7. Contact Us',
      content: 'If you have questions about our use of cookies, please visit our Contact page.',
    },
  },
};
