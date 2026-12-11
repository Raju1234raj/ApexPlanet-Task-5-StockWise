# StockWise — Smart Inventory Management System

A full-stack capstone project built with HTML, CSS, Vanilla JavaScript, Node.js, Express.js and MySQL.

## Features
- JWT login and registration (the first registered account becomes admin)
- Dashboard KPIs, monthly revenue chart and low-stock alerts
- Product and category management
- Supplier management
- Stock adjustments and stock movement history
- Sales creation with transactional stock deduction
- Purchase receiving with transactional stock increase
- Reports and CSV export
- Dark/light theme preference
- Responsive sidebar, tables and dashboard layout
- Parameterized SQL queries, password hashing, Helmet and auth rate limiting

## Requirements
- Node.js 18+
- MySQL 8+
- npm

## Setup (Windows)
1. Extract the ZIP.
2. Open the extracted `StockWise` folder in VS Code.
3. Open MySQL Workbench or MySQL command line.
4. Run `database/schema.sql` to create the database and tables.
5. Copy `.env.example` to `.env`.
6. Set your MySQL password in `.env` and replace `JWT_SECRET` with a long random secret.
7. In the project terminal run:

```bash
npm install
npm run dev
```

8. Visit `http://localhost:5000`.
9. Create the first administrator account from the login screen.

## Health check
Visit `http://localhost:5000/api/health`. It reports API and database status.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard`
- `GET/POST/PUT/DELETE /api/products`
- `GET/POST/DELETE /api/categories`
- `GET/POST/PUT/DELETE /api/suppliers`
- `GET /api/inventory/movements`, `POST /api/inventory/adjust`
- `GET/POST /api/sales`
- `GET/POST /api/purchases`
- `GET /api/reports`

All business routes require `Authorization: Bearer <token>`.

## Important project notes
- The first account registered becomes `admin`; subsequent self-registrations become `staff`. For a real deployment, public registration should be disabled and staff accounts should be provisioned by an administrator.
- The UI currently exposes the main workflows for a single product per sale/purchase form. The backend transaction endpoints accept arrays of items, so multi-item forms can be added as an extension.
- This is an educational capstone starter, not a production-ready ERP. Before production use, add automated tests, stronger role permissions for every write route, audit review, backups, HTTPS, secure cookie-based token storage, CSRF protections if cookie auth is used, and deployment secrets management.
- Chart.js and Google Fonts are loaded from CDNs; bundle or self-host them if you need fully offline operation or fewer third-party requests.
- Invoice printing/PDF, returns, supplier editing UI, pagination and barcode scanning are extension opportunities.
