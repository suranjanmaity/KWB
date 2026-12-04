// Reviews Controller
const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

const getReviews = async (req, res) => {
  try {
    const { city, limit } = req.query;
    let query = 'SELECT * FROM reviews';
    const params = [];

    if (city) {
      query += ' WHERE city LIKE ?';
      params.push(`%${city}%`);
    }

    query += ' ORDER BY created_at DESC';

    if (limit) {
      query += ' LIMIT ?';
      params.push(parseInt(limit, 10));
    }

    const reviews = await db.queryAll(query, params);
    res.json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving reviews' });
  }
};

const createReview = async (req, res) => {
  try {
    const { customer_name, city, service_name, rating, comment, booking_id } = req.body;

    if (!customer_name || !city || !service_name || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide all review fields' });
    }

    const id = `rev-${uuidv4().substring(0, 8)}`;
    await db.execute(`
      INSERT INTO reviews (id, booking_id, customer_name, city, service_name, rating, comment, verified_customer)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `, [id, booking_id || null, customer_name.trim(), city.trim(), service_name.trim(), parseInt(rating, 10), comment.trim()]);

    res.status(201).json({
      success: true,
      message: 'Thank you for your valuable feedback! Your review helps our Bhaiyas improve.',
      data: { id, customer_name, rating, comment }
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ success: false, message: 'Server error creating review' });
  }
};

module.exports = {
  getReviews,
  createReview
};
