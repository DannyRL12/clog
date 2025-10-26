/**
 * Documentation complète pour les sections et graphiques des rapports
 *
 * Ce fichier contient toute la documentation détaillée pour expliquer :
 * - Chaque section du tableau de bord des rapports
 * - Le fonctionnement des graphiques et leur interprétation
 * - Les métriques et KPIs calculés
 * - Les cas d'usage et conseils d'utilisation
 */

export interface SectionDocumentation {
  id: string;
  title: string;
  description: string;
  purpose: string;
  interpretation: string;
  tips: string[];
  metrics: MetricDocumentation[];
}

export interface MetricDocumentation {
  name: string;
  description: string;
  calculation: string;
  interpretation: string;
}

/**
 * Documentation des sections principales des rapports
 */
export const sectionsDocumentation: SectionDocumentation[] = [
  {
    id: "overview",
    title: "Vue d'ensemble",
    description:
      "Cette section fournit une vue générale de votre activité de suivi du temps avec les métriques clés et la répartition de votre travail.",
    purpose:
      "Permettre une compréhension rapide de vos habitudes de travail et de la répartition entre tâches Jira et autres activités.",
    interpretation:
      "Les cartes de statistiques montrent vos totaux absolus, tandis que les graphiques révèlent les patterns et tendances de votre productivité.",
    tips: [
      "Utilisez la répartition Jira vs Autres pour évaluer votre conformité aux processus d'équipe",
      "L'activité quotidienne vous aide à identifier vos jours les plus productifs",
      "Les barres empilées permettent de voir l'équilibre entre travail structuré (Jira) et ad-hoc",
      "Un pourcentage élevé de tâches Jira indique une bonne traçabilité du travail",
    ],
    metrics: [
      {
        name: "Temps total",
        description:
          "Somme de toutes les sessions de travail enregistrées dans la période sélectionnée",
        calculation: "Σ(durée de chaque session complétée)",
        interpretation:
          "Indicateur de votre volume de travail. Comparez avec vos objectifs hebdomadaires/mensuels.",
      },
      {
        name: "Sessions totales",
        description: "Nombre de sessions de travail distinctes enregistrées",
        calculation: "Nombre d'entrées avec statut 'completed'",
        interpretation:
          "Révèle votre rythme de travail. Plus de sessions courtes peuvent indiquer plus d'interruptions.",
      },
      {
        name: "Session moyenne",
        description: "Durée moyenne de vos sessions de travail",
        calculation: "Temps total ÷ Nombre de sessions",
        interpretation:
          "Indicateur de concentration. Des sessions plus longues suggèrent moins de fragmentation.",
      },
      {
        name: "Pourcentage Jira",
        description: "Part du temps consacré aux tâches référencées dans Jira",
        calculation: "(Temps sur tâches Jira ÷ Temps total) × 100",
        interpretation:
          "Mesure de la traçabilité. Un pourcentage élevé indique un bon suivi des tâches officielles.",
      },
    ],
  },
  {
    id: "jira-breakdown",
    title: "Répartition Jira vs Autres",
    description:
      "Graphique de répartition interactive montrant la proportion de temps consacré aux tâches Jira versus les autres activités.",
    purpose:
      "Visualiser l'équilibre entre le travail tracé (tâches Jira) et les activités non structurées ou administratives.",
    interpretation:
      "Les barres de progression colorées permettent de comparer visuellement les deux catégories de travail. L'interaction au survol révèle les détails précis.",
    tips: [
      "Visez un équilibre selon les exigences de votre organisation",
      "Un taux Jira trop faible peut indiquer du travail non documenté",
      "Un taux Jira trop élevé peut signaler un manque de temps pour l'innovation",
      "Utilisez cette métrique pour ajuster vos habitudes de documentation",
    ],
    metrics: [
      {
        name: "Temps Jira",
        description: "Temps total consacré aux tâches ayant un ID Jira associé",
        calculation: "Σ(durée des sessions avec jiraTaskId défini)",
        interpretation:
          "Représente votre travail officiel et tracé. Important pour la facturation et le reporting.",
      },
      {
        name: "Temps Autres",
        description: "Temps consacré aux activités sans référence Jira",
        calculation: "Temps total - Temps Jira",
        interpretation:
          "Inclut les réunions, formations, administration. Normal mais à surveiller.",
      },
    ],
  },
  {
    id: "daily-activity",
    title: "Activité quotidienne",
    description:
      "Graphique en barres empilées montrant la distribution quotidienne du temps entre tâches Jira et autres activités.",
    purpose:
      "Identifier les patterns quotidiens, les jours les plus productifs, et l'évolution de votre répartition de travail.",
    interpretation:
      "Chaque barre représente un jour, avec la hauteur totale indiquant le volume de travail et les couleurs montrant la répartition Jira/Autres.",
    tips: [
      "Cherchez des patterns hebdomadaires dans votre productivité",
      "Identifiez les jours avec une faible activité pour comprendre les blocages",
      "Les jours avec beaucoup d'activité 'Autres' peuvent indiquer des journées de réunions",
      "Utilisez ces données pour optimiser votre planning hebdomadaire",
    ],
    metrics: [
      {
        name: "Volume quotidien",
        description:
          "Hauteur totale de chaque barre représentant le temps travaillé ce jour",
        calculation: "Σ(durée des sessions du jour)",
        interpretation:
          "Permet d'identifier vos jours les plus et moins productifs.",
      },
      {
        name: "Répartition quotidienne",
        description: "Proportion de chaque couleur dans la barre du jour",
        calculation: "Pourcentage Jira vs Autres pour chaque jour",
        interpretation:
          "Révèle les types de journées : focus technique vs. administrative.",
      },
    ],
  },
  {
    id: "projects",
    title: "Projets",
    description:
      "Analyse détaillée de la répartition du temps par projet, avec métriques de performance et efficacité par projet.",
    purpose:
      "Comprendre sur quels projets vous passez le plus de temps et évaluer l'efficacité de votre travail par projet.",
    interpretation:
      "Les graphiques montrent à la fois le volume absolu (temps total) et les métriques relatives (temps moyen par tâche) pour chaque projet.",
    tips: [
      "Identifiez les projets qui consomment le plus de temps",
      "Comparez le temps moyen par tâche entre projets pour détecter la complexité",
      "Utilisez ces données pour la planification et l'estimation",
      "Les projets avec de nombreuses petites tâches peuvent indiquer une bonne décomposition",
    ],
    metrics: [
      {
        name: "Temps par projet",
        description:
          "Temps total consacré à chaque projet identifié par sa clé Jira",
        calculation: "Σ(durée des sessions pour chaque projectKey)",
        interpretation:
          "Indique la priorité relative et l'effort investi dans chaque projet.",
      },
      {
        name: "Nombre de tâches",
        description: "Nombre de tâches distinctes travaillées par projet",
        calculation: "Nombre de jiraTaskId uniques par projet",
        interpretation:
          "Révèle la granularité du travail et le niveau de décomposition des projets.",
      },
      {
        name: "Temps moyen par tâche",
        description: "Durée moyenne consacrée à chaque tâche d'un projet",
        calculation: "Temps total projet ÷ Nombre de tâches",
        interpretation:
          "Indicateur de complexité. Des tâches plus longues peuvent signaler des sous-estimations.",
      },
    ],
  },
  {
    id: "productivity",
    title: "Productivité",
    description:
      "Tendances de productivité sur 7 jours avec analyse des heures travaillées, nombre de sessions et indicateurs d'efficacité.",
    purpose:
      "Suivre l'évolution de votre productivité et identifier les patterns de performance sur une semaine glissante.",
    interpretation:
      "Les lignes multiples permettent de corréler différentes métriques : volume de travail, fragmentation des sessions, et efficacité relative.",
    tips: [
      "Des pics d'heures avec peu de sessions indiquent une bonne concentration",
      "Beaucoup de sessions courtes peuvent signaler des interruptions fréquentes",
      "L'efficacité relative vous aide à identifier vos meilleurs jours",
      "Utilisez ces patterns pour optimiser votre organisation personnelle",
    ],
    metrics: [
      {
        name: "Heures travaillées",
        description: "Nombre d'heures de travail effectif par jour",
        calculation: "Temps total du jour converti en heures décimales",
        interpretation:
          "Indicateur de volume. Comparez avec vos objectifs quotidiens.",
      },
      {
        name: "Nombre de sessions",
        description: "Nombre de sessions de travail distinctes par jour",
        calculation: "Nombre d'entrées complétées par jour",
        interpretation:
          "Indicateur de fragmentation. Moins de sessions suggère plus de concentration.",
      },
      {
        name: "Efficacité relative",
        description: "Pourcentage d'efficacité par rapport à un objectif de 8h",
        calculation: "(Heures travaillées ÷ 8) × 100",
        interpretation:
          "Métrique relative pour comparer vos performances quotidiennes.",
      },
    ],
  },
  {
    id: "trends",
    title: "Tendances",
    description:
      "Graphiques d'évolution temporelle montrant les tendances de votre activité et la courbe de charge de travail.",
    purpose:
      "Analyser l'évolution temporelle de votre activité pour identifier les cycles et ajuster votre planning.",
    interpretation:
      "Les courbes lissées révèlent les tendances générales au-delà des variations quotidiennes, utiles pour la planification à moyen terme.",
    tips: [
      "Les tendances montantes indiquent une charge croissante",
      "Les patterns cycliques peuvent révéler des rythmes hebdomadaires",
      "Utilisez ces données pour anticiper les périodes de surcharge",
      "Les creux peuvent indiquer des périodes disponibles pour de nouveaux projets",
    ],
    metrics: [
      {
        name: "Tendance de charge",
        description: "Évolution du volume de travail quotidien",
        calculation: "Lissage des totaux quotidiens sur une période glissante",
        interpretation:
          "Indique si votre charge de travail augmente, diminue ou reste stable.",
      },
      {
        name: "Régularité",
        description: "Consistance de votre activité quotidienne",
        calculation: "Écart-type des volumes quotidiens",
        interpretation:
          "Une faible variance indique un rythme de travail régulier.",
      },
    ],
  },
];

