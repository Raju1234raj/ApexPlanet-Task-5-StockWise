const pool = require("../config/db");
module.exports = async (userId, action, details = "") => {
  await pool.execute("INSERT INTO activity_logs(user_id,action,details) VALUES(?,?,?)",
    [userId || null, action, String(details).slice(0, 500)]);
};
