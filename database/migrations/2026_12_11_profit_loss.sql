-- StockWise Profit & Loss and Expense Management migration
-- BACK UP your database before running this migration.
USE stockwise_db;

-- Run this migration once. It captures product cost at the time of each future sale.
ALTER TABLE sale_items
  ADD COLUMN unit_cost DECIMAL(12,2) NOT NULL DEFAULT 0 AFTER unit_price;

-- Existing sales did not retain sale-time cost. This is a best-effort estimate
-- using each product's CURRENT cost_price; historical P&L will be approximate.
UPDATE sale_items si
JOIN products p ON p.id = si.product_id
SET si.unit_cost = p.cost_price
WHERE si.unit_cost = 0;

CREATE TABLE IF NOT EXISTS expense_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expenses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  expense_date DATE NOT NULL,
  payment_method ENUM('Cash','Bank Transfer','UPI','Card','Other') NOT NULL DEFAULT 'Other',
  reference_no VARCHAR(100) NULL,
  notes TEXT NULL,
  user_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_expenses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_expenses_date (expense_date),
  INDEX idx_expenses_category (category)
);

INSERT IGNORE INTO expense_categories(name) VALUES
('Rent'),('Salaries'),('Electricity'),('Transport'),('Packaging'),('Marketing'),('Repairs & Maintenance'),('Internet & Phone'),('Office Supplies'),('Other');
