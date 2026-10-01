// Bookings Controller
const db = require('../db/database');

// Generate 4-digit numeric OTP for safety start
const generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

// Generate unique Booking ID like KWB-BBS-2026-4821
const generateBookingId = (cityId) => {
  let prefix = 'KWB';
  if (cityId.includes('bhubaneswar')) prefix += '-BBS';
  else if (cityId.includes('balasore')) prefix += '-BLS';
  else if (cityId.includes('bhadrak')) prefix += '-BDK';
  else if (cityId.includes('cuttack')) prefix += '-CTC';
  else if (cityId.includes('puri')) prefix += '-PRI';
  else if (cityId.includes('rourkela')) prefix += '-RKL';
  else prefix += '-ODI';

  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${randomSuffix}`;
};

const createBooking = (req, res) => {
  try {
    const {
      customer_name,
      customer_phone,
      customer_email,
      city_id,
      locality,
      pincode,
      address_line,
      landmark,
      alternate_phone,
      scheduled_date,
      time_slot,
      items,
      coupon_code,
      payment_method,
      notes
    } = req.body;

    // Validate inputs
    if (!customer_name || !customer_phone || !city_id || !locality || !scheduled_date || !time_slot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, phone, city, locality, scheduled date, and time slot.'
      });
    }

    const cleanPhone = customer_phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Please select at least one service.' });
    }

    // Calculate subtotal from database prices to prevent client-side tampering
    let subtotal = 0;
    const validatedItems = [];

    const serviceStmt = db.prepare('SELECT id, name, price FROM services WHERE id = ? AND is_active = 1');

    for (const item of items) {
      const dbService = serviceStmt.get(item.service_id);
      if (dbService) {
        const qty = parseInt(item.quantity, 10) || 1;
        const itemTotal = dbService.price * qty;
        subtotal += itemTotal;
        validatedItems.push({
          service_id: dbService.id,
          name: dbService.name,
          price: dbService.price,
          quantity: qty,
          item_total: itemTotal
        });
      }
    }

    if (validatedItems.length === 0) {
      return res.status(400).json({ success: false, message: 'None of the selected services were found.' });
    }

    // Safety fee
    const safety_fee = 29;

    // Apply coupon if provided
    let discount_amount = 0;
    let appliedCoupon = null;

    if (coupon_code) {
      const cpn = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(coupon_code.toUpperCase().trim());
      if (cpn && subtotal >= cpn.min_order_amount) {
        if (cpn.discount_type === 'percentage') {
          discount_amount = (subtotal * cpn.discount_value) / 100;
          if (cpn.max_discount && discount_amount > cpn.max_discount) {
            discount_amount = cpn.max_discount;
          }
        } else {
          discount_amount = cpn.discount_value;
        }
        discount_amount = Math.min(discount_amount, subtotal);
        appliedCoupon = cpn.code;
      }
    }

    const tax_amount = 0; // MVP flat pricing, all taxes included
    const total_amount = Math.max(0, subtotal - discount_amount + safety_fee + tax_amount);

    const bookingId = generateBookingId(city_id);
    const safetyOtp = generateOtp();

    // Auto-assign available technician for this city
    const availableTech = db.prepare(`
      SELECT id FROM technicians 
      WHERE city_id = ? AND is_available = 1 
      ORDER BY rating DESC 
      LIMIT 1
    `).get(city_id);

    const assignedTechId = availableTech ? availableTech.id : null;
    const initialStatus = assignedTechId ? 'assigned' : 'confirmed';

    const insertStmt = db.prepare(`
      INSERT INTO bookings (
        id, customer_name, customer_phone, customer_email, city_id, locality, pincode,
        address_line, landmark, alternate_phone, scheduled_date, time_slot,
        items, subtotal, discount_amount, safety_fee, tax_amount, total_amount,
        coupon_code, status, payment_method, payment_status, assigned_technician_id,
        safety_otp, notes, created_at, updated_at
      ) VALUES (
        @id, @customer_name, @customer_phone, @customer_email, @city_id, @locality, @pincode,
        @address_line, @landmark, @alternate_phone, @scheduled_date, @time_slot,
        @items, @subtotal, @discount_amount, @safety_fee, @tax_amount, @total_amount,
        @coupon_code, @status, @payment_method, @payment_status, @assigned_technician_id,
        @safety_otp, @notes, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
    `);

    insertStmt.run({
      id: bookingId,
      customer_name: customer_name.trim(),
      customer_phone: cleanPhone,
      customer_email: customer_email ? customer_email.trim() : null,
      city_id,
      locality: locality.trim(),
      pincode: (pincode || '751024').trim(),
      address_line: (address_line || locality).trim(),
      landmark: landmark ? landmark.trim() : null,
      alternate_phone: alternate_phone ? alternate_phone.trim() : null,
      scheduled_date,
      time_slot,
      items: JSON.stringify(validatedItems),
      subtotal,
      discount_amount,
      safety_fee,
      tax_amount,
      total_amount,
      coupon_code: appliedCoupon,
      status: initialStatus,
      payment_method: payment_method || 'pay_after_service',
      payment_status: payment_method === 'online_upi' ? 'paid' : 'pending',
      assigned_technician_id: assignedTechId,
      safety_otp: safetyOtp,
      notes: notes ? notes.trim() : null
    });

    // Fetch created booking with technician details
    const createdBooking = getBookingWithDetails(bookingId);

    res.status(201).json({
      success: true,
      message: `🎉 Booking confirmed! Your Kaamdar Bhaiya will arrive on ${scheduled_date} (${time_slot}).`,
      data: createdBooking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ success: false, message: 'Server error creating booking' });
  }
};

const getBookingById = (req, res) => {
  try {
    const { id } = req.params;
    const booking = getBookingWithDetails(id);

    if (!booking) {
      return res.status(404).json({ success: false, message: `Booking '${id}' not found` });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    console.error('Error retrieving booking:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving booking' });
  }
};

const getBookingsByPhone = (req, res) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const bookings = db.prepare(`
      SELECT b.*, l.city_name, l.city_name_odia, t.name as technician_name, t.phone as technician_phone
      FROM bookings b
      LEFT JOIN locations l ON b.city_id = l.id
      LEFT JOIN technicians t ON b.assigned_technician_id = t.id
      WHERE b.customer_phone LIKE ?
      ORDER BY b.created_at DESC
    `).all(`%${cleanPhone}%`);

    const formatted = bookings.map(b => ({
      ...b,
      items: JSON.parse(b.items || '[]')
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error('Error finding bookings by phone:', error);
    res.status(500).json({ success: false, message: 'Server error searching bookings' });
  }
};

const getBookings = (req, res) => {
  try {
    const { city_id, status, search, date } = req.query;

    let query = `
      SELECT b.*, l.city_name, l.city_name_odia, t.name as technician_name, t.phone as technician_phone
      FROM bookings b
      LEFT JOIN locations l ON b.city_id = l.id
      LEFT JOIN technicians t ON b.assigned_technician_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (city_id) {
      query += ` AND b.city_id = ?`;
      params.push(city_id);
    }

    if (status) {
      query += ` AND b.status = ?`;
      params.push(status);
    }

    if (date) {
      query += ` AND b.scheduled_date = ?`;
      params.push(date);
    }

    if (search) {
      query += ` AND (b.id LIKE ? OR b.customer_name LIKE ? OR b.customer_phone LIKE ? OR b.locality LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    query += ` ORDER BY b.created_at DESC`;

    const bookings = db.prepare(query).all(...params);

    const formatted = bookings.map(b => ({
      ...b,
      items: JSON.parse(b.items || '[]')
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving bookings' });
  }
};

const updateBookingStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { status, assigned_technician_id, payment_status, notes } = req.body;

    const allowedStatuses = ['pending', 'confirmed', 'assigned', 'en_route', 'in_progress', 'completed', 'cancelled'];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` });
    }

    let updates = ['updated_at = CURRENT_TIMESTAMP'];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (assigned_technician_id) {
      updates.push('assigned_technician_id = ?');
      params.push(assigned_technician_id);
    }

    if (payment_status) {
      updates.push('payment_status = ?');
      params.push(payment_status);
    }

    if (notes) {
      updates.push('notes = ?');
      params.push(notes);
    }

    params.push(id);

    const result = db.prepare(`
      UPDATE bookings 
      SET ${updates.join(', ')} 
      WHERE id = ?
    `).run(...params);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const updated = getBookingWithDetails(id);
    res.json({
      success: true,
      message: `Booking ${id} status updated to ${status || 'updated'}!`,
      data: updated
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ success: false, message: 'Server error updating booking' });
  }
};

