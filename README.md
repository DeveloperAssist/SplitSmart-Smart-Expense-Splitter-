# Smart Expense Splitter (SplitSmart)

A full-stack expense splitting web application with UPI deep link integration, built for Indian users. Features an intelligent **Min Cash Flow Algorithm** that minimizes the number of transactions needed to settle group expenses.

![Dashboard Screenshot](./screenshots/dashboard.png)

## Features

- **Smart Expense Splitting** - Split expenses equally, by exact amounts, or by percentage
- **Min Cash Flow Algorithm** - Optimizes settlements to minimize transactions
- **UPI Deep Links** - One-tap payments via Google Pay, PhonePe, Paytm, etc.
- **Group Management** - Create groups, add members, track expenses
- **Rich Analytics** - Monthly trends, category breakdown, per-person comparisons
- **8 Expense Categories** - Food, Travel, Shopping, Entertainment, Rent, Utilities, Medical, Other
- **Modern UI** - Clean, responsive design with smooth animations
- **JWT Authentication** - Secure user authentication

## Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Frontend   | React 19 + Vite + TailwindCSS 4              |
| Animations | Framer Motion                                |
| Charts     | Recharts                                     |
| State      | Zustand                                      |
| Backend    | Node.js + Express.js                         |
| ORM        | Drizzle ORM                                  |
| Database   | SQLite (dev) / PostgreSQL (prod)             |
| Auth       | JWT (jsonwebtoken + bcryptjs)                |

## The Min Cash Flow Algorithm

### Problem

When N people share expenses in a group, settling debts naively can require up to N*(N-1)/2 transactions.

### Solution

Our algorithm minimizes the number of transactions:

1. **Calculate Net Balances**: For each person, compute `total_owed_to_them - total_they_owe`
2. **Separate**: Split into creditors (positive balance) and debtors (negative balance)
3. **Sort**: Order both lists by amount (descending)
4. **Greedy Match**: Match the largest debtor with the largest creditor
5. **Transfer**: The amount transferred is `min(debtor_amount, creditor_amount)`
6. **Repeat**: Continue until all balances are zero

### Example

```
Before optimization (3 transactions):
  A owes B: Rs.100
  B owes C: Rs.100
  A owes C: Rs.50

After optimization (1 transaction):
  A pays C: Rs.150

Savings: 2 transactions saved!
```

### Time Complexity: O(N log N) for sorting + O(N) for matching = O(N log N)

## UPI Deep Link Integration

The app generates standard UPI deep links that work with all UPI apps:

```
upi://pay?pa=user@upi&pn=UserName&am=100.00&tn=ExpenseSettlement&cu=INR
```

On mobile devices, clicking the "Pay" button opens the user's preferred UPI app with pre-filled payment details.

## Project Structure

