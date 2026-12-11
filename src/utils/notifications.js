const pool = require('../config/db');
async function notify({type='activity',title,message,entityType=null,entityId=null,eventKey=null,createdBy=null}) {
  try { await pool.execute(
    `INSERT INTO notifications(type,title,message,entity_type,entity_id,event_key,created_by)
     VALUES(?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE created_at=IF(resolved_at IS NOT NULL,CURRENT_TIMESTAMP,created_at),title=VALUES(title),message=VALUES(message),resolved_at=NULL`,
    [type,title,message,entityType,entityId,eventKey,createdBy]
  ); } catch (err) { console.error("Notification could not be saved:", err.message); }
}
module.exports = { notify };
