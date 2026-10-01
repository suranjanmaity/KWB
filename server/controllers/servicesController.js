// Services & Categories Controller
const db = require('../db/database');

const getCategories = (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, COUNT(s.id) as service_count
      FROM categories c
      LEFT JOIN services s ON c.id = s.category_id AND s.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `).all();

    res.json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving categories' });
  }
};

const getServices = (req, res) => {
  try {
    const { category_id, q, limit } = req.query;

    let query = `
      SELECT s.*, c.name as category_name, c.slug as category_slug
      FROM services s
      JOIN categories c ON s.category_id = c.id
      WHERE s.is_active = 1
    `;
    const params = [];

    if (category_id) {
      query += ` AND (s.category_id = ? OR c.slug = ?)`;
      params.push(category_id, category_id);
    }

    if (q) {
      query += ` AND (
        s.name LIKE ? OR 
        s.name_odia LIKE ? OR 
        s.name_hindi LIKE ? OR 
        s.short_description LIKE ? OR
        c.name LIKE ?
      )`;
      const searchTerm = `%${q}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY s.rating DESC, s.review_count DESC`;

    if (limit) {
      query += ` LIMIT ?`;
      params.push(parseInt(limit, 10));
    }

    const services = db.prepare(query).all(...params);

    const formattedServices = services.map(srv => ({
      ...srv,
      inclusions: JSON.parse(srv.inclusions || '[]'),
      exclusions: JSON.parse(srv.exclusions || '[]')
    }));

    res.json({
      success: true,
      count: formattedServices.length,
      data: formattedServices
    });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving services' });
  }
};

const getServiceBySlugOrId = (req, res) => {
  try {
    const { identifier } = req.params;

    const srv = db.prepare(`
      SELECT s.*, c.name as category_name, c.slug as category_slug
      FROM services s
      JOIN categories c ON s.category_id = c.id
      WHERE s.id = ? OR s.slug = ?
    `).get(identifier, identifier);

    if (!srv) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    res.json({
      success: true,
      data: {
        ...srv,
        inclusions: JSON.parse(srv.inclusions || '[]'),
        exclusions: JSON.parse(srv.exclusions || '[]')
      }
    });
  } catch (error) {
    console.error('Error fetching service details:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving service' });
  }
};

module.exports = {
  getCategories,
  getServices,
  getServiceBySlugOrId
};
