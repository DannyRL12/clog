/**
 * LanguageContext - Contexte pour la gestion multilingue de l'application
 *
 * Ce contexte permet de gérer la langue de l'interface utilisateur avec:
 * - Persistance de la langue sélectionnée dans le localStorage
 * - Support pour français, anglais et espagnol
 * - Traductions automatiques des textes de l'interface
 * - Changement de langue en temps réel
 */

import React, { createContext, useContext, useState, useEffect } from "react";

// Types pour les langues supportées
export type Language = "fr" | "en" | "es";

// Interface pour les traductions
interface Translations {
  // Navigation principale
  timeTracking: string;
  planner: string;
  achats: string;
  history: string;
  reports: string;
  manager: string;
  settings: string;

  // Dashboard
  dashboard: string;
  startSession: string;
  pauseSession: string;
  resumeSession: string;
  stopSession: string;
  addNote: string;
  selectJiraTask: string;

  // Stats
  todayTotal: string;
  weekTotal: string;
  monthTotal: string;
  currentSession: string;
  totalSessions: string;
  averageSession: string;

  // Reports
  reportsAnalytics: string;
  analyzeProductivityData: string;
  totalTime: string;
  sessions: string;
  jiraTasks: string;
  overview: string;
  projects: string;
  productivity: string;
  trends: string;

  // Settings
  settingsTitle: string;
  configureExperience: string;
  profile: string;
  notifications: string;
  jira: string;
  preferences: string;
  work: string;
  save: string;

  // Messages d'action
  logout: string;
  login: string;
  export: string;
  test: string;
  pause: string;
  resume: string;
  stop: string;

  // Formats de temps
  hours: string;
  minutes: string;
  seconds: string;

  // Dashboard et interface
  refresh: string;
  today: string;
  thisWeek: string;
  thisMonth: string;
  noSessionsYet: string;
  recentSessions: string;
  editSession: string;
  deleteSession: string;

  // Labels et options
  optional: string;
  required: string;
  selectTask: string;
  selectCategory: string;
}

