# Guide d'Intégration Base de Données - Chronolog Pro

## 🚀 Migration du localStorage vers une vraie base de données

Ce guide explique comment passer du stockage local actuel vers une base de données SQL complète pour votre application Chronolog Pro.

## 📋 Structure Actuelle vs Future

### Actuellement (localStorage)

```javascript
// Stockage dans le navigateur
localStorage.setItem("chronolog-entries", JSON.stringify(entries));
localStorage.setItem("chronolog-auth", JSON.stringify(authData));
localStorage.setItem("chronolog-settings", JSON.stringify(settings));
```

### Future (Base de données SQL)

```sql
-- Tables structurées avec relations
time_sessions, users, task_categories, jira_tasks, etc.
```

## 🔧 Étapes d'Implémentation

### 1. Choisir votre Stack Backend

#### Option A: Node.js + Express + MySQL

```bash
npm install express mysql2 bcryptjs jsonwebtoken
npm install cors helmet express-rate-limit
npm install @types/express @types/bcryptjs @types/jsonwebtoken
```

#### Option B: Next.js + API Routes + PostgreSQL

```bash
npm install next @next/font
npm install pg prisma @prisma/client
npm install bcryptjs jsonwebtoken
```

#### Option C: PHP + Laravel + MySQL (si vous préférez PHP)

```bash
composer create-project laravel/laravel chronolog-api
composer require tymon/jwt-auth
```

### 2. Configuration de la Base de Données

1. **Créer la base de données**

```sql
CREATE DATABASE chronolog_pro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. **Exécuter le script SQL**

```bash
mysql -u root -p chronolog_pro < src/lib/database.sql
```

3. **Variables d'environnement**

```env
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=chronolog_pro
DB_USERNAME=your_username
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-jwt-key
```

### 3. Créer l'API Backend

#### Structure des dossiers recommandée

```
chronolog-api/
├── controllers/
│   ├── AuthController.js
│   ├── SessionController.js
│   ├── CategoryController.js
│   └── ReportController.js
├── middleware/
│   ├── auth.js
│   └── validation.js
├── models/
│   ├── User.js
│   ├── TimeSession.js
│   └── Category.js
├── routes/
│   ├── auth.js
│   ├── sessions.js
│   └── reports.js
└── utils/
    ├── database.js
    └── helpers.js
```

#### Exemple d'API Controller (Node.js)

```javascript
// controllers/SessionController.js
const mysql = require("mysql2/promise");

