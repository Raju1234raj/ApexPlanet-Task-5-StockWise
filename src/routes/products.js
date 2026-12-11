const router=require("express").Router(),pool=require("../config/db"),auth=require("../middleware/auth"),log=require("../utils/log"),{notify}=require("../utils/notifications");
router.use(auth);
router.get("/",async(req,res,next)=>{try{const q=`%${(req.query.q||"").trim()}%`;const [r]=await pool.execute(
 "SELECT p.*,c.name category_name,s.name supplier_name FROM products p LEFT JOIN categories c ON c.id=p.category_id LEFT JOIN suppliers s ON s.id=p.supplier_id WHERE p.name LIKE ? OR p.sku LIKE ? OR COALESCE(p.barcode,'') LIKE ? ORDER BY p.created_at DESC",[q,q,q]);res.json(r);}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{const b=req.body;if(!b.sku?.trim()||!b.name?.trim())return res.status(400).json({message:"SKU and product name are required."});
 const [r]=await pool.execute("INSERT INTO products(sku,barcode,name,description,category_id,supplier_id,cost_price,selling_price,quantity,reorder_level,image_url) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
 [b.sku.trim(),b.barcode||null,b.name.trim(),b.description||null,b.category_id||null,b.supplier_id||null,Math.max(0,Number(b.cost_price)||0),Math.max(0,Number(b.selling_price)||0),Math.max(0,Math.floor(Number(b.quantity)||0)),Math.max(0,Math.floor(Number(b.reorder_level)||0)),b.image_url||null]);
 if(Number(b.quantity)>0)await pool.execute("INSERT INTO stock_movements(product_id,movement_type,quantity,previous_quantity,new_quantity,reason,user_id) VALUES(?,'IN',?,0,?,'Opening stock',?)",[r.insertId,Number(b.quantity),Number(b.quantity),req.user.id]);
 await log(req.user.id,"Product created",b.name);await notify({type:"product",title:"Product added",message:`${b.name} (${b.sku}) was added to the catalogue.`,entityType:"product",entityId:r.insertId,createdBy:req.user.id});res.status(201).json({id:r.insertId,message:"Product created."});
 }catch(e){if(e.code==="ER_DUP_ENTRY")return res.status(409).json({message:"SKU already exists."});next(e);}});
router.put("/:id",async(req,res,next)=>{try{const b=req.body;await pool.execute("UPDATE products SET sku=?,barcode=?,name=?,description=?,category_id=?,supplier_id=?,cost_price=?,selling_price=?,reorder_level=?,image_url=? WHERE id=?",
 [b.sku,b.barcode||null,b.name,b.description||null,b.category_id||null,b.supplier_id||null,Math.max(0,Number(b.cost_price)||0),Math.max(0,Number(b.selling_price)||0),Math.max(0,Number(b.reorder_level)||0),b.image_url||null,req.params.id]);
 await log(req.user.id,"Product updated",b.name);res.json({message:"Product updated."});}catch(e){next(e);}});
router.delete("/:id",async(req,res,next)=>{try{const [r]=await pool.execute("DELETE FROM products WHERE id=?",[req.params.id]);if(!r.affectedRows)return res.status(404).json({message:"Product not found."});await log(req.user.id,"Product deleted",`Product ${req.params.id}`);res.json({message:"Product deleted."});}
 catch(e){if(e.code==="ER_ROW_IS_REFERENCED_2")return res.status(409).json({message:"Product has transaction history and cannot be deleted. Adjust its stock to zero instead."});next(e);}});
module.exports=router;
