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
| Deployment | Render (backend), Vercel (frontend) |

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
│   ├── vercel.json              # SPA rewrite rules for Vercel
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── docker-compose.yml            # Orchestrates db, backend, frontend
├── render.yaml                   # Render Blueprint config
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

## Docker Images (Docker Hub)

Pre-built images are available on Docker Hub:

| Service   | Image                                |
|-----------|--------------------------------------|
| Backend   | `ayushmaan12/ioms-backend:latest`    |
| Frontend  | `ayushmaan12/ioms-frontend:latest`   |

Pull and run:

```bash
docker pull ayushmaan12/ioms-backend:latest
docker pull ayushmaan12/ioms-frontend:latest
```

---

## Quick Start with Docker

### Prerequisites

- Docker & Docker Compose installed

### Run with Build (from source)

```bash
git clone https://github.com/Ayushmaan-agrawal001/Inventory_Management.git
cd Inventory_Management
docker compose up --build -d
```

### Run with Pre-built Images

```bash
docker network create ioms-net

docker run -d \
  --name ioms-db \
  --network ioms-net \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=inventory_db \
  -v pgdata:/var/lib/postgresql/data \
  postgres:16-alpine

docker run -d \
  --name ioms-backend \
  --network ioms-net \
  -e DATABASE_URL=postgresql://postgres:postgres@ioms-db:5432/inventory_db \
  -e CORS_ORIGINS=http://localhost:80,http://localhost:5173,http://localhost:3000 \
  -p 8000:8000 \
  ayushmaan12/ioms-backend:latest

docker run -d \
  --name ioms-frontend \
  --network ioms-net \
  -e VITE_API_URL=/api \
  -p 80:80 \
  ayushmaan12/ioms-frontend:latest
```

### Access

| Service    | URL                         |
|------------|-----------------------------|
| Frontend   | http://localhost             |
| Backend    | http://localhost:8000        |
| API docs   | http://localhost:8000/docs   |
| Health     | http://localhost:8000/health |

### Stop

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

---

## Deploying the Docker Image to a VPS

Push the images (already on Docker Hub), then SSH into your server:

```yml
# docker-compose.yml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: inventory_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d inventory_db"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    image: ayushmaan12/ioms-backend:latest
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://postgres:postgres@db:5432/inventory_db
      CORS_ORIGINS: http://localhost:80,http://localhost:5173,http://localhost:3000
    ports:
      - "8000:8000"

  frontend:
    image: ayushmaan12/ioms-frontend:latest
    restart: unless-stopped
    depends_on:
      - backend
    ports:
      - "80:80"

volumes:
  pgdata:
```

```bash
docker compose up -d
```

---

## Production Deployment

### Backend — Render

The backend is deployed on Render at:

**https://inventory-management-wdtn.onrender.com**

Steps:
1. Push code to GitHub
2. On Render dashboard, create a new **Web Service** connected to the repo
3. Set **Root Directory** to `backend`
4. Set **Runtime** to **Docker**
5. Add environment variables:
   - `DATABASE_URL` — PostgreSQL connection string
   - `CORS_ORIGINS` — comma-separated frontend URLs
6. Deploy

### Frontend — Vercel

The frontend is deployed on Vercel at:

**https://inventory-management-snowy-alpha.vercel.app**

Steps:
1. Connect the GitHub repo to Vercel
2. Vercel auto-detects Vite
3. Set environment variable:
   - `VITE_API_URL` — backend URL (e.g. `https://inventory-management-wdtn.onrender.com`)
4. The `vercel.json` file provides SPA routing rewrites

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
# source venv/bin/activate  # Linux/Mac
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
