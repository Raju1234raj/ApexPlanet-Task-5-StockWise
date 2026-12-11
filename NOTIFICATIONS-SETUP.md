# StockWise Notification Centre

## Existing database (important)
1. Stop the app with `Ctrl+C`.
2. Back up `stockwise_db`.
3. Open MySQL Command Line Client and run the migration exactly once:

```sql
SOURCE C:/path/to/StockWise/database/migrations/2026_12_11_notifications.sql;
```

Replace the path with the actual location of the extracted project. The migration selects `stockwise_db`.

Verify:

```sql
USE stockwise_db;
SHOW TABLES LIKE 'notifications';
SHOW TABLES LIKE 'notification_reads';
```

Both tables must be present. Do not run this migration repeatedly; `CREATE TABLE IF NOT EXISTS` is safe, but treat schema updates as one-time deployment steps.

## What is included
- Bell icon in the top bar with the current user's unread count.
- Recent notification dropdown and full history view.
- Mark one or all as read, dismiss an item, and clear the current user's history.
- Notifications persist in MySQL.
- Business events (product created, sale completed, purchase recorded, expense recorded) are shared with all authenticated users.
- Low-stock and out-of-stock alerts are generated from current product quantities and resolve when stock is replenished.
- Read and dismissed state is per user. Clearing history for one user does not delete notifications for other users.
- Form validation and failed operations are not written to the Notification Centre.

## Start

```powershell
npm install
npm run dev
```

Open `http://localhost:5000` and refresh with `Ctrl+F5` after signing in.
