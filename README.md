# SmartSpend – Personal Finance Manager

SmartSpend is a full-stack personal finance management application that helps users track income, manage expenses, set budgets, monitor recurring payments, and understand their spending through analytics.

Built using **React, Spring Boot, Java 21, and MySQL**.

## Features

- **User Authentication:** Secure registration and login using JWT and BCrypt password hashing.
- **Dashboard:** View financial summaries and an overview of your finances.
- **Income Management:** Add, update, delete, and track income.
- **Expense Management:** Record and manage expenses with search, filtering, and pagination.
- **Budget Management:** Create monthly and category-based budgets with spending alerts.
- **Recurring Payments:** Manage recurring payments and track payment reminders.
- **Financial Analytics:** View monthly spending, category breakdowns, weekly analytics, and savings trends.
- **Notifications:** Receive notifications for relevant financial activities.
- **Profile Management:** Manage your profile and switch between light and dark themes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Backend | Java 21, Spring Boot 3 |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL 8 |
| ORM | Spring Data JPA, Hibernate |
| Build Tool | Maven |
| API Communication | REST APIs, Axios |

## Project Structure

```text
SmartSpend/
│
├── database/
│   └── schema.sql
│
├── smartspend-backend/
│   ├── src/main/java/com/smartspend/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── scheduler/
│   │   ├── security/
│   │   └── service/
│   │
│   └── pom.xml
│
├── smartspend-frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── utils/
│   │
│   └── package.json
│
└── README.md
```

## Prerequisites

Install the following before running the application:

- JDK 21
- MySQL 8.0
- Node.js 18 or later
- Maven (or Eclipse's integrated Maven support)
- Eclipse IDE or another Java IDE

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/ihshan-16/SmartSpend.git
cd SmartSpend
```

### 2. Database Configuration

Start your MySQL server.

Create the database if your application configuration does not create it automatically:

```sql
CREATE DATABASE smartspend_db;
```

Configure your database credentials using environment variables.

Example:

```text
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
```

Check `application.properties` for the database URL and other configuration requirements.

### 3. Run the Backend

Open Eclipse.

1. Select **File → Import → Maven → Existing Maven Projects**.
2. Select the `smartspend-backend` folder.
3. Finish the import and allow Maven dependencies to download.
4. Locate `SmartSpendApplication.java`.
5. Run it as a Java Application or Spring Boot App.

Alternatively, use the terminal:

```bash
cd smartspend-backend
mvn spring-boot:run
```

Backend API:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal:

```bash
cd smartspend-frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

If your backend uses a different URL, configure `VITE_API_URL` using the frontend `.env` file. Refer to `.env.example`.

## Application Architecture

```text
React Frontend
      |
      | HTTP / REST API
      |
Spring Boot Backend
      |
      ├── Controllers
      |
      ├── Services
      |
      ├── Repositories
      |
      ├── Entities
      |
      └── Spring Security + JWT
                |
                |
             MySQL
```

### Backend Architecture

| Package | Responsibility |
|---|---|
| controller | Handles incoming REST API requests |
| service | Contains application business logic |
| repository | Handles database operations |
| entity | Defines database entities |
| dto | Manages API request and response objects |
| security | Handles JWT authentication and authorization |
| config | Application and security configuration |
| exception | Handles application exceptions |
| scheduler | Handles scheduled recurring payment tasks |

## Security

- JWT-based authentication.
- Password hashing using BCrypt.
- Protected backend endpoints.
- Spring Security authentication and authorization.
- User-specific financial data access.

## Running Tests

Navigate to the backend directory:

```bash
cd smartspend-backend
mvn test
```

## Future Enhancements

- Export financial reports as PDF or Excel.
- Add integration testing.
- Implement email notifications.
- Improve financial analytics and reporting.
- Deploy the application to a cloud platform.

## Developer

**Ihshan Ahamed**

- GitHub: [ihshan-16](https://github.com/ihshan-16)

---

**SmartSpend – Track your money. Understand your spending. Manage your future.**
