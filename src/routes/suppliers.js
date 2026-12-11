const router=require("express").Router(),pool=require("../config/db"),auth=require("../middleware/auth");router.use(auth);
router.get("/",async(_q,res,next)=>{try{const [r]=await pool.query("SELECT * FROM suppliers ORDER BY name");res.json(r);}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{const b=req.body;if(!b.name?.trim())return res.status(400).json({message:"Supplier name required."});const [r]=await pool.execute("INSERT INTO suppliers(name,email,phone,address) VALUES(?,?,?,?)",[b.name.trim(),b.email||null,b.phone||null,b.address||null]);res.status(201).json({id:r.insertId,message:"Supplier created."});}catch(e){next(e);}});
router.put("/:id",async(req,res,next)=>{try{const b=req.body;await pool.execute("UPDATE suppliers SET name=?,email=?,phone=?,address=? WHERE id=?",[b.name,b.email||null,b.phone||null,b.address||null,req.params.id]);res.json({message:"Supplier updated."});}catch(e){next(e);}});
router.delete("/:id",async(req,res,next)=>{try{await pool.execute("DELETE FROM suppliers WHERE id=?",[req.params.id]);res.json({message:"Supplier deleted."});}catch(e){next(e);}});
module.exports=router;
