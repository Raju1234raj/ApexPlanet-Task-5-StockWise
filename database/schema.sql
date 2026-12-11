CREATE DATABASE IF NOT EXISTS stockwise_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stockwise_db;

CREATE TABLE IF NOT EXISTS users (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 role ENUM('admin','staff') NOT NULL DEFAULT 'staff',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS categories (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE,
 description VARCHAR(255), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS suppliers (
 id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL,
 email VARCHAR(190), phone VARCHAR(40), address VARCHAR(255),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS products (
 id INT AUTO_INCREMENT PRIMARY KEY, sku VARCHAR(60) NOT NULL UNIQUE,
 barcode VARCHAR(100), name VARCHAR(160) NOT NULL, description TEXT,
 category_id INT NULL, supplier_id INT NULL,
 cost_price DECIMAL(12,2) NOT NULL DEFAULT 0, selling_price DECIMAL(12,2) NOT NULL DEFAULT 0,
 quantity INT NOT NULL DEFAULT 0, reorder_level INT NOT NULL DEFAULT 5, image_url VARCHAR(500),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY(category_id) REFERENCES categories(id) ON DELETE SET NULL,
 FOREIGN KEY(supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
 INDEX idx_product_name(name), INDEX idx_product_sku(sku)
);
CREATE TABLE IF NOT EXISTS stock_movements (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL,
 movement_type ENUM('IN','OUT','ADJUSTMENT') NOT NULL, quantity INT NOT NULL,
 previous_quantity INT NOT NULL, new_quantity INT NOT NULL, reason VARCHAR(255),
 user_id INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(product_id) REFERENCES products(id),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS sales (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, invoice_no VARCHAR(40) NOT NULL UNIQUE,
 customer_name VARCHAR(150) NOT NULL, customer_email VARCHAR(190),
 subtotal DECIMAL(12,2) NOT NULL, tax DECIMAL(12,2) NOT NULL DEFAULT 0,
 total DECIMAL(12,2) NOT NULL, status ENUM('COMPLETED','CANCELLED','RETURNED') NOT NULL DEFAULT 'COMPLETED',
 user_id INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS sale_items (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, sale_id BIGINT NOT NULL, product_id INT NOT NULL,
 product_name VARCHAR(160) NOT NULL, quantity INT NOT NULL, unit_price DECIMAL(12,2) NOT NULL,
 line_total DECIMAL(12,2) NOT NULL,
 FOREIGN KEY(sale_id) REFERENCES sales(id) ON DELETE CASCADE,
 FOREIGN KEY(product_id) REFERENCES products(id)
);
CREATE TABLE IF NOT EXISTS purchases (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, purchase_no VARCHAR(40) NOT NULL UNIQUE,
 supplier_id INT NULL, total DECIMAL(12,2) NOT NULL,
 status ENUM('RECEIVED','PENDING','CANCELLED') NOT NULL DEFAULT 'RECEIVED',
 user_id INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS purchase_items (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, purchase_id BIGINT NOT NULL, product_id INT NOT NULL,
 quantity INT NOT NULL, unit_cost DECIMAL(12,2) NOT NULL, line_total DECIMAL(12,2) NOT NULL,
 FOREIGN KEY(purchase_id) REFERENCES purchases(id) ON DELETE CASCADE,
 FOREIGN KEY(product_id) REFERENCES products(id)
);
CREATE TABLE IF NOT EXISTS activity_logs (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, action VARCHAR(120) NOT NULL,
 details VARCHAR(500), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

INSERT IGNORE INTO categories(name,description) VALUES
('Electronics','Electronic devices and accessories'),
('Office Supplies','Stationery and office essentials'),
('Furniture','Office and home furniture'),
('Accessories','General accessories');

-- Shared workspace notifications; run the matching migration for existing databases.
CREATE TABLE IF NOT EXISTS notifications (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 type VARCHAR(32) NOT NULL DEFAULT 'activity', title VARCHAR(180) NOT NULL,
 message VARCHAR(500) NOT NULL, entity_type VARCHAR(40) NULL, entity_id BIGINT NULL,
 event_key VARCHAR(190) NULL, created_by INT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, resolved_at TIMESTAMP NULL DEFAULT NULL,
 UNIQUE KEY uq_notifications_event_key (event_key), KEY idx_notifications_created (created_at),
 KEY idx_notifications_resolved (resolved_at),
 CONSTRAINT fk_notifications_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS notification_reads (
 notification_id BIGINT UNSIGNED NOT NULL, user_id INT NOT NULL, read_at TIMESTAMP NULL DEFAULT NULL,
 dismissed_at TIMESTAMP NULL DEFAULT NULL, PRIMARY KEY (notification_id,user_id),
 KEY idx_notification_reads_user (user_id,dismissed_at),
 CONSTRAINT fk_notification_reads_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
 CONSTRAINT fk_notification_reads_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