/**
 * Documentation des filtres temporels
 */
export const timeRangeDocumentation = {
  today: {
    description: "Affiche uniquement les données de la journée actuelle",
    usage: "Idéal pour un suivi quotidien et l'ajustement en temps réel",
    limitations: "Données limitées, peut ne pas révéler de patterns",
  },
  week: {
    description: "Affiche les données des 7 derniers jours",
    usage:
      "Équilibre optimal entre détail et vue d'ensemble pour le suivi hebdomadaire",
    limitations: "Peut masquer les tendances à plus long terme",
  },
  month: {
    description: "Affiche les données des 30 derniers jours",
    usage:
      "Idéal pour identifier les cycles mensuels et évaluer les performances périodiques",
    limitations: "Peut lisser les variations importantes à court terme",
  },
  quarter: {
    description: "Affiche les données des 3 derniers mois",
    usage:
      "Vue stratégique pour l'évaluation trimestrielle et la planification",
    limitations: "Perte de granularité, masque les détails quotidiens",
  },
};

/**
 * Conseils d'interprétation des graphiques
 */
export const chartInterpretationGuide = {
  barCharts: {
    title: "Graphiques en barres",
    description: "Comparaison de volumes entre catégories ou périodes",
    howToRead: [
      "La hauteur des barres représente la valeur absolue",
      "Comparez les hauteurs pour identifier les différences",
      "Les barres empilées montrent la composition de chaque total",
      "Survolez pour voir les valeurs exactes",
    ],
  },
  lineCharts: {
    title: "Graphiques en ligne",
    description: "Évolution temporelle et tendances",
    howToRead: [
      "L'axe horizontal représente le temps",
      "L'axe vertical représente la valeur mesurée",
      "Les pentes montrent la direction et la vitesse du changement",
      "Les pics et creux révèlent les variations importantes",
    ],
  },
  progressBars: {
    title: "Barres de progression",
    description: "Répartition proportionnelle entre catégories",
    howToRead: [
      "La longueur représente le pourcentage relatif",
      "Les couleurs distinguent les catégories",
      "Permet de comparer rapidement les proportions",
      "Plus intuitif qu'un graphique en secteurs pour les pourcentages",
    ],
  },
};

