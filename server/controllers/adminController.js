// Admin & Operations Analytics Controller
const db = require('../db/database');

const getMetrics = (req, res) => {
  try {
    // 1. Total bookings count
    const totalBookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get().count;

    // 2. Active bookings (assigned, en_route, in_progress)
    const activeBookings = db.prepare(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE status IN ('confirmed', 'assigned', 'en_route', 'in_progress')
    `).get().count;

    // 3. Completed bookings
    const completedBookings = db.prepare(`
      SELECT COUNT(*) as count FROM bookings WHERE status = 'completed'
    `).get().count;

    // 4. Total revenue
    const totalRevenue = db.prepare(`
      SELECT COALESCE(SUM(total_amount), 0) as revenue 
      FROM bookings 
      WHERE status != 'cancelled'
    `).get().revenue;

    // 5. Open queries / callbacks
    const pendingQueries = db.prepare(`
      SELECT COUNT(*) as count FROM queries WHERE status = 'open'
    `).get().count;

    // 6. Active technicians
    const activeTechnicians = db.prepare(`
      SELECT COUNT(*) as count FROM technicians WHERE is_available = 1
    `).get().count;

    // 7. City-wise bookings breakdown
    const cityBreakdown = db.prepare(`
      SELECT l.city_name, l.city_name_odia, COUNT(b.id) as booking_count, COALESCE(SUM(b.total_amount), 0) as revenue
      FROM locations l
      LEFT JOIN bookings b ON l.id = b.city_id
      GROUP BY l.id
      ORDER BY booking_count DESC
    `).all();

    // 8. Recent bookings (latest 10)
    const recentBookings = db.prepare(`
      SELECT b.id, b.customer_name, b.customer_phone, b.locality, b.scheduled_date, b.time_slot, b.total_amount, b.status, l.city_name, t.name as technician_name
      FROM bookings b
      LEFT JOIN locations l ON b.city_id = l.id
      LEFT JOIN technicians t ON b.assigned_technician_id = t.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `).all();

    res.json({
      success: true,
      data: {
        summary: {
          totalBookings,
          activeBookings,
          completedBookings,
          totalRevenue: Math.round(totalRevenue),
          pendingQueries,
          activeTechnicians,
          averageRating: 4.88
        },
        cityBreakdown,
        recentBookings
      }
    });
  } catch (error) {
    console.error('Error fetching admin metrics:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving admin metrics' });
  }
};

module.exports = {
  getMetrics
};
