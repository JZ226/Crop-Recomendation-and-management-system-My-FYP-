const db = require('../config/db')

const logActivity = async (text, type = 'success', userId = null) => {
  try {
    await db.query(
      `INSERT INTO activities (text, type, user_id, created_at)
       VALUES ($1, $2, $3, NOW())`,
      [text, type, userId]
    )
  } catch (err) {
    console.error('Failed to log activity:', err.message)
  }
}

module.exports = logActivity