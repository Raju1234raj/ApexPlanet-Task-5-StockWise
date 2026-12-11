require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const rateLimit = require("express-rate-limit");
const pool = require("./src/config/db");

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5000" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ success: true, api: "online", database: "connected" }); }
  catch { res.status(503).json({ success: false, api: "online", database: "disconnected", message: "Check MySQL configuration." }); }
});

app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/dashboard", require("./src/routes/dashboard"));
app.use("/api/products", require("./src/routes/products"));
app.use("/api/categories", require("./src/routes/categories"));
app.use("/api/suppliers", require("./src/routes/suppliers"));
app.use("/api/inventory", require("./src/routes/inventory"));
app.use("/api/sales", require("./src/routes/sales"));
app.use("/api/purchases", require("./src/routes/purchases"));
app.use("/api/reports", require("./src/routes/reports"));
app.use("/api/expenses", require("./src/routes/expenses"));
app.use("/api/profit-loss", require("./src/routes/profit-loss"));
app.use("/api/notifications", require("./src/routes/notifications"));

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});
const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`StockWise running at http://localhost:${port}`));
