# SmartSpend AI - Personal Finance Manager

Full-stack, AI-powered personal finance app.
**React + Tailwind + Recharts** → **Spring Boot 3 (Java 21) + JWT** → **MySQL 8** → **Claude API**

## What is inside

```
smartspend/
├── smartspend-backend/     Spring Boot (Maven) REST API
├── smartspend-frontend/    React (Vite) + Tailwind + Recharts
└── database/schema.sql     Reference SQL (Hibernate creates the tables for you)
```

Features: register/login (JWT + BCrypt), dashboard, income, expenses (search/filter/pagination), monthly + category
budgets with 80% / 100% alerts, recurring payments (scheduler reminders, mark as paid), analytics (monthly, savings
trend, weekly, custom range), notifications, AI assistant, profile + light/dark theme.

## 1. Run it (about 10 minutes)

**Prerequisites:** JDK 21, Maven (or Eclipse's built-in Maven), MySQL 8.0, Node.js 18+ (LTS).

### Database
Start MySQL. The app creates the `smartspend_db` database and all tables on first start (`createDatabaseIfNotExist=true`
+ `ddl-auto=update`). Default login used by the app: user `root`, password `root`. Change it with environment variables
(below) if yours differs.

### Backend (Eclipse)
1. **File → Import → Maven → Existing Maven Projects** → choose `smartspend-backend`.
2. Right-click project → **Run As → Run Configurations → Spring Boot App / Java Application**, main class
   `com.smartspend.SmartSpendApplication`. Open the **Environment** tab and add (only what you need):

| Variable | Purpose | Default |
|---|---|---|
| `DB_USERNAME` / `DB_PASSWORD` | MySQL login | `root` / `root` |
| `DB_URL` | JDBC URL | `jdbc:mysql://localhost:3306/smartspend_db?...` |
| `JWT_SECRET` | Token signing key, **32+ characters, keep private** | dev-only value |
| `ANTHROPIC_API_KEY` | Claude API key (AI page only) | empty = AI disabled |
| `ANTHROPIC_MODEL` | Claude model name | `claude-sonnet-5-5` |

3. Run. API is at `http://localhost:8080`. Or from a terminal: `cd smartspend-backend && mvn spring-boot:run`.

### Frontend
```
cd smartspend-frontend
npm install
npm run dev          # http://localhost:5173
```
If the backend is not on port 8080: copy `.env.example` to `.env` and edit `VITE_API_URL`.

Open http://localhost:5173 → Create account → add income, expenses, budgets.

## 2. Architecture

```
React (axios + JWT header) --HTTP/JSON--> Controller -> Service -> Repository -> Entity -> MySQL
                                                           |
                                                           +--> ClaudeClient --HTTPS--> Claude API
```

| Package | Job |
|---|---|
| `controller` | HTTP endpoints, `@Valid` request validation, status codes |
| `service` | Business rules and **all money calculations** |
| `repository` | Spring Data JPA interfaces + JPQL queries |
| `entity` | JPA classes (tables). Money = `BigDecimal` / `DECIMAL(15,2)` |
| `dto` | Request/response shapes (password hash is never returned) |
| `security` / `config` | JWT filter, Spring Security, CORS, scheduler, seed data |
| `exception` | Custom exceptions + one global JSON error handler |
| `scheduler` | Daily payment-reminder job (08:00, configurable cron) |
| `ai` | `ClaudeClient` (HTTP call) and `AiService` (summary builder) |

**Every query is filtered by the logged-in user's id**, so one user can never read or change another user's data.

**AI safety rule:** Java computes totals, category shares, month-over-month change and projected month-end spend. Only that
small JSON summary (no name, email, password or raw transactions) goes to Claude, with an instruction to use only the
supplied numbers. The API key exists only in backend configuration.

## 3. API reference (all except `/auth/*` need `Authorization: Bearer <token>`)

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/auth/register` | `{name,email,password}` → `201 {token,user}` |
| POST | `/api/auth/login` | `{email,password}` → `{token,user}` |
| GET / PUT | `/api/profile` | PUT `{name,theme}` |
| GET | `/api/categories` | default expense categories |
| GET/POST | `/api/income` | GET params: `from,to,source,page,size` |
| PUT/DELETE | `/api/income/{id}` | |
| GET/POST | `/api/expenses` | GET params: `q,categoryId,from,to,page,size` |
| PUT/DELETE | `/api/expenses/{id}` | |
| GET/POST | `/api/budgets` | GET params: `month,year`; `categoryId` null = overall |
| PUT/DELETE | `/api/budgets/{id}` | |
| GET/POST | `/api/recurring` | |
| PUT/DELETE | `/api/recurring/{id}` | |
| POST | `/api/recurring/{id}/pay` | creates an expense, moves due date forward |
| GET | `/api/notifications` | `{unreadCount, items}` |
| PUT | `/api/notifications/{id}/read`, `/read-all` | |
| GET | `/api/analytics/dashboard`, `/monthly?months=`, `/categories`, `/weekly?weeks=`, `/report?from=&to=` | |
| POST | `/api/ai/ask` | `{question}` → `{answer}` |
| GET | `/api/ai/history` | last 20 |

### Quick Postman test
1. `POST /api/auth/register` body `{"name":"Asha","email":"asha@example.com","password":"secret123"}` → copy `token`.
2. In Postman: **Authorization → Bearer Token** → paste.
3. `GET /api/categories` → note a category id.
4. `POST /api/expenses` body `{"categoryId":1,"amount":450.50,"expenseDate":"2026-11-20","description":"Lunch"}` → `201`.
5. `POST /api/budgets` body `{"categoryId":1,"month":11,"year":2026,"amountLimit":500}` → expense is already 90% → check `/api/notifications`.
6. Remove the token → any call returns `401`. Send `amount: -5` → `400` with field errors.

Run unit tests: `cd smartspend-backend && mvn test`.

## 4. Mapping to your learning phases

| Phase | Where to look |
|---|---|
| 2 Database | `database/schema.sql`, `entity/` |
| 3 Setup | `pom.xml`, `application.properties` |
| 4 Entities | `entity/` (`BaseEntity`, `User` One-to-Many lists, `@ManyToOne` in children) |
| 5 Repo + service | `repository/`, `service/` |
| 6 Controllers | `controller/`, `dto/`, `exception/` |
| 7 Security | `security/`, `config/SecurityConfig.java` |
| 8-10 Frontend | `smartspend-frontend/src` (`pages/`, `components/`, `api/client.js`) |
| 11 Recurring + notifications | `RecurringPaymentService`, `RecurringPaymentScheduler`, `NotificationService` |
| 12 AI | `ai/` |
| 13 Testing | `src/test`, Postman steps above |

## 5. Known limitations / next steps (good interview talking points)
- The JWT is stored in `localStorage` (simple, but exposed to XSS). Production apps often use httpOnly cookies.
- `ddl-auto=update` is convenient for learning; real projects use Flyway/Liquibase migrations.
- No refresh tokens, email verification or password reset yet.
- AI calls have no per-user rate limit; add one before deploying publicly.
- Add integration tests (`@SpringBootTest` + Testcontainers) and a GitHub Actions workflow.

## 6. GitHub
```
git init && git add . && git commit -m "SmartSpend AI: initial version"
git branch -M main && git remote add origin <your-repo-url> && git push -u origin main
```
Never commit your real `JWT_SECRET`, DB password or `ANTHROPIC_API_KEY` - they are read from environment variables on purpose.