// Dictionnaire des traductions
const translations: Record<Language, Translations> = {
  fr: {
    // Navigation principale
    timeTracking: "Temps de travail",
    planner: "Planificateur",
    achats: "Achats",
    history: "Historique",
    reports: "Rapports",
    manager: "Gestion équipe",
    settings: "Paramètres",

    // Dashboard
    dashboard: "Tableau de bord",
    startSession: "Démarrer une session",
    pauseSession: "Mettre en pause",
    resumeSession: "Reprendre",
    stopSession: "Arrêter",
    addNote: "Ajouter une note",
    selectJiraTask: "Sélectionner une tâche Jira",

    // Stats
    todayTotal: "Total aujourd'hui",
    weekTotal: "Total semaine",
    monthTotal: "Total mois",
    currentSession: "Session actuelle",
    totalSessions: "Sessions totales",
    averageSession: "Session moyenne",

    // Reports
    reportsAnalytics: "Rapports & Analytics",
    analyzeProductivityData:
      "Analysez vos données de productivité en profondeur",
    totalTime: "Temps total",
    sessions: "Sessions",
    jiraTasks: "Tâches Jira",
    overview: "Vue d'ensemble",
    projects: "Projets",
    productivity: "Productivité",
    trends: "Tendances",

    // Settings
    settingsTitle: "Paramètres",
    configureExperience: "Configurez votre expérience Chronolog",
    profile: "Profil",
    notifications: "Notifications",
    jira: "Jira",
    preferences: "Préférences",
    work: "Travail",
    save: "Sauvegarder",

    // Messages d'action
    logout: "Déconnexion",
    login: "Connexion",
    export: "Exporter",
    test: "Tester",
    pause: "Pause",
    resume: "Reprendre",
    stop: "Arrêter",

    // Formats de temps
    hours: "heures",
    minutes: "minutes",
    seconds: "secondes",

    // Dashboard et interface
    refresh: "Actualiser",
    today: "Aujourd'hui",
    thisWeek: "Cette semaine",
    thisMonth: "Ce mois",
    noSessionsYet: "Aucune session aujourd'hui",
    recentSessions: "Sessions récentes",
    editSession: "Modifier la session",
    deleteSession: "Supprimer la session",

    // Labels et options
    optional: "optionnel",
    required: "requis",
    selectTask: "Sélectionner une tâche...",
    selectCategory: "Sélectionner une catégorie...",
  },

  en: {
    // Navigation principale
    timeTracking: "Time Tracking",
    planner: "Planner",
    achats: "Expenses",
    history: "History",
    reports: "Reports",
    manager: "Team Management",
    settings: "Settings",

    // Dashboard
    dashboard: "Dashboard",
    startSession: "Start Session",
    pauseSession: "Pause",
    resumeSession: "Resume",
    stopSession: "Stop",
    addNote: "Add Note",
    selectJiraTask: "Select Jira Task",

    // Stats
    todayTotal: "Today Total",
    weekTotal: "Week Total",
    monthTotal: "Month Total",
    currentSession: "Current Session",
    totalSessions: "Total Sessions",
    averageSession: "Average Session",

    // Reports
    reportsAnalytics: "Reports & Analytics",
    analyzeProductivityData: "Analyze your productivity data in depth",
    totalTime: "Total Time",
    sessions: "Sessions",
    jiraTasks: "Jira Tasks",
    overview: "Overview",
    projects: "Projects",
    productivity: "Productivity",
    trends: "Trends",

    // Settings
    settingsTitle: "Settings",
    configureExperience: "Configure your Chronolog experience",
    profile: "Profile",
    notifications: "Notifications",
    jira: "Jira",
    preferences: "Preferences",
    work: "Work",
    save: "Save",

    // Messages d'action
    logout: "Logout",
    login: "Login",
    export: "Export",
    test: "Test",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",

    // Formats de temps
    hours: "hours",
    minutes: "minutes",
    seconds: "seconds",

    // Dashboard et interface
    refresh: "Refresh",
    today: "Today",
    thisWeek: "This Week",
    thisMonth: "This Month",
    noSessionsYet: "No sessions today",
    recentSessions: "Recent Sessions",
    editSession: "Edit Session",
    deleteSession: "Delete Session",

    // Labels et options
    optional: "optional",
    required: "required",
    selectTask: "Select a task...",
    selectCategory: "Select a category...",
  },

  es: {
    // Navigation principale
    timeTracking: "Tiempo de Trabajo",
    planner: "Planificador",
    achats: "Gastos",
    history: "Historial",
    reports: "Informes",
    manager: "Gestión de Equipo",
    settings: "Configuración",

    // Dashboard
    dashboard: "Panel de Control",
    startSession: "Iniciar Sesión",
    pauseSession: "Pausar",
    resumeSession: "Reanudar",
    stopSession: "Detener",
    addNote: "Agregar Nota",
    selectJiraTask: "Seleccionar Tarea Jira",

    // Stats
    todayTotal: "Total de Hoy",
    weekTotal: "Total Semanal",
    monthTotal: "Total Mensual",
    currentSession: "Sesión Actual",
    totalSessions: "Sesiones Totales",
    averageSession: "Sesión Promedio",

    // Reports
    reportsAnalytics: "Informes y Análisis",
    analyzeProductivityData:
      "Analiza tus datos de productividad en profundidad",
    totalTime: "Tiempo Total",
    sessions: "Sesiones",
    jiraTasks: "Tareas Jira",
    overview: "Resumen",
    projects: "Proyectos",
    productivity: "Productividad",
    trends: "Tendencias",

    // Settings
    settingsTitle: "Configuración",
    configureExperience: "Configure su experiencia Chronolog",
    profile: "Perfil",
    notifications: "Notificaciones",
    jira: "Jira",
    preferences: "Preferencias",
    work: "Trabajo",
    save: "Guardar",

    // Messages d'action
    logout: "Cerrar Sesión",
    login: "Iniciar Sesión",
    export: "Exportar",
    test: "Probar",
    pause: "Pausar",
    resume: "Reanudar",
    stop: "Detener",

    // Formats de temps
    hours: "horas",
    minutes: "minutos",
    seconds: "segundos",

    // Dashboard et interface
    refresh: "Actualizar",
    today: "Hoy",
    thisWeek: "Esta Semana",
    thisMonth: "Este Mes",
    noSessionsYet: "No hay sesiones hoy",
    recentSessions: "Sesiones Recientes",
    editSession: "Editar Sesión",
    deleteSession: "Eliminar Sesión",

    // Labels et options
    optional: "opcional",
    required: "requerido",
    selectTask: "Seleccionar una tarea...",
    selectCategory: "Seleccionar una categoría...",
  },
};

interface LanguageContextValue {
  language: Language;
  translations: Translations;
  changeLanguage: (language: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

/**
 * Provider pour la gestion de la langue
 * Fournit les traductions et permet de changer la langue de l'application
 */
export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
}) => {
  const [language, setLanguage] = useState<Language>("fr");

  // Charger la langue depuis le localStorage au démarrage
  useEffect(() => {
    const storedLanguage = localStorage.getItem(
      "chronolog-language",
    ) as Language;
    if (storedLanguage && ["fr", "en", "es"].includes(storedLanguage)) {
      setLanguage(storedLanguage);
    }
  }, []);

  /**
   * Changer la langue de l'application
   * @param newLanguage - Nouvelle langue à appliquer
   */
  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
    localStorage.setItem("chronolog-language", newLanguage);
  };

  /**
   * Fonction de traduction simplifiée
   * @param key - Clé de traduction
   * @returns - Texte traduit dans la langue active
   */
  const t = (key: keyof Translations): string => {
    return translations[language][key] || key;
  };

  const value: LanguageContextValue = {
    language,
    translations: translations[language],
    changeLanguage,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};
