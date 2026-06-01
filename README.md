# Inventory & Order Management System (IOMS)

A full-stack web application for managing inventory, customers, and orders. Built with **FastAPI** (Python) on the backend and **React** (Vite + Tailwind CSS) on the frontend, backed by **PostgreSQL**.

---

## Features

### Products
- Create, list, edit, and delete products
- Each product has a name, SKU (unique), price, and quantity-in-stock
- Duplicate SKU detection with 409 Conflict response
- Low-stock alerts on the dashboard (products with quantity < 10)

### Customers
- Create and delete customers with full name, email (validated), and phone number
- Unique email constraint with duplicate detection

### Orders
- Create orders by selecting a customer and adding one or more product line items
- Automatic inventory deduction on order creation
- Insufficient stock validation per product
- View order details (customer info, line items, subtotals, total)
- Cancel (delete) orders

### Dashboard
- Summary cards showing total products, customers, and orders
- Low-stock product table for quick inventory monitoring

---

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React 18, Vite 6, Tailwind CSS 3   |
| Backend    | Python 3.11+, FastAPI, SQLAlchemy  |
| Database   | PostgreSQL 16 (via psycopg2)       |
| Proxy      | nginx (serves frontend + proxies /api to backend) |
| Container  | Docker & Docker Compose            |

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, startup, routes
│   │   ├── database.py          # SQLAlchemy engine & session
│   │   ├── models.py            # ORM models (Product, Customer, Order, OrderItem)
│   │   ├── schemas.py           # Pydantic request/response schemas
│   │   ├── crud.py              # Business logic & DB operations
│   │   └── routers/
│   │       ├── products.py      # /products CRUD endpoints
│   │       ├── customers.py     # /customers CRUD endpoints
│   │       └── orders.py        # /orders CRUD endpoints
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── main.jsx             # React entry point
│   │   ├── App.jsx              # Layout, navigation, routing
│   │   ├── index.css            # Tailwind directives
│   │   ├── components/
│   │   │   └── Modal.jsx        # Reusable modal component
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # Summary cards + low-stock table
│   │   │   ├── ProductsPage.jsx # Product CRUD UI
│   │   │   ├── CustomersPage.jsx# Customer management UI
│   │   │   ├── OrdersPage.jsx   # Order listing & creation
│   │   │   └── OrderDetail.jsx  # Single order detail view
│   │   └── services/
│   │       ├── api.js           # Axios instance with base URL
│   │       ├── productService.js
│   │       ├── customerService.js
│   │       └── orderService.js
│   ├── Dockerfile               # Multi-stage: build + nginx serve
│   ├── nginx.conf               # Reverse proxy to backend
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── docker-compose.yml            # Orchestrates db, backend, frontend
├── .env                          # Environment variables
├── .env.example                  # Environment variable template
└── .gitignore
```

---

## API Endpoints

### Products

| Method | Endpoint             | Description          |
|--------|----------------------|----------------------|
| POST   | `/products`          | Create a product     |
| GET    | `/products`          | List all products    |
| GET    | `/products/{id}`     | Get product by ID    |
| PUT    | `/products/{id}`     | Update a product     |
| DELETE | `/products/{id}`     | Delete a product     |

### Customers

| Method | Endpoint               | Description            |
|--------|------------------------|------------------------|
| POST   | `/customers`           | Create a customer      |
| GET    | `/customers`           | List all customers     |
| GET    | `/customers/{id}`      | Get customer by ID     |
| DELETE | `/customers/{id}`      | Delete a customer      |

### Orders

| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| POST   | `/orders`         | Create an order    |
| GET    | `/orders`         | List all orders    |
| GET    | `/orders/{id}`    | Get order details  |
| DELETE | `/orders/{id}`    | Cancel an order    |

### Health

| Method | Endpoint    | Description              |
|--------|-------------|--------------------------|
| GET    | `/`         | API root message         |
| GET    | `/health`   | Health check (status ok) |

---

## Quick Start with Docker

### Prerequisites
- Docker & Docker Compose installed

### Run

```bash
docker compose up --build -d
```

This starts three services:
- **db** — PostgreSQL 16 on port 5432
- **backend** — FastAPI on port 8000
- **frontend** — nginx on port 80

### Access

- **Frontend**: http://localhost
- **Backend API**: http://localhost:8000
- **API docs**: http://localhost:8000/docs (Swagger UI)
- **Health check**: http://localhost:8000/health

### Stop

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

---

## Environment Variables

All variables are defined in `.env`. See `.env.example` for a template.

| Variable         | Default                                  | Description                |
|------------------|------------------------------------------|----------------------------|
| `POSTGRES_USER`  | `postgres`                               | PostgreSQL user            |
| `POSTGRES_PASSWORD` | `postgres`                            | PostgreSQL password        |
| `POSTGRES_DB`    | `inventory_db`                           | PostgreSQL database name   |
| `DATABASE_URL`   | `postgresql://postgres:postgres@db:5432/inventory_db` | SQLAlchemy connection string |
| `CORS_ORIGINS`   | `http://localhost:5173,http://localhost:3000` | Allowed CORS origins |
| `VITE_API_URL`   | `/api`                                   | API base URL (frontend)    |

---

## Development Without Docker

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate    # Windows
pip install -r requirements.txt
```

Set `DATABASE_URL` in environment to point to your local PostgreSQL, then run:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server runs on http://localhost:5173 and proxies `/api` requests to the backend.

---

## Database Schema

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  products   │     │   orders    │     │  customers  │
├─────────────┤     ├─────────────┤     ├─────────────┤
│ id (PK)     │     │ id (PK)     │     │ id (PK)     │
│ name        │◄────│ customer_id │────►│ full_name   │
│ sku (UQ)    │     │ total_amount│     │ email (UQ)  │
│ price       │     │ created_at  │     │ phone_number│
│ quantity_   │     └──────┬──────┘     └─────────────┘
│ in_stock    │            │
└──────┬──────┘     ┌──────┴──────┐
       │            │ order_items │
       └────────────┤             │
                    │ id (PK)     │
                    │ order_id(FK)│
                    │ product_id  │
                    │ quantity    │
                    └─────────────┘
```
