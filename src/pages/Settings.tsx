import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Bell,
  Shield,
  Palette,
  Clock,
  Save,
  Eye,
  EyeOff,
  TestTube,
  Globe,
  Smartphone,
  Mail,
  AlertCircle,
  CheckCircle,
  Zap,
  Plus,
  Trash2,
  Tag,
} from "lucide-react";
import { showSuccessAlert, showErrorAlert } from "@/lib/alerts";
import { mockUser } from "@/lib/auth";
import { useTaskCategories, predefinedColors } from "@/lib/taskCategories";

interface SettingsState {
  // Profile
  name: string;
  email: string;
  avatar: string;
  timezone: string;

  // Notifications
  emailNotifications: boolean;
  desktopNotifications: boolean;
  breakReminders: boolean;
  dailyReports: boolean;
  weeklyDigest: boolean;

  // Jira Integration
  jiraUrl: string;
  jiraUsername: string;
  jiraToken: string;
  autoSync: boolean;

  // Preferences
  darkMode: boolean;
  language: string;
  timeFormat: "12h" | "24h";
  dateFormat: string;
  autoStart: boolean;

  // Work Settings
  workingHours: {
    start: string;
    end: string;
  };
  breakDuration: number;
  targetHours: number;
}

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, changeLanguage, t } = useLanguage();
  const {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    validateCategory,
  } = useTaskCategories();
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "profile",
  );
  const [newCategory, setNewCategory] = useState({
    name: "",
    color: predefinedColors[0],
    description: "",
  });

  // Gérer le changement d'onglet via l'URL
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (
      tab &&
      [
        "profile",
        "notifications",
        "jira",
        "preferences",
        "categories",
        "work",
      ].includes(tab)
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const [settings, setSettings] = useState<SettingsState>({
    // Profile
    name: mockUser.name,
    email: mockUser.email,
    avatar: "",
    timezone: "Europe/Paris",

    // Notifications
    emailNotifications: true,
    desktopNotifications: true,
    breakReminders: true,
    dailyReports: false,
    weeklyDigest: true,

    // Jira Integration
    jiraUrl: "",
    jiraUsername: "",
    jiraToken: "",
    autoSync: false,

    // Preferences
    darkMode: false,
    language: language,
    timeFormat: "24h",
    dateFormat: "DD/MM/YYYY",
    autoStart: false,

    // Work Settings
    workingHours: {
      start: "09:00",
      end: "17:00",
    },
    breakDuration: 15,
    targetHours: 8,
  });

  const [showJiraToken, setShowJiraToken] = useState(false);
  const [testingJiraConnection, setTestingJiraConnection] = useState(false);
  const [jiraStatus, setJiraStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );

  const updateSetting = (key: keyof SettingsState, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));

    // Si on change la langue, mettre à jour le contexte
    if (key === "language") {
      changeLanguage(value);
    }
  };

  const updateNestedSetting = (
    parent: keyof SettingsState,
    key: string,
    value: any,
  ) => {
    setSettings((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] as any),
        [key]: value,
      },
    }));
  };

  const saveSettings = async () => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      localStorage.setItem("chronolog-settings", JSON.stringify(settings));
      showSuccessAlert(
        "Paramètres sauvegardés",
        "Vos paramètres ont été mis à jour avec succès.",
      );
    } catch (error) {
      showErrorAlert("Erreur", "Impossible de sauvegarder les paramètres.");
    }
  };

  const testJiraConnection = async () => {
    if (!settings.jiraUrl || !settings.jiraUsername || !settings.jiraToken) {
      showErrorAlert(
        "Informations manquantes",
        "Veuillez remplir tous les champs Jira.",
      );
      return;
    }

    setTestingJiraConnection(true);
    setJiraStatus("idle");

    try {
      // Simulate API test
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Random success/failure for demo
      const success = Math.random() > 0.3;

      if (success) {
        setJiraStatus("success");
        showSuccessAlert(
          "Connexion réussie",
          "La connexion à Jira a été établie avec succès.",
        );
      } else {
        setJiraStatus("error");
        showErrorAlert(
          "Échec de connexion",
          "Impossible de se connecter à Jira. Vérifiez vos paramètres.",
        );
      }
    } catch (error) {
      setJiraStatus("error");
      showErrorAlert(
        "Erreur",
        "Une erreur est survenue lors du test de connexion.",
      );
    } finally {
      setTestingJiraConnection(false);
    }
  };

  const toggleDarkMode = (enabled: boolean) => {
    updateSetting("darkMode", enabled);

    // Appliquer immédiatement le mode sombre
    if (enabled) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("chronolog-dark-mode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("chronolog-dark-mode", "false");
    }
  };

  // Charger le mode sombre au démarrage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("chronolog-dark-mode");
    if (savedDarkMode === "true") {
      document.documentElement.classList.add("dark");
      updateSetting("darkMode", true);
    } else if (savedDarkMode === "false") {
      document.documentElement.classList.remove("dark");
      updateSetting("darkMode", false);
    }
  }, []);

  const handleAddCategory = async () => {
    const errors = validateCategory(newCategory);
    if (errors.length > 0) {
      showErrorAlert("Erreur de validation", errors.join(", "));
      return;
    }

    try {
      addCategory(newCategory);
      setNewCategory({
        name: "",
        color: predefinedColors[0],
        description: "",
      });
      showSuccessAlert(
        "Catégorie ajoutée",
        `La catégorie "${newCategory.name}" a été créée avec succès.`,
      );
    } catch (error) {
      showErrorAlert("Erreur", "Impossible de créer la catégorie.");
    }
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        showSuccessAlert(
          "Notifications activées",
          "Vous recevrez maintenant des notifications de bureau.",
        );
      }
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
            <p className="text-gray-600 mt-1">
              Configurez votre expérience Chronolog
            </p>
          </div>
          <Button onClick={saveSettings} className="gap-2">
            <Save className="w-4 h-4" />
            Sauvegarder
          </Button>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="jira">Jira</TabsTrigger>
            <TabsTrigger value="preferences">Préférences</TabsTrigger>
            <TabsTrigger value="categories">Catégories</TabsTrigger>
            <TabsTrigger value="work">Travail</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Avatar Section */}
                <div className="flex items-center gap-6">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={settings.avatar} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {settings.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <Label htmlFor="avatar">Photo de profil</Label>
                    <Input
                      id="avatar"
                      type="url"
                      placeholder="URL de votre photo"
                      value={settings.avatar}
                      onChange={(e) => updateSetting("avatar", e.target.value)}
                    />
                    <p className="text-sm text-gray-500">
                      Entrez l'URL d'une image ou uploadez-en une
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet</Label>
                    <Input
                      id="name"
                      value={settings.name}
                      onChange={(e) => updateSetting("name", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Adresse email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={settings.email}
                      onChange={(e) => updateSetting("email", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timezone">Fuseau horaire</Label>
                    <Select
                      value={settings.timezone}
                      onValueChange={(value) =>
                        updateSetting("timezone", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Europe/Paris">
                          Europe/Paris (GMT+1)
                        </SelectItem>
                        <SelectItem value="Europe/London">
                          Europe/London (GMT+0)
                        </SelectItem>
                        <SelectItem value="America/New_York">
                          America/New_York (GMT-5)
                        </SelectItem>
                        <SelectItem value="America/Los_Angeles">
                          America/Los_Angeles (GMT-8)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Préférences de notification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifications par email</Label>
                      <p className="text-sm text-gray-500">
                        Recevoir des résumés par email
                      </p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) =>
                        updateSetting("emailNotifications", checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Notifications de bureau</Label>
                      <p className="text-sm text-gray-500">
                        Alertes système pour les rappels
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={settings.desktopNotifications}
                        onCheckedChange={(checked) => {
                          updateSetting("desktopNotifications", checked);
                          if (checked) {
                            requestNotificationPermission();
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={requestNotificationPermission}
                        className="text-xs"
                      >
                        Autoriser
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Rappels de pause</Label>
                      <p className="text-sm text-gray-500">
                        Suggestions pour prendre des pauses
                      </p>
                    </div>
                    <Switch
                      checked={settings.breakReminders}
                      onCheckedChange={(checked) =>
                        updateSetting("breakReminders", checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Rapports quotidiens</Label>
                      <p className="text-sm text-gray-500">
                        Résumé quotidien de votre activité
                      </p>
                    </div>
                    <Switch
                      checked={settings.dailyReports}
                      onCheckedChange={(checked) =>
                        updateSetting("dailyReports", checked)
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Digest hebdomadaire</Label>
                      <p className="text-sm text-gray-500">
                        Rapport hebdomadaire de productivité
                      </p>
                    </div>
                    <Switch
                      checked={settings.weeklyDigest}
                      onCheckedChange={(checked) =>
                        updateSetting("weeklyDigest", checked)
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Jira Tab */}
          <TabsContent value="jira" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Intégration Jira
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">
                        Configuration Jira
                      </h4>
                      <p className="text-sm text-blue-700 mt-1">
                        Connectez votre instance Jira pour importer vos tâches
                        et synchroniser votre temps automatiquement.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="jiraUrl">URL de votre instance Jira</Label>
                    <Input
                      id="jiraUrl"
                      placeholder="https://votre-entreprise.atlassian.net"
                      value={settings.jiraUrl}
                      onChange={(e) => updateSetting("jiraUrl", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jiraUsername">Nom d'utilisateur</Label>
                    <Input
                      id="jiraUsername"
                      placeholder="votre.email@entreprise.com"
                      value={settings.jiraUsername}
                      onChange={(e) =>
                        updateSetting("jiraUsername", e.target.value)
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jiraToken">Token API</Label>
                    <div className="flex gap-2">
                      <Input
                        id="jiraToken"
                        type={showJiraToken ? "text" : "password"}
                        placeholder="Votre token API Jira"
                        value={settings.jiraToken}
                        onChange={(e) =>
                          updateSetting("jiraToken", e.target.value)
                        }
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowJiraToken(!showJiraToken)}
                      >
                        {showJiraToken ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Synchronisation automatique</Label>
                      <p className="text-sm text-gray-500">
                        Synchroniser les heures avec Jira automatiquement
                      </p>
                    </div>
                    <Switch
                      checked={settings.autoSync}
                      onCheckedChange={(checked) =>
                        updateSetting("autoSync", checked)
                      }
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={testJiraConnection}
                      disabled={testingJiraConnection}
                      className="gap-2"
                    >
                      <TestTube className="w-4 h-4" />
                      {testingJiraConnection
                        ? "Test en cours..."
                        : "Tester la connexion"}
                    </Button>

                    {jiraStatus === "success" && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Connexion OK</span>
                      </div>
                    )}

                    {jiraStatus === "error" && (
                      <div className="flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm">Échec</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Préférences d'affichage
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Mode sombre</Label>
                      <p className="text-sm text-gray-500">
                        Utiliser le thème sombre de l'interface
                      </p>
                    </div>
                    <Switch
                      checked={settings.darkMode}
                      onCheckedChange={toggleDarkMode}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Langue et formats
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Langue de l'interface</Label>
                      <Select
                        value={settings.language}
                        onValueChange={(value) =>
                          updateSetting("language", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fr">Français</SelectItem>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="es">Español</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Format d'heure</Label>
                      <Select
                        value={settings.timeFormat}
                        onValueChange={(value) =>
                          updateSetting("timeFormat", value as "12h" | "24h")
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="24h">24 heures (14:30)</SelectItem>
                          <SelectItem value="12h">
                            12 heures (2:30 PM)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Format de date</Label>
                      <Select
                        value={settings.dateFormat}
                        onValueChange={(value) =>
                          updateSetting("dateFormat", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Comportement de l'application
                  </h3>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Démarrage automatique</Label>
                      <p className="text-sm text-gray-500">
                        Lancer Chronolog au démarrage du système
                      </p>
                    </div>
                    <Switch
                      checked={settings.autoStart}
                      onCheckedChange={(checked) =>
                        updateSetting("autoStart", checked)
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  Catégories de tâches
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">
                        Organisez votre travail
                      </h4>
                      <p className="text-sm text-blue-700 mt-1">
                        Créez des catégories pour classifier vos tâches et mieux
                        analyser votre temps.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Existing categories */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Catégories existantes</h3>
                  <div className="grid gap-3">
                    {getCategories().map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: category.color }}
                          />
                          <div>
                            <p className="font-medium">{category.name}</p>
                            {category.description && (
                              <p className="text-sm text-gray-500">
                                {category.description}
                              </p>
                            )}
                          </div>
                        </div>
                        {!category.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteCategory(category.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Add new category */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Ajouter une catégorie</h3>
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label>Nom de la catégorie</Label>
                      <Input
                        placeholder="Ex: Marketing, Formation..."
                        value={newCategory.name}
                        onChange={(e) =>
                          setNewCategory((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Couleur</Label>
                      <div className="flex gap-2 flex-wrap">
                        {predefinedColors.map((color) => (
                          <button
                            key={color}
                            type="button"
                            className={`w-8 h-8 rounded-full border-2 ${
                              newCategory.color === color
                                ? "border-gray-800"
                                : "border-gray-300"
                            }`}
                            style={{ backgroundColor: color }}
                            onClick={() =>
                              setNewCategory((prev) => ({ ...prev, color }))
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description (optionnelle)</Label>
                      <Textarea
                        placeholder="Description de la catégorie..."
                        value={newCategory.description}
                        onChange={(e) =>
                          setNewCategory((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <Button
                      onClick={handleAddCategory}
                      disabled={!newCategory.name.trim()}
                      className="gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter la catégorie
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Work Tab */}
          <TabsContent value="work" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Paramètres de travail
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Working Hours */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Heures de travail</h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Début de journée</Label>
                      <Input
                        type="time"
                        value={settings.workingHours.start}
                        onChange={(e) =>
                          updateNestedSetting(
                            "workingHours",
                            "start",
                            e.target.value,
                          )
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Fin de journée</Label>
                      <Input
                        type="time"
                        value={settings.workingHours.end}
                        onChange={(e) =>
                          updateNestedSetting(
                            "workingHours",
                            "end",
                            e.target.value,
                          )
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Objectif quotidien (heures)</Label>
                      <Input
                        type="number"
                        min="1"
                        max="24"
                        value={settings.targetHours}
                        onChange={(e) =>
                          updateSetting("targetHours", parseInt(e.target.value))
                        }
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Break Settings */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Pauses</h3>

                  <div className="space-y-2">
                    <Label>Durée de pause recommandée (minutes)</Label>
                    <Input
                      type="number"
                      min="5"
                      max="60"
                      value={settings.breakDuration}
                      onChange={(e) =>
                        updateSetting("breakDuration", parseInt(e.target.value))
                      }
                    />
                    <p className="text-sm text-gray-500">
                      Durée suggérée pour vos pauses entre les sessions de
                      travail
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Quick Stats */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium mb-3">Résumé de vos paramètres</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Journée de travail:</span>
                      <p className="font-medium">
                        {settings.workingHours.start} -{" "}
                        {settings.workingHours.end}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Objectif quotidien:</span>
                      <p className="font-medium">{settings.targetHours}h</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Pauses:</span>
                      <p className="font-medium">
                        {settings.breakDuration} minutes
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