// Helper: retrieve full booking record with parsed JSON and technician details
function getBookingWithDetails(id) {
  const row = db.prepare(`
    SELECT 
      b.*,
      l.city_name,
      l.city_name_odia,
      l.city_name_hindi,
      l.average_eta_minutes,
      t.name as technician_name,
      t.phone as technician_phone,
      t.specialty as technician_specialty,
      t.rating as technician_rating,
      t.jobs_completed as technician_jobs,
      t.photo_url as technician_photo,
      t.police_verified as technician_verified
    FROM bookings b
    LEFT JOIN locations l ON b.city_id = l.id
    LEFT JOIN technicians t ON b.assigned_technician_id = t.id
    WHERE b.id = ?
  `).get(id);

  if (!row) return null;

  return {
    ...row,
    items: JSON.parse(row.items || '[]'),
    technician: row.assigned_technician_id ? {
      id: row.assigned_technician_id,
      name: row.technician_name,
      phone: row.technician_phone,
      specialty: row.technician_specialty,
      rating: row.technician_rating,
      jobs_completed: row.technician_jobs,
      photo_url: row.technician_photo,
      police_verified: Boolean(row.technician_verified)
    } : null
  };
}

module.exports = {
  createBooking,
  getBookingById,
  getBookingsByPhone,
  getBookings,
  updateBookingStatus
};
