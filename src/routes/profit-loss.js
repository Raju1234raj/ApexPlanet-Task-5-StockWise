const router = require("express").Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");
router.use(auth);

function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "")); }
router.get("/", async (req, res, next) => {
  try {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
    const from = req.query.from || `${today.slice(0, 7)}-01`;
    const to = req.query.to || today;
    if (!validDate(from) || !validDate(to) || from > to)
      return res.status(400).json({ message: "Provide a valid date range (YYYY-MM-DD), with From on or before To." });

    const [[sales]] = await pool.execute(
      `SELECT
         (SELECT COALESCE(SUM(subtotal),0) FROM sales WHERE status='COMPLETED' AND DATE(created_at) BETWEEN ? AND ?) revenue,
         (SELECT COALESCE(SUM(si.quantity * si.unit_cost),0)
          FROM sale_items si JOIN sales s ON s.id=si.sale_id
          WHERE s.status='COMPLETED' AND DATE(s.created_at) BETWEEN ? AND ?) cogs,
         (SELECT COUNT(*) FROM sales WHERE status='COMPLETED' AND DATE(created_at) BETWEEN ? AND ?) sales_count`,
      [from, to, from, to, from, to]
    );
    const [[expense]] = await pool.execute(
      "SELECT COALESCE(SUM(amount),0) expenses,COUNT(*) expense_count FROM expenses WHERE expense_date BETWEEN ? AND ?", [from, to]
    );
    const grossProfit = Number(sales.revenue) - Number(sales.cogs);
    const netProfit = grossProfit - Number(expense.expenses);
    const margin = Number(sales.revenue) > 0 ? (netProfit / Number(sales.revenue)) * 100 : 0;

    const [monthly] = await pool.execute(
      `SELECT period,SUM(revenue) revenue,SUM(cogs) cogs,SUM(expenses) expenses,
              SUM(revenue)-SUM(cogs) gross_profit,
              SUM(revenue)-SUM(cogs)-SUM(expenses) net_profit
       FROM (
         SELECT DATE_FORMAT(created_at,'%Y-%m') period,SUM(subtotal) revenue,0 cogs,0 expenses
         FROM sales WHERE status='COMPLETED' AND DATE(created_at) BETWEEN ? AND ?
         GROUP BY DATE_FORMAT(created_at,'%Y-%m')
         UNION ALL
         SELECT DATE_FORMAT(s.created_at,'%Y-%m') period,0 revenue,SUM(si.quantity*si.unit_cost) cogs,0 expenses
         FROM sales s JOIN sale_items si ON si.sale_id=s.id
         WHERE s.status='COMPLETED' AND DATE(s.created_at) BETWEEN ? AND ?
         GROUP BY DATE_FORMAT(s.created_at,'%Y-%m')
         UNION ALL
         SELECT DATE_FORMAT(expense_date,'%Y-%m') period,0 revenue,0 cogs,SUM(amount) expenses
         FROM expenses WHERE expense_date BETWEEN ? AND ?
         GROUP BY DATE_FORMAT(expense_date,'%Y-%m')
       ) financial GROUP BY period ORDER BY period`, [from, to, from, to, from, to]
    );
    const [topProducts] = await pool.execute(
      `SELECT si.product_id,si.product_name,SUM(si.quantity) units_sold,
              SUM(si.line_total) revenue,SUM(si.quantity*si.unit_cost) cogs,
              SUM(si.line_total-(si.quantity*si.unit_cost)) gross_profit
       FROM sale_items si JOIN sales s ON s.id=si.sale_id
       WHERE s.status='COMPLETED' AND DATE(s.created_at) BETWEEN ? AND ?
       GROUP BY si.product_id,si.product_name ORDER BY gross_profit DESC LIMIT 20`, [from, to]
    );
    const [expenseBreakdown] = await pool.execute(
      "SELECT category,SUM(amount) amount,COUNT(*) entries FROM expenses WHERE expense_date BETWEEN ? AND ? GROUP BY category ORDER BY amount DESC", [from, to]
    );
    res.json({
      period: { from, to },
      revenue: Number(sales.revenue), cogs: Number(sales.cogs), grossProfit,
      expenses: Number(expense.expenses), netProfit, profitOrLoss: netProfit >= 0 ? "PROFIT" : "LOSS",
      profitMargin: margin, salesCount: sales.sales_count, expenseCount: expense.expense_count,
      monthly, topProducts, expenseBreakdown
    });
  } catch (err) { next(err); }
});
module.exports = router;
