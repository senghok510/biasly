import type { Text } from "@/lib/i18n/en";

// \u00a0 is the non-breaking space that French uses before ":" and "%".
export const fr: Text = {
  home: "Accueil",
  siteDescription: "Une information équilibrée, grâce à l’IA.",
  languageSwitch: "Langue",

  utilityBar: {
    extension: "Extension navigateur",
    theme: "Thème\u00a0:",
    light: "Clair",
    dark: "Sombre",
    auto: "Auto",
    setLocation: "Choisir un lieu",
  },
  header: {
    menu: "Menu",
    mainNavigation: "Navigation principale",
    forYou: "Pour vous",
    local: "Local",
    blindspot: "Angles morts",
    subscribe: "S’abonner",
    login: "Connexion",
  },
  topics: {
    label: "Thèmes",
    items: [
      "Coupe du monde",
      "IPL",
      "Réseaux sociaux",
      "Économie et marchés",
      "Santé et médecine",
      "Football",
      "Intelligence artificielle",
      "Arsenal FC",
      "Météo extrême et catastrophes",
    ],
  },
  homePage: {
    title: "À la une",
    empty: "Aucun article pour le moment. Revenez bientôt.",
  },
  footer: {
    taglineStart: "Une information équilibrée,",
    taglineEnd: "grâce à l’IA.",
    columns: [
      { title: "Entreprise", items: ["À propos", "Carrières", "Presse", "Contact"] },
      {
        title: "Aide",
        items: [
          "Centre d’aide",
          "Guides",
          "Politique de confidentialité",
          "Conditions d’utilisation",
        ],
      },
    ],
    connect: "Nous suivre",
    copyright: "© 2026 Biasly News. Tous droits réservés.",
  },
  newsletter: {
    title: "Restez informé, avec du recul.",
    description:
      "Recevez les principaux articles et leur analyse dans votre boîte mail.",
    emailLabel: "Adresse e-mail",
    emailPlaceholder: "Votre adresse e-mail",
    subscribe: "S’abonner",
  },

  article: {
    by: "Par",
    minutesToRead: (minutes) => `${minutes} min de lecture`,
    save: "Enregistrer",
    share: "Partager",
    moreActions: "Plus d’actions",
    biasDistribution: "Répartition de l’orientation",
    related: "Articles similaires",
  },
  analysis: {
    sentiments: {
      positive: "Positif",
      neutral: "Neutre",
      negative: "Négatif",
    },
    framings: {
      left: "Gauche",
      center: "Centre",
      right: "Droite",
      mixed: "Mixte",
      unclear: "Incertaine",
    },
    leftInitial: "G",
    sentimentOf: (label) => `Sentiment ${label.toLowerCase()}`,
    estimatedFraming: "Orientation estimée par IA",
    estimatedFramingIs: "Orientation estimée par IA\u00a0:",
    confidenceOf: (percentage) => `confiance ${percentage}`,
    biasTitle: "Analyse de l’orientation",
    overallBias: "Orientation générale",
    estimatedFromText: "Estimée par IA à partir du texte de l’article",
    biasNote:
      "Notre analyse porte uniquement sur la formulation et le cadrage de l’article. Elle ne juge pas un article d’après le nom de son éditeur.",
    howWeAnalyze: "Notre méthode d’analyse",
    summaryTitle: "Résumé par IA",
    generated: "Généré le",
    summaryWarning: "Les résumés par IA peuvent contenir des erreurs.",
    feedback: "Donner un avis",
    detailsTitle: "Détails de l’analyse",
    sentiment: "Sentiment",
    confidence: "Confiance",
    framingNotes: "Notes sur le cadrage",
    loadedTerms: "Termes connotés",
  },
};
