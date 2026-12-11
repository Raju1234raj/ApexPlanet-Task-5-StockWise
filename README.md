# ApexPlanet Internship – Task 5
# StockWise – Smart Inventory Management System

## 📌 Project Overview

StockWise is a full-stack Smart Inventory Management System developed as part of **Task 5 of the ApexPlanet Internship**.

The application helps businesses manage inventory, track stock levels, record sales and purchases, monitor expenses, and analyze business performance through an interactive dashboard.

## 🎯 Objectives

- Develop a full-stack inventory management application.
- Implement product and stock management.
- Manage sales, purchases, and suppliers.
- Track business expenses.
- Generate Profit & Loss reports.
- Provide real-time stock alerts and notifications.
- Build a responsive and user-friendly dashboard.

## ✨ Features

### 1. Dashboard
- Overview of inventory and business performance.
- Sales and purchase summaries.
- Interactive charts and analytics.

### 2. Product Management
- Add, edit, and delete products.
- Manage product categories.
- Track available stock and product details.

### 3. Sales Management
- Record customer sales.
- Manage sales transactions.
- Validate product stock availability.
- Generate invoices.

### 4. Purchase Management
- Record purchases from suppliers.
- Update inventory after purchases.
- Maintain purchase records.

### 5. Supplier Management
- Add and manage supplier details.
- Maintain supplier information.

### 6. Expense Management
- Record and manage business expenses.
- Organize expenses by category.
- View expense records.

### 7. Profit & Loss Analytics
- Calculate revenue and cost of goods sold.
- View gross profit and net profit or loss.
- Analyze financial performance over selected periods.

### 8. Notification Centre
- Persistent notification history.
- Unread notification counter.
- Low-stock and out-of-stock alerts.
- Notifications for business activities.
- Mark notifications as read and manage notification history.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework and APIs |
| MySQL | Database management |
| JWT | Authentication |
| bcrypt | Password hashing |
| Chart.js | Dashboard charts |
| Nodemon | Development server |

## 📂 Project Structure

```text
StockWise/
│
├── database/
│   └── migrations/
│
├── public/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── index.html
│
├── src/
│   ├── middleware/
│   ├── routes/
│   └── config/
│
├── .env.example
├── package.json
├── server.js
└── README.md
```

*Note: The structure above is a simplified overview.*

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Node.js
- MySQL Server
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the Project

```bash
cd ApexPlanet-Task-5-StockWise/StockWise
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Copy the example environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your MySQL credentials and application settings.

### Step 5: Configure MySQL Database

Create the database:

```sql
CREATE DATABASE stockwise_db;
```

Import the main database schema and run the required migration files from the `database/migrations/` folder.

Run each migration only once, in the order specified by the project setup instructions.

### Step 6: Start the Application

```bash
npm run dev
```

### Step 7: Open in Browser

```text
http://localhost:5000
```

## 🔐 Security Features

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- Environment-based configuration.

## 📊 Project Highlights

- Full-stack web application.
- MySQL database integration.
- Interactive dashboard.
- Inventory and transaction management.
- Financial reporting.
- Persistent notification system.
- Responsive user interface.

## 🎓 Internship Information

**Organization:** ApexPlanet Software Pvt. Ltd.  
**Program:** Internship  
**Task:** Task 5  
**Project:** StockWise – Smart Inventory Management System

## 👨‍💻 Developer

**Developed as part of the ApexPlanet Internship – Task 5.**

---

⭐ If you find this project useful, consider giving the repository a star!
