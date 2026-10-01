// Customer Queries & Emergency Callback Controller
const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

const createQuery = (req, res) => {
  try {
    const { name, phone, city, service_needed, query_type, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, phone, and message' });
    }

    // Clean phone number
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit mobile number' });
    }

    const id = `qry-${uuidv4().substring(0, 8)}`;
    const qType = query_type || 'general_inquiry';
    const chosenCity = city || 'Bhubaneswar';

    db.prepare(`
      INSERT INTO queries (id, name, phone, city, service_needed, query_type, message, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'open', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).run(id, name.trim(), phone.trim(), chosenCity, service_needed || 'General Inquiry', qType, message.trim());

    let responseMessage = 'Your query has been recorded. Our Odisha support team will connect with you shortly.';
    if (qType === 'emergency_callback') {
      responseMessage = 'Emergency callback request received! A Kaam Wale Bhaiya supervisor will call you within 15 minutes.';
    }

    res.status(201).json({
      success: true,
      message: responseMessage,
      data: {
        id,
        name,
        phone,
        city: chosenCity,
        query_type: qType,
        status: 'open'
      }
    });
  } catch (error) {
    console.error('Error creating query:', error);
    res.status(500).json({ success: false, message: 'Server error registering support query' });
  }
};

const getQueries = (req, res) => {
  try {
    const { status, city } = req.query;
    let query = 'SELECT * FROM queries';
    const params = [];
    const conditions = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (city) {
      conditions.push('city LIKE ?');
      params.push(`%${city}%`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ' ORDER BY created_at DESC';

    const queries = db.prepare(query).all(...params);
    res.json({ success: true, count: queries.length, data: queries });
  } catch (error) {
    console.error('Error fetching queries:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving queries' });
  }
};

const updateQueryStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ['open', 'contacted', 'resolved'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be open, contacted, or resolved' });
    }

    const result = db.prepare(`
      UPDATE queries 
      SET status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    res.json({ success: true, message: `Query status updated to ${status}` });
  } catch (error) {
    console.error('Error updating query status:', error);
    res.status(500).json({ success: false, message: 'Server error updating query status' });
  }
};

module.exports = {
  createQuery,
  getQueries,
  updateQueryStatus
};
