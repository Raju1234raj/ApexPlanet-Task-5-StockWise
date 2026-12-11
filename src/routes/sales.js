const router = require("express").Router();
const pool = require("../config/db");
const auth = require("../middleware/auth");
const log = require("../utils/log");
const { notify } = require("../utils/notifications");
router.use(auth);

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT * FROM sales ORDER BY created_at DESC LIMIT 500");
    res.json(rows);
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const [[sale]] = await pool.execute("SELECT * FROM sales WHERE id=?", [req.params.id]);
    if (!sale) return res.status(404).json({ message: "Sale not found." });
    const [items] = await pool.execute("SELECT * FROM sale_items WHERE sale_id=?", [req.params.id]);
    res.json({ sale, items });
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { customer_name, customer_email, items, tax_rate = 0 } = req.body;
    if (!customer_name?.trim() || !Array.isArray(items) || !items.length)
      return res.status(400).json({ message: "Customer and at least one item are required." });
    const taxRate = Number(tax_rate);
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100)
      return res.status(400).json({ message: "Tax rate must be between 0 and 100." });

    await conn.beginTransaction();
    let subtotal = 0;
    const prepared = [];
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) throw Object.assign(new Error("Invalid quantity."), { status: 400 });
      const [rows] = await conn.execute(
        "SELECT id,name,selling_price,cost_price,quantity FROM products WHERE id=? FOR UPDATE", [item.product_id]
      );
      if (!rows.length) throw Object.assign(new Error("Product not found."), { status: 404 });
      const product = rows[0];
      if (product.quantity < qty) throw Object.assign(new Error(`Insufficient stock for ${product.name}.`), { status: 400 });
      const line = Number(product.selling_price) * qty;
      subtotal += line;
      prepared.push({ product, qty, line });
    }

    const tax = subtotal * taxRate / 100;
    const total = subtotal + tax;
    const invoice = `INV-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`;
    const [sale] = await conn.execute(
      "INSERT INTO sales(invoice_no,customer_name,customer_email,subtotal,tax,total,user_id) VALUES(?,?,?,?,?,?,?)",
      [invoice, customer_name.trim(), customer_email || null, subtotal, tax, total, req.user.id]
    );

    for (const item of prepared) {
      const nextQty = item.product.quantity - item.qty;
      await conn.execute(
        "INSERT INTO sale_items(sale_id,product_id,product_name,quantity,unit_price,unit_cost,line_total) VALUES(?,?,?,?,?,?,?)",
        [sale.insertId, item.product.id, item.product.name, item.qty, item.product.selling_price, item.product.cost_price, item.line]
      );
      await conn.execute("UPDATE products SET quantity=? WHERE id=?", [nextQty, item.product.id]);
      await conn.execute(
        "INSERT INTO stock_movements(product_id,movement_type,quantity,previous_quantity,new_quantity,reason,user_id) VALUES(?,'OUT',?,?,?,'Sale',?)",
        [item.product.id, item.qty, item.product.quantity, nextQty, req.user.id]
      );
    }

    await conn.commit();
    await log(req.user.id, "Sale completed", invoice);
    await notify({type:"sale",title:"Sale completed",message:`${invoice} · ${customer_name.trim()} · ₹${total.toFixed(2)}`,entityType:"sale",entityId:sale.insertId,createdBy:req.user.id});
    res.status(201).json({ id: sale.insertId, invoice_no: invoice, subtotal, tax, total, message: "Sale completed." });
  } catch (err) {
    try { await conn.rollback(); } catch (_) {}
    next(err);
  } finally { conn.release(); }
});

module.exports = router;
