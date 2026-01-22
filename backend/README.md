# SmartSpend AI - Backend API

Custom Node.js/Express backend for SmartSpend AI finance management application.

## Features

- ✅ JWT-based authentication with refresh tokens
- ✅ PostgreSQL database with connection pooling
- ✅ RESTful API endpoints for all features
- ✅ Secure password hashing with bcrypt
- ✅ Input validation and error handling
- ✅ Rate limiting and security headers
- ✅ Group expense splitting and settlements
- ✅ Recurring expense processing
- ✅ Comprehensive budget tracking

## Setup

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create PostgreSQL database:
```sql
CREATE DATABASE smartspend;
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and update the database credentials and JWT secrets.

4. Run database migrations:
```bash
npm run migrate
```

5. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user profile

### Expenses
- `GET /api/expenses` - Get all expenses
- `GET /api/expenses/current-month` - Get current month expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category

### Bank Accounts
- `GET /api/bank-accounts` - Get all bank accounts
- `POST /api/bank-accounts` - Create bank account
- `PUT /api/bank-accounts/:id` - Update bank account
- `DELETE /api/bank-accounts/:id` - Delete bank account

### Budget
- `GET /api/budget` - Get budget limits
- `PUT /api/budget` - Update budget limits

### Recurring Expenses
- `GET /api/recurring-expenses` - Get all recurring expenses
- `POST /api/recurring-expenses` - Create recurring expense
- `PUT /api/recurring-expenses/:id/toggle` - Toggle active status
- `DELETE /api/recurring-expenses/:id` - Delete recurring expense
- `POST /api/recurring-expenses/process` - Process due recurring expenses

### Groups
- `GET /api/groups` - Get user's groups
- `POST /api/groups` - Create group
- `GET /api/groups/:id` - Get single group
- `PUT /api/groups/:id` - Update group
- `DELETE /api/groups/:id` - Delete group
- `GET /api/groups/:id/members` - Get group members
- `POST /api/groups/:id/members` - Add member
- `PUT /api/groups/:id/members/:memberId` - Update member
- `DELETE /api/groups/:id/members/:memberId` - Remove member
- `GET /api/groups/:id/expenses` - Get group expenses
- `POST /api/groups/:id/expenses` - Create group expense
- `PUT /api/groups/:id/expenses/:expenseId` - Update expense
- `DELETE /api/groups/:id/expenses/:expenseId` - Delete expense
- `GET /api/groups/:id/balances` - Get group balances
- `GET /api/groups/:id/settlements` - Get settlements
- `POST /api/groups/:id/settlements` - Create settlement
- `DELETE /api/groups/:id/settlements/:settlementId` - Delete settlement
- `POST /api/groups/join/:inviteCode` - Join group via invite

## Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations
- `npm test` - Run tests

## Project Structure

```
backend/
├── config/
│   ├── auth.js          # JWT configuration
│   └── database.js      # PostgreSQL connection
├── controllers/
│   ├── authController.js
│   ├── expensesController.js
│   ├── categoriesController.js
│   ├── bankAccountsController.js
│   ├── budgetController.js
│   ├── recurringExpensesController.js
│   └── groupsController.js
├── middleware/
│   ├── auth.js          # Authentication middleware
│   └── errorHandler.js  # Error handling
├── migrations/
│   ├── 001_create_users_and_profiles.sql
│   ├── 002_create_categories.sql
│   ├── 003_create_bank_accounts.sql
│   ├── 004_create_expenses.sql
│   ├── 005_create_budget_limits.sql
│   ├── 006_create_recurring_expenses.sql
│   └── 007_create_groups.sql
├── routes/
│   ├── auth.js
│   ├── expenses.js
│   ├── categories.js
│   ├── bankAccounts.js
│   ├── budget.js
│   ├── recurringExpenses.js
│   └── groups.js
├── scripts/
│   └── migrate.js       # Migration runner
├── .env.example
├── server.js
└── package.json
```

## Environment Variables

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=smartspend
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

BCRYPT_ROUNDS=10

FRONTEND_URL=http://localhost:5173
```

## License

MIT
