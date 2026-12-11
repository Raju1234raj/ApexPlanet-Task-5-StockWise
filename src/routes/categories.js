const router=require("express").Router(),pool=require("../config/db"),auth=require("../middleware/auth");router.use(auth);
router.get("/",async(_q,res,next)=>{try{const [r]=await pool.query("SELECT * FROM categories ORDER BY name");res.json(r);}catch(e){next(e);}});
router.post("/",async(req,res,next)=>{try{if(!req.body.name?.trim())return res.status(400).json({message:"Category name required."});const [r]=await pool.execute("INSERT INTO categories(name,description) VALUES(?,?)",[req.body.name.trim(),req.body.description||null]);res.status(201).json({id:r.insertId});}catch(e){if(e.code==="ER_DUP_ENTRY")return res.status(409).json({message:"Category already exists."});next(e);}});
router.delete("/:id",async(req,res,next)=>{try{await pool.execute("DELETE FROM categories WHERE id=?",[req.params.id]);res.json({message:"Category deleted."});}catch(e){next(e);}});
module.exports=router;