```
smart-expense-splitter/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # UI components
│   │   │   ├── Layout/        # Navbar, Sidebar
│   │   │   ├── Groups/        # Group CRUD components
│   │   │   ├── Expenses/      # Expense management
│   │   │   ├── Settlements/   # Settlement + UPI pay
│   │   │   ├── Analytics/     # Charts and visualizations
│   │   │   ├── Auth/          # Login, Register
│   │   │   └── ui/            # Reusable UI primitives
│   │   ├── pages/             # Route pages
│   │   ├── hooks/             # Custom React hooks
│   │   ├── utils/             # Algorithm + API + UPI
│   │   └── store/             # Zustand store
│   └── ...config files
├── server/                    # Express backend
│   ├── src/
│   │   ├── db/                # Schema, connection, seed
│   │   ├── routes/            # API route handlers
│   │   ├── middleware/        # JWT auth middleware
│   │   └── utils/             # Server-side algorithm
│   └── ...config files
└── package.json               # Root scripts
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd smart-expense-splitter

# Install all dependencies (root + client + server)
npm run install:all

# Seed the database with sample data
npm run db:seed

# Start both client and server in development mode
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Demo Credentials

| User          | Email               | Password    | UPI ID         |
| ------------- | ------------------- | ----------- | -------------- |
| Rahul Sharma  | rahul@example.com   | password123 | rahul@okicici  |
| Priya Patel   | priya@example.com   | password123 | priya@ybl      |
| Amit Kumar    | amit@example.com    | password123 | amit@paytm     |
| Neha Gupta    | neha@example.com    | password123 | neha@okaxis    |
| Vikram Singh  | vikram@example.com  | password123 | vikram@upi     |

### Sample Data

The seed script creates:
- 5 users with UPI IDs
- 3 groups (Goa Trip, Flat Expenses, Office Lunch)
- 19 expenses across groups with equal splits

## API Endpoints

### Authentication
| Method | Endpoint            | Description          |
| ------ | ------------------- | -------------------- |
| POST   | /api/auth/register  | Register new user    |
| POST   | /api/auth/login     | Login                |
| GET    | /api/auth/me        | Get current user     |

### Groups
| Method | Endpoint                      | Description          |
| ------ | ----------------------------- | -------------------- |
| GET    | /api/groups                   | List user's groups   |
| POST   | /api/groups                   | Create group         |
| GET    | /api/groups/:id               | Group details        |
| DELETE | /api/groups/:id               | Delete group         |
| POST   | /api/groups/:id/members       | Add member           |
| DELETE | /api/groups/:id/members/:uid  | Remove member        |

### Expenses
| Method | Endpoint                              | Description      |
| ------ | ------------------------------------- | ---------------- |
| GET    | /api/groups/:id/expenses              | List expenses    |
| POST   | /api/groups/:id/expenses              | Add expense      |
| DELETE | /api/groups/:id/expenses/:expenseId   | Delete expense   |

### Settlements
| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| GET    | /api/groups/:id/settlements      | Get optimized settlements |
| POST   | /api/settlements/:id/settle      | Mark as settled           |

### Analytics
| Method | Endpoint               | Description            |
| ------ | ---------------------- | ---------------------- |
| GET    | /api/analytics/monthly | Monthly trends         |
| GET    | /api/analytics/category| Category breakdown     |
| GET    | /api/analytics/overview| Dashboard overview     |

## Screenshots

> Add screenshots here after running the application

| Dashboard | Group Detail | Analytics |
|-----------|-------------|-----------|
| ![Dashboard](./screenshots/dashboard.png) | ![Group](./screenshots/group.png) | ![Analytics](./screenshots/analytics.png) |

| Login | Settlements | Mobile UPI |
|-------|------------|------------|
| ![Login](./screenshots/login.png) | ![Settlements](./screenshots/settlements.png) | ![UPI](./screenshots/upi.png) |

## Database Schema (ER Diagram)

```
users
  ├── id (PK)
  ├── name
  ├── email (unique)
  ├── password (hashed)
  ├── upi_id
  └── created_at

groups
  ├── id (PK)
  ├── name
  ├── description
  ├── created_by (FK -> users)
  └── created_at

group_members
  ├── id (PK)
  ├── group_id (FK -> groups)
  ├── user_id (FK -> users)
  └── joined_at

expenses
  ├── id (PK)
  ├── group_id (FK -> groups)
  ├── paid_by (FK -> users)
  ├── amount
  ├── description
  ├── category
  ├── split_type (equal/exact/percentage)
  ├── date
  └── created_at

expense_splits
  ├── id (PK)
  ├── expense_id (FK -> expenses)
  ├── user_id (FK -> users)
  ├── amount
  └── is_paid

settlements
  ├── id (PK)
  ├── group_id (FK -> groups)
  ├── payer_id (FK -> users)
  ├── payee_id (FK -> users)
  ├── amount
  ├── is_settled
  └── settled_at
```

## Future Enhancements

- Push notifications for new expenses
- Receipt image upload (OCR)
- Recurring expenses
- Export to PDF/CSV
- Real-time updates with WebSocket
- Multi-currency support
- Group chat

## License

MIT License - feel free to use for your projects!

---

Built with care for a final year project.
