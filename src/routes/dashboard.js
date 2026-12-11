const router=require("express").Router(),pool=require("../config/db"),auth=require("../middleware/auth");
router.use(auth);
router.get("/",async(_req,res,next)=>{try{
 const [[p]]=await pool.query("SELECT COUNT(*) totalProducts,COALESCE(SUM(quantity),0) totalUnits,COALESCE(SUM(quantity*cost_price),0) inventoryValue,COALESCE(SUM(quantity<=reorder_level),0) lowStock FROM products");
 const [[s]]=await pool.query("SELECT COUNT(*) orders,COALESCE(SUM(total),0) revenue FROM sales WHERE status='COMPLETED' AND created_at>=DATE_FORMAT(CURDATE(),'%Y-%m-01')");
 const now = new Date();
 const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 const from = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`, to = isoLocal(now);
 const [[finance]] = await pool.execute(
   `SELECT
      (SELECT COALESCE(SUM(subtotal),0) FROM sales WHERE status='COMPLETED' AND DATE(created_at) BETWEEN ? AND ?) revenue,
      (SELECT COALESCE(SUM(si.quantity*si.unit_cost),0) FROM sale_items si JOIN sales s ON s.id=si.sale_id WHERE s.status='COMPLETED' AND DATE(s.created_at) BETWEEN ? AND ?) cogs,
      (SELECT COALESCE(SUM(amount),0) FROM expenses WHERE expense_date BETWEEN ? AND ?) expenses`,
   [from,to,from,to,from,to]
 );
 const grossProfit = Number(finance.revenue)-Number(finance.cogs);
 const netProfit = grossProfit-Number(finance.expenses);
 const [recent]=await pool.query("SELECT id,invoice_no,customer_name,total,status,created_at FROM sales ORDER BY created_at DESC LIMIT 6");
 const [low]=await pool.query("SELECT id,name,sku,quantity,reorder_level FROM products WHERE quantity<=reorder_level ORDER BY quantity LIMIT 6");
 const [monthly]=await pool.query("SELECT DATE_FORMAT(created_at,'%b %Y') month,SUM(subtotal) revenue FROM sales WHERE status='COMPLETED' AND created_at>=DATE_SUB(CURDATE(),INTERVAL 5 MONTH) GROUP BY YEAR(created_at),MONTH(created_at),DATE_FORMAT(created_at,'%b %Y') ORDER BY MIN(created_at)");
 res.json({...p,monthOrders:s.orders,monthRevenue:Number(finance.revenue),monthCogs:Number(finance.cogs),monthGrossProfit:grossProfit,monthExpenses:Number(finance.expenses),monthNetProfit:netProfit,recent,lowStockProducts:low,monthly});
 }catch(e){next(e);}});
module.exports=router;
