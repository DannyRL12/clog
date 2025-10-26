import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Chrome,
  Github,
  AlertCircle,
  CheckCircle,
  Zap,
  Shield,
  BarChart3,
} from "lucide-react";
import { showErrorAlert, showSuccessAlert } from "@/lib/alerts";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, login: authLogin } = useAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authLogin(formData.email, formData.password);
      // Navigation will be handled by the useEffect hook above
      // Show success message after navigation
      setTimeout(() => {
        showSuccessAlert("Connexion réussie", "Bienvenue dans Chronolog !");
      }, 100);
    } catch (error) {
      showErrorAlert("Erreur de connexion", "Email ou mot de passe incorrect.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    showSuccessAlert(
      "Bientôt disponible",
      `La connexion via ${provider} sera disponible prochainement.`,
    );
  };

  const fillDemoCredentials = () => {
    setFormData({
      email: "demo@chronolog.com",
      password: "demo123",
      rememberMe: true,
    });
    showSuccessAlert(
      "Identifiants de démo",
      "Vous pouvez maintenant vous connecter avec le compte de démonstration.",
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

      {/* Main Content */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="space-y-8 text-center lg:text-left">
          {/* Logo & Title */}
          <div className="space-y-4">
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Clock className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Chronolog Pro
              </h1>
            </div>
            <p className="text-xl text-gray-600 max-w-md mx-auto lg:mx-0">
              La solution ultime de gestion du temps pour les équipes modernes
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 justify-center lg:justify-start">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">
                  Suivi en temps réel
                </h3>
                <p className="text-sm text-gray-600">
                  Chronométrage précis avec pause/reprise
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center lg:justify-start">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">
                  Intégration Jira
                </h3>
                <p className="text-sm text-gray-600">
                  Synchronisation automatique avec vos tâches
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center lg:justify-start">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900">
                  Analytics avancés
                </h3>
                <p className="text-sm text-gray-600">
                  Rapports détaillés et insights de productivité
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto lg:mx-0">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">10K+</div>
              <div className="text-xs text-gray-500">Utilisateurs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">99.9%</div>
              <div className="text-xs text-gray-500">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">24/7</div>
              <div className="text-xs text-gray-500">Support</div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-2xl font-bold">Connexion</CardTitle>
              <p className="text-gray-600">Accédez à votre espace Chronolog</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Demo Banner */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-amber-900 text-sm">
                      Version de démonstration
                    </h4>
                    <p className="text-xs text-amber-700 mt-1">
                      Explorez toutes les fonctionnalités sans inscription
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fillDemoCredentials}
                        className="text-xs border-amber-300 text-amber-700 hover:bg-amber-100"
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Remplir identifiants
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          authLogin("demo@chronolog.com", "demo123");
                          authLogin("demo@timetracker.com", "demo123")
                            .then(() => {
                              navigate("/", { replace: true });
                            })
                            .catch(() => {
                              showErrorAlert("Erreur", "Problème de connexion");
                            });
                        }}
                        className="text-xs bg-amber-600 text-white hover:bg-amber-700"
                      >
                        Accès direct
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="votre.email@entreprise.com"
                      value={formData.email}
                      onChange={(e) =>
                        handleInputChange("email", e.target.value)
                      }
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) =>
                        handleInputChange("password", e.target.value)
                      }
                      className="pl-10 pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="remember"
                      checked={formData.rememberMe}
                      onCheckedChange={(checked) =>
                        handleInputChange("rememberMe", checked)
                      }
                    />
                    <Label htmlFor="remember" className="text-sm">
                      Se souvenir de moi
                    </Label>
                  </div>
                  <Button variant="link" className="text-sm p-0 h-auto">
                    Mot de passe oublié ?
                  </Button>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Connexion...
                    </div>
                  ) : (
                    "Se connecter"
                  )}
                </Button>
              </form>

              {/* Divider */}
              <div className="relative">
                <Separator />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-gray-500">
                  ou continuer avec
                </span>
              </div>

              {/* Social Login */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleSocialLogin("Google")}
                  className="gap-2"
                >
                  <Chrome className="w-4 h-4" />
                  Google
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSocialLogin("GitHub")}
                  className="gap-2"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </Button>
              </div>

              {/* Sign Up Link */}
              <div className="text-center text-sm">
                <span className="text-gray-600">Pas encore de compte ? </span>
                <Button variant="link" className="p-0 h-auto font-semibold">
                  Créer un compte
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <div className="mt-6 text-center">
            <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
              <span>© 2024 Chronolog Pro</span>
              <span>•</span>
              <Button variant="link" className="text-xs p-0 h-auto">
                Confidentialité
              </Button>
              <span>•</span>
              <Button variant="link" className="text-xs p-0 h-auto">
                Conditions
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
