// Technicians / Kaamdar Bhaiyas Controller
const db = require('../db/database');

const getTechnicians = async (req, res) => {
  try {
    const { city_id } = req.query;
    let query = `
      SELECT t.*, l.city_name, l.city_name_odia 
      FROM technicians t
      JOIN locations l ON t.city_id = l.id
      WHERE t.is_available = 1
    `;
    const params = [];

    if (city_id) {
      query += ` AND t.city_id = ?`;
      params.push(city_id);
    }

    query += ` ORDER BY t.rating DESC, t.jobs_completed DESC`;

    const techs = await db.queryAll(query, params);
    res.json({ success: true, count: techs.length, data: techs });
  } catch (error) {
    console.error('Error fetching technicians:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving technicians' });
  }
};

const getTechnicianById = async (req, res) => {
  try {
    const { id } = req.params;
    const tech = await db.queryOne(`
      SELECT t.*, l.city_name, l.city_name_odia 
      FROM technicians t
      JOIN locations l ON t.city_id = l.id
      WHERE t.id = ?
    `, [id]);

    if (!tech) {
      return res.status(404).json({ success: false, message: 'Technician not found' });
    }

    res.json({ success: true, data: tech });
  } catch (error) {
    console.error('Error fetching technician:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving technician' });
  }
};

module.exports = {
  getTechnicians,
  getTechnicianById
};
