const router=require('express').Router();
const pool=require('../config/db');
const auth=require('../middleware/auth');
const {notify}=require('../utils/notifications');
router.use(auth);

// Refresh shared stock alerts. Each alert is visible to every signed-in workspace user.
async function syncStockAlerts(){
  const [rows]=await pool.query('SELECT id,name,sku,quantity,reorder_level FROM products WHERE quantity<=reorder_level');
  const [all]=await pool.query('SELECT id FROM products');
  const active=new Set(rows.map(p=>`${p.id}:${Number(p.quantity)===0?'out':'low'}`));
  for(const p of rows){
    const out=Number(p.quantity)===0;
    await notify({type:out?'out_of_stock':'low_stock',title:out?'Product out of stock':'Low stock alert',message:`${p.name} (${p.sku}) has ${p.quantity} units. Reorder level: ${p.reorder_level}.`,entityType:'product',entityId:p.id,eventKey:`stock:${p.id}:${out?'out':'low'}`});
  }
  // Resolve alerts when the product is replenished or no longer in that alert state.
  for(const p of all){
    const [n]=await pool.execute('SELECT id,event_key FROM notifications WHERE entity_type="product" AND entity_id=? AND resolved_at IS NULL AND type IN ("low_stock","out_of_stock")',[p.id]);
    for(const a of n){if(!active.has(a.event_key.replace('stock:','')))await pool.execute('UPDATE notifications SET resolved_at=NOW() WHERE id=?',[a.id]);}
  }
}
router.get('/',async(req,res,next)=>{try{
  await syncStockAlerts();
  const [rows]=await pool.execute(`SELECT n.*,r.read_at,
    CASE WHEN r.read_at IS NULL THEN 1 ELSE 0 END AS unread
    FROM notifications n LEFT JOIN notification_reads r ON r.notification_id=n.id AND r.user_id=?
    WHERE (r.dismissed_at IS NULL) AND (n.resolved_at IS NULL OR n.type NOT IN ('low_stock','out_of_stock'))
    ORDER BY n.created_at DESC LIMIT 100`,[req.user.id]);
  const unread=rows.reduce((a,n)=>a+(!n.read_at?1:0),0);res.json({items:rows,unread});
}catch(e){next(e);}});
router.get('/history',async(req,res,next)=>{try{const [rows]=await pool.execute(`SELECT n.*,r.read_at FROM notifications n LEFT JOIN notification_reads r ON r.notification_id=n.id AND r.user_id=? WHERE r.dismissed_at IS NULL ORDER BY n.created_at DESC LIMIT 500`,[req.user.id]);res.json(rows);}catch(e){next(e);}});
router.patch('/:id/read',async(req,res,next)=>{try{await pool.execute(`INSERT INTO notification_reads(notification_id,user_id,read_at) VALUES(?,?,NOW()) ON DUPLICATE KEY UPDATE read_at=NOW()`,[req.params.id,req.user.id]);res.json({message:'Marked as read.'});}catch(e){next(e);}});
router.patch('/read-all',async(req,res,next)=>{try{await pool.execute(`INSERT INTO notification_reads(notification_id,user_id,read_at) SELECT id,?,NOW() FROM notifications WHERE resolved_at IS NULL ON DUPLICATE KEY UPDATE read_at=NOW()`,[req.user.id]);res.json({message:'All notifications marked as read.'});}catch(e){next(e);}});
router.delete('/:id',async(req,res,next)=>{try{await pool.execute(`INSERT INTO notification_reads(notification_id,user_id,dismissed_at) VALUES(?,?,NOW()) ON DUPLICATE KEY UPDATE dismissed_at=NOW()`,[req.params.id,req.user.id]);res.json({message:'Notification removed from your list.'});}catch(e){next(e);}});
router.delete('/',async(req,res,next)=>{try{await pool.execute(`INSERT INTO notification_reads(notification_id,user_id,dismissed_at) SELECT id,?,NOW() FROM notifications ON DUPLICATE KEY UPDATE dismissed_at=NOW()`,[req.user.id]);res.json({message:'Notification history cleared for your account.'});}catch(e){next(e);}});
module.exports=router;
