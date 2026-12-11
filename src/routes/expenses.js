const router = require("express").Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");
const log = require("../utils/log");
const { notify } = require("../utils/notifications");
router.use(auth);

router.get("/categories", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT name FROM expense_categories WHERE is_active=1 UNION SELECT DISTINCT category AS name FROM expenses ORDER BY name"
    );
    res.json(rows);
  } catch (err) { next(err); }
});

router.get("/", async (req, res, next) => {
  try {
    const { from, to, category } = req.query;
    let sql = "SELECT e.*,u.name created_by_name FROM expenses e LEFT JOIN users u ON u.id=e.user_id WHERE 1=1";
    const params = [];
    if (from) { sql += " AND e.expense_date >= ?"; params.push(from); }
    if (to) { sql += " AND e.expense_date <= ?"; params.push(to); }
    if (category) { sql += " AND e.category = ?"; params.push(category); }
    sql += " ORDER BY e.expense_date DESC,e.id DESC LIMIT 1000";
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, category, amount, expense_date, payment_method, reference_no, notes } = req.body;
    const value = Number(amount);
    const methods = ["Cash", "Bank Transfer", "UPI", "Card", "Other"];
    if (!title?.trim() || !category?.trim() || !Number.isFinite(value) || value <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(expense_date || "")) || !methods.includes(payment_method || "Other"))
      return res.status(400).json({ message: "Enter a title, category, positive amount, valid date and supported payment method." });
    const [result] = await pool.execute(
      "INSERT INTO expenses(title,category,amount,expense_date,payment_method,reference_no,notes,user_id) VALUES(?,?,?,?,?,?,?,?)",
      [title.trim(), category.trim(), value, expense_date, payment_method || "Other", reference_no || null, notes || null, req.user.id]
    );
    await log(req.user.id, "Expense recorded", `${title.trim()} · ₹${value.toFixed(2)}`);
    await notify({type:"expense",title:"Expense recorded",message:`${title.trim()} · ₹${value.toFixed(2)} · ${category.trim()}`,entityType:"expense",entityId:result.insertId,createdBy:req.user.id});
    res.status(201).json({ id: result.insertId, message: "Expense recorded successfully." });
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { title, category, amount, expense_date, payment_method, reference_no, notes } = req.body;
    const value = Number(amount);
    const methods = ["Cash", "Bank Transfer", "UPI", "Card", "Other"];
    if (!title?.trim() || !category?.trim() || !Number.isFinite(value) || value <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(String(expense_date || "")) || !methods.includes(payment_method || "Other"))
      return res.status(400).json({ message: "Enter a title, category, positive amount, valid date and supported payment method." });
    const [existing] = await pool.execute("SELECT id FROM expenses WHERE id=?", [req.params.id]);
    if (!existing.length) return res.status(404).json({ message: "Expense not found." });
    await pool.execute(
      "UPDATE expenses SET title=?,category=?,amount=?,expense_date=?,payment_method=?,reference_no=?,notes=? WHERE id=?",
      [title.trim(), category.trim(), value, expense_date, payment_method || "Other", reference_no || null, notes || null, req.params.id]
    );
    await log(req.user.id, "Expense updated", title.trim());
    res.json({ message: "Expense updated successfully." });
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const [rows] = await pool.execute("SELECT title FROM expenses WHERE id=?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: "Expense not found." });
    await pool.execute("DELETE FROM expenses WHERE id=?", [req.params.id]);
    await log(req.user.id, "Expense deleted", rows[0].title);
    res.json({ message: "Expense deleted successfully." });
  } catch (err) { next(err); }
});

module.exports = router;
