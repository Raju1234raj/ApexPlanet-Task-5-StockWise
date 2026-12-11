# StockWise Profit & Loss Update

## Before applying
1. Stop StockWise (`Ctrl+C` in the terminal).
2. Back up the MySQL database `stockwise_db`.
3. Extract this update ZIP. Copy its contents into your existing `StockWise` project folder and allow the listed files to be replaced. Do not replace or delete your `.env` file or `node_modules` folder.

## Apply the database migration exactly once
Open MySQL Command Line Client and run:

```sql
SOURCE C:/Users/RajendraSingh/Downloads/StockWise-Full-Project/StockWise/database/migrations/2026_12_11_profit_loss.sql;
```

If your project is in a different folder, change the path to the extracted migration file. The SQL file itself selects `stockwise_db`.

Verify:

```sql
USE stockwise_db;
DESCRIBE sale_items;
SHOW TABLES LIKE 'expenses';
SHOW TABLES LIKE 'expense_categories';
SELECT COUNT(*) AS expense_categories FROM expense_categories;
```

`DESCRIBE sale_items` must show `unit_cost`. Both expense tables should exist. Do not run the migration a second time; its `ALTER TABLE` is intentionally a one-time operation.

## Start and test

```powershell
npm run dev
```

Open `http://localhost:5000`, sign in, and press `Ctrl+F5` to refresh the updated frontend. The sidebar now includes **Expenses** and **Profit & Loss**.

## Accounting rules
- Revenue = completed sales subtotal (excluding sales tax collected).
- COGS = quantity sold × unit cost captured on the sale item.
- Gross profit = revenue − COGS.
- Net profit/loss = gross profit − recorded operating expenses.
- Only COMPLETED sales are counted; CANCELLED and RETURNED sales are excluded.
- Purchases increase inventory; they are not immediately expensed. Cost is recognized in COGS when stock is sold.
- Existing sales did not store historical unit cost. The migration backfills using the current product cost, so pre-migration P&L is an estimate. New sales retain their sale-time unit cost.
- This release does not calculate partial returns/refunds, discounts, freight allocation, depreciation, interest or income tax.

## New authenticated APIs
- `GET /api/profit-loss?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/expenses`
- `GET /api/expenses/categories`
- `POST /api/expenses`
- `PUT /api/expenses/:id`
- `DELETE /api/expenses/:id`
