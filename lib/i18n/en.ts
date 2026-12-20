import type { BiasLabel, SentimentLabel } from "@/lib/supabase/types";

const sentiments: Record<SentimentLabel, string> = {
  positive: "Positive",
  neutral: "Neutral",
  negative: "Negative",
};
const framings: Record<BiasLabel, string> = {
  left: "Left",
  center: "Center",
  right: "Right",
  mixed: "Mixed",
  unclear: "Unclear",
};

/** The French text has the same shape. See fr.ts. */
export const en = {
  home: "Home",
  siteDescription: "Balanced news coverage, powered by AI.",
  languageSwitch: "Language",

  utilityBar: {
    extension: "Browser Extension",
    theme: "Theme:",
    light: "Light",
    dark: "Dark",
    auto: "Auto",
    setLocation: "Set Location",
  },
  header: {
    menu: "Menu",
    mainNavigation: "Main",
    forYou: "For You",
    local: "Local",
    blindspot: "Blindspot",
    subscribe: "Subscribe",
    login: "Login",
  },
  topics: {
    label: "Topics",
    items: [
      "World Cup",
      "IPL",
      "Social Media",
      "Business & Markets",
      "Health & Medicine",
      "Soccer",
      "Artificial Intelligence",
      "Arsenal FC",
      "Extreme Weather and Disasters",
    ],
  },
  homePage: {
    title: "Top News",
    empty: "No stories yet. Check back soon.",
  },
  footer: {
    taglineStart: "Balanced news coverage",
    taglineEnd: "powered by AI.",
    columns: [
      { title: "Company", items: ["About", "Careers", "Press", "Contact"] },
      {
        title: "Help",
        items: ["Help Center", "Guides", "Privacy Policy", "Terms of Service"],
      },
    ],
    connect: "Connect",
    copyright: "© 2026 Biasly News. All rights reserved.",
  },
  newsletter: {
    title: "Stay Informed. Stay Balanced.",
    description:
      "Get the top stories and bias analysis delivered to your inbox.",
    emailLabel: "Email address",
    emailPlaceholder: "Enter your email",
    subscribe: "Subscribe",
  },

  article: {
    by: "By",
    minutesToRead: (minutes: number) => `${minutes} min read`,
    save: "Save",
    share: "Share",
    moreActions: "More actions",
    biasDistribution: "Bias Distribution",
    related: "Related Articles",
  },
  analysis: {
    sentiments,
    framings,
    /** Used on framing bars that are too narrow for the full name. */
    leftInitial: "L",
    sentimentOf: (label: string) => `${label} sentiment`,
    estimatedFraming: "AI-estimated framing",
    estimatedFramingIs: "AI-estimated framing:",
    confidenceOf: (percentage: string) => `${percentage} confidence`,
    biasTitle: "Bias Analysis",
    overallBias: "Overall Bias",
    estimatedFromText: "AI-estimated from this article’s text",
    biasNote:
      "Our analysis looks only at how this article is worded and framed. It does not judge a story by the name of its publisher.",
    howWeAnalyze: "How We Analyze Bias",
    summaryTitle: "AI Summary",
    generated: "Generated",
    summaryWarning: "AI summaries can make mistakes.",
    feedback: "Provide Feedback",
    detailsTitle: "Analysis Details",
    sentiment: "Sentiment",
    confidence: "Confidence",
    framingNotes: "Framing Notes",
    loadedTerms: "Loaded Terms",
  },
};

export type Text = typeof en;
