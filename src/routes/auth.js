const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const auth = require("../middleware/auth");

router.post("/register", async (req,res,next) => {
  try {
    const {name,email,password} = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8)
      return res.status(400).json({message:"Name, email and password (minimum 8 characters) are required."});
    const [count] = await pool.query("SELECT COUNT(*) AS total FROM users");
    const role = Number(count[0].total) === 0 ? "admin" : "staff";
    const [exists] = await pool.execute("SELECT id FROM users WHERE email=?", [email.toLowerCase()]);
    if (exists.length) return res.status(409).json({message:"Email is already registered."});
    const hash = await bcrypt.hash(password, 12);
    const [r] = await pool.execute("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)",
      [name.trim(),email.toLowerCase(),hash,role]);
    res.status(201).json({message:"Account created. Please sign in.",userId:r.insertId,role});
  } catch(e) { next(e); }
});
router.post("/login", async (req,res,next) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM users WHERE email=?",[(req.body.email||"").toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(req.body.password||"",rows[0].password_hash)))
      return res.status(401).json({message:"Invalid email or password."});
    const u=rows[0];
    const token=jwt.sign({id:u.id,name:u.name,email:u.email,role:u.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"8h"});
    res.json({token,user:{id:u.id,name:u.name,email:u.email,role:u.role}});
  } catch(e) { next(e); }
});
router.get("/me",auth,(req,res)=>res.json({user:req.user}));
module.exports=router;
