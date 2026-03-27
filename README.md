# Trade Order API

A robust RESTful API built with **NestJS** and **Prisma** for managing financial trade orders. This service handles order creation, retrieval, updates, and soft deletion with strict business validation rules for various order types (Market, Limit, and Stop).

## Features

- **Full CRUD Operations**: Create, Read, Update, and Delete trade orders.
- **Validations**: Strict enforcement of trading rules based on current market prices.
- **Observability**: Context-aware logging using **Winston** with support for BigInt serialization.
- **Performance**: Native PostgreSQL driver adapter (`@prisma/adapter-pg`) for optimized connection pooling and reduced overhead.
- **Documentation**: Interactive API docs via **Swagger**.

## Tech Stack

- **Framework**: NestJS (TypeScript)
- **ORM**: Prisma (with PostgreSQL Driver Adapter)
- **Database**: PostgreSQL
- **Security**: Helmet, Compression, CORS, and Validation Pipes
- **Logging**: Winston
- **Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js (v18+ recommended)
- PostgreSQL instance
- Docker and Docker Compose
- pnpm

## Getting Started

### 1. Database Infrastructure

The project includes a `docker-compose.yml` file to spin up PostgreSQL and Adminer (a database management tool).

```bash
# Start the database in the background
docker compose up -d
```

- **PostgreSQL**: Accessible at `localhost:5432`

### 2. Installation

```bash
pnpm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
PORT=3000
DATABASE_URL="postgresql://user:password@localhost:5432/trade_db?schema=public"
```

### 3. Database Migration

Apply migrations to your PostgreSQL database and generate the Prisma client:

```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Running the Application

```bash
# development
npm run start:dev

# production mode
npm run start:prod
```

## API Documentation

Once the application is running, access the Swagger UI at:
`http://localhost:3000/api`

## Business Logic: Order Validations

The API enforces specific price constraints based on the current market state:

| Pair | Market Price |
| :--- | :--- |
| **BTCUSD** | 100150.4 |
| **EURUSD** | 1.035 |
| **ETHUSD** | 3310 |

### Price Rules
- **Limit Orders**: 
  - Buy: Price must be **lower** than market.
  - Sell: Price must be **higher** than market.
- **Stop Orders**:
  - Buy: Price must be **higher** than market.
  - Sell: Price must be **lower** than market.
- **Market Orders**: Executed at current price (no validation).
- **Amount**: Must always be greater than 0.

## Known Limitations & Roadmap

- **Order Execution Engine**: The current implementation handles the lifecycle of an order (Open/Cancelled), but a background service to monitor market prices and transition orders to the `executed` status is not yet implemented.
- **Real-time Market Data**: Validations are currently performed against static market price constants. A production-ready version would integrate a WebSocket or external API feed (e.g., Binance, Finnhub) for dynamic validation.
- **Advanced Querying**: While basic pagination (`skip` and `take`) is implemented for the `GET /trade-orders` endpoint, future iterations would include advanced sorting and filtering by `status` or `pair`.
- **Concurrency Handling**: To prevent race conditions during status updates, implementing optimistic locking or database-level transactions for order execution would be the next step.
- **Automated Testing**: While the core logic is modular, the project currently lacks comprehensive Unit and E2E tests to verify validation edge cases.