/**
 * Glossaire des termes techniques
 */
export const glossary = {
  session:
    "Une période de travail continue avec un début et une fin clairement définis",
  jiraTask:
    "Une tâche référencée dans le système Jira avec un identifiant unique",
  duration:
    "Temps écoulé entre le début et la fin d'une session, en millisecondes",
  efficiency:
    "Ratio entre le temps travaillé et un objectif de référence (généralement 8h)",
  projectKey:
    "Identifiant court du projet dans Jira (ex: 'PROJ', 'DEV', 'MAINT')",
  timeEntry:
    "Enregistrement d'une session de travail avec toutes ses métadonnées",
  productivity:
    "Mesure de l'efficacité basée sur le volume et la qualité du travail accompli",
};

/**
 * FAQ pour les utilisateurs
 */
export const faq = [
  {
    question: "Pourquoi mes données ne s'affichent pas ?",
    answer:
      "Assurez-vous d'avoir enregistré des sessions de travail dans la période sélectionnée. Les graphiques ne s'affichent que s'il y a des données à visualiser.",
  },
  {
    question: "Comment interpréter un pourcentage Jira élevé ?",
    answer:
      "Un pourcentage élevé (>80%) indique que la plupart de votre temps est consacré à des tâches officielles. C'est généralement positif pour la traçabilité.",
  },
  {
    question: "Que signifie une efficacité supérieure à 100% ?",
    answer:
      "Cela indique que vous avez travaillé plus que l'objectif de référence (8h). C'est un indicateur de surcharge éventuelle.",
  },
  {
    question: "Pourquoi certains projets n'apparaissent pas ?",
    answer:
      "Seuls les projets avec des tâches Jira associées sont affichés. Le travail sans référence Jira apparaît dans la catégorie 'Autres'.",
  },
  {
    question: "Comment utiliser ces données pour améliorer ma productivité ?",
    answer:
      "Identifiez vos patterns optimaux (jours/heures productifs), équilibrez Jira vs Autres selon vos objectifs, et ajustez votre planning basé sur les tendances.",
  },
];