class SessionController {
  async createSession(req, res) {
    const { jiraTaskId, categoryId, note } = req.body;
    const userId = req.user.id;

    try {
      const connection = await mysql.createConnection(process.env.DATABASE_URL);

      // Terminer les sessions actives
      await connection.execute(
        'UPDATE time_sessions SET status = "completed", end_time = NOW(), duration_ms = TIMESTAMPDIFF(MICROSECOND, start_time, NOW()) / 1000 WHERE user_id = ? AND status IN ("active", "paused")',
        [userId],
      );

      // Créer nouvelle session
      const sessionId = crypto.randomUUID();
      await connection.execute(
        "INSERT INTO time_sessions (id, user_id, start_time, jira_task_id, category_id, note) VALUES (?, ?, NOW(), ?, ?, ?)",
        [sessionId, userId, jiraTaskId, categoryId, note],
      );

      res.json({ success: true, sessionId });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getUserSessions(req, res) {
    const userId = req.user.id;
    const { date, limit = 50 } = req.query;

    try {
      const connection = await mysql.createConnection(process.env.DATABASE_URL);

      let query = `
                SELECT 
                    s.id, s.start_time, s.end_time, s.duration_ms, s.note, s.status,
                    jt.task_key as jira_key, jt.summary as jira_summary,
                    tc.name as category_name, tc.color as category_color
                FROM time_sessions s
                LEFT JOIN jira_tasks jt ON s.jira_task_id = jt.id
                LEFT JOIN task_categories tc ON s.category_id = tc.id
                WHERE s.user_id = ?
            `;

      const params = [userId];

      if (date) {
        query += " AND DATE(s.start_time) = ?";
        params.push(date);
      }

      query += " ORDER BY s.start_time DESC LIMIT ?";
      params.push(parseInt(limit));

      const [rows] = await connection.execute(query, params);
      res.json(rows);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new SessionController();
```

### 4. Modifier le Frontend pour utiliser l'API

#### Créer un service API

```typescript
// src/services/api.ts
class ApiService {
  private baseURL =
    process.env.REACT_APP_API_URL || "http://localhost:3001/api";
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem("chronolog-token", token);
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  }

  // Sessions
  async createSession(data: CreateSessionData) {
    return this.request("/sessions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getUserSessions(filters?: SessionFilters) {
    const params = new URLSearchParams(filters as any);
    return this.request(`/sessions?${params}`);
  }

  async endSession(sessionId: string, note?: string) {
    return this.request(`/sessions/${sessionId}/end`, {
      method: "PUT",
      body: JSON.stringify({ note }),
    });
  }

  // Auth
  async login(email: string, password: string) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  // Reports
  async getReports(timeRange: string) {
    return this.request(`/reports?range=${timeRange}`);
  }
}

export const apiService = new ApiService();
```

#### Modifier le Context pour utiliser l'API

```typescript
// src/contexts/TimeTrackingContext.tsx (version API)
export const TimeTrackingProvider: React.FC<TimeTrackingProviderProps> = ({
  children,
}) => {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Charger les sessions depuis l'API
  const loadSessions = async (filters?: SessionFilters) => {
    setIsLoading(true);
    try {
      const sessions = await apiService.getUserSessions(filters);
      setEntries(sessions);
    } catch (error) {
      console.error("Error loading sessions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Créer une nouvelle session
  const addEntry = async (entryData: Omit<TimeEntry, "id">) => {
    try {
      const result = await apiService.createSession(entryData);
      await loadSessions(); // Recharger les données
      return result;
    } catch (error) {
      console.error("Error creating session:", error);
      throw error;
    }
  };

  // Terminer une session
  const stopSession = async () => {
    if (!currentEntry) return;

    try {
      await apiService.endSession(currentEntry.id);
      setCurrentEntry(null);
      setIsTracking(false);
      await loadSessions(); // Recharger les données
    } catch (error) {
      console.error("Error stopping session:", error);
      throw error;
    }
  };

  // Charger les données au montage
  useEffect(() => {
    loadSessions();
  }, []);

  // ... reste du contexte
};
```

### 5. Migration des Données Existantes

#### Script de migration des données localStorage

```typescript
// src/utils/migrateData.ts
export async function migrateLocalStorageToAPI() {
  try {
    // Récupérer les données existantes
    const entries = JSON.parse(
      localStorage.getItem("chronolog-entries") || "[]",
    );
    const settings = JSON.parse(
      localStorage.getItem("chronolog-settings") || "{}",
    );
    const categories = JSON.parse(
      localStorage.getItem("chronolog-categories") || "[]",
    );

    // Migrer les catégories
    for (const category of categories) {
      await apiService.request("/categories", {
        method: "POST",
        body: JSON.stringify(category),
      });
    }

    // Migrer les sessions
    for (const entry of entries) {
      await apiService.request("/sessions/import", {
        method: "POST",
        body: JSON.stringify(entry),
      });
    }

    // Migrer les paramètres
    await apiService.request("/user/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });

    console.log("Migration completed successfully");

    // Nettoyer localStorage après migration réussie
    localStorage.removeItem("chronolog-entries");
    localStorage.removeItem("chronolog-settings");
    localStorage.removeItem("chronolog-categories");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}
```

### 6. Endpoints API Recommandés

```
GET    /api/auth/me                    - Profil utilisateur
POST   /api/auth/login                 - Connexion
POST   /api/auth/register              - Inscription
POST   /api/auth/logout                - Déconnexion

GET    /api/sessions                   - Liste des sessions
POST   /api/sessions                   - Créer session
PUT    /api/sessions/:id/end           - Terminer session
PUT    /api/sessions/:id/pause         - Mettre en pause
PUT    /api/sessions/:id/resume        - Reprendre session
DELETE /api/sessions/:id               - Supprimer session

GET    /api/categories                 - Liste catégories
POST   /api/categories                 - Créer catégorie
PUT    /api/categories/:id             - Modifier catégorie
DELETE /api/categories/:id             - Supprimer catégorie

GET    /api/reports/stats              - Statistiques utilisateur
GET    /api/reports/daily              - Rapport quotidien
GET    /api/reports/weekly             - Rapport hebdomadaire
GET    /api/reports/monthly            - Rapport mensuel

GET    /api/jira/tasks                 - Tâches Jira
POST   /api/jira/sync                  - Synchroniser Jira

GET    /api/user/settings              - Paramètres utilisateur
PUT    /api/user/settings              - Modifier paramètres
```

### 7. Sécurité et Bonnes Pratiques

1. **Authentification JWT**
2. **Validation des données d'entrée**
3. **Rate limiting**
4. **CORS approprié**
5. **Chiffrement des mots de passe**
6. **Protection CSRF**
7. **Logs d'audit**

### 8. Tests et Déploiement

#### Tests API

```javascript
// tests/api/sessions.test.js
describe("Sessions API", () => {
  test("should create a new session", async () => {
    const response = await request(app)
      .post("/api/sessions")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        jiraTaskId: "TASK-123",
        categoryId: "dev-category",
        note: "Working on feature",
      });

    expect(response.status).toBe(201);
    expect(response.body.sessionId).toBeDefined();
  });
});
```

#### Déploiement

```yaml
# docker-compose.yml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=mysql://user:pass@db:3306/chronolog
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: chronolog_pro
    volumes:
      - db_data:/var/lib/mysql
      - ./database.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  db_data:
```

## 🎯 Avantages de la Migration

1. **Performance** - Requêtes optimisées vs localStorage
2. **Scalabilité** - Support multi-utilisateurs
3. **Sécurité** - Authentification et autorisation
4. **Fonctionnalités** - Rapports avancés, sync temps réel
5. **Maintenance** - Sauvegardes, monitoring
6. **Collaboration** - Partage de données équipe

## 📞 Support

Cette structure vous donne une base solide pour migrer vers une vraie base de données. L'implementation peut être adaptée selon vos préférences techniques (Node.js, PHP, Python, etc.).

Les données existantes dans localStorage peuvent être migrées progressivement, permettant une transition en douceur pour vos utilisateurs.
