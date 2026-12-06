// Kaam Wale Bhaiya API Router
const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { attachAuth, requireAuthApi } = require('../middleware/auth');
const { createRateLimiter } = require('../middleware/rateLimit');

const loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 10, keyPrefix: 'login' });
const registerLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 8, keyPrefix: 'register' });
const passwordLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 6, keyPrefix: 'password' });
const forgotLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 6, keyPrefix: 'forgot' });
const resetLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 10, keyPrefix: 'reset' });

const authController = require('../controllers/authController');
const locationsController = require('../controllers/locationsController');
const servicesController = require('../controllers/servicesController');
const couponsController = require('../controllers/couponsController');
const techniciansController = require('../controllers/techniciansController');
const bookingsController = require('../controllers/bookingsController');
const queriesController = require('../controllers/queriesController');
const reviewsController = require('../controllers/reviewsController');
const adminController = require('../controllers/adminController');
const specialServicesController = require('../controllers/specialServicesController');

// 0. Authentication & Account Management
router.get('/auth/me', attachAuth, authController.getMe);
router.post('/auth/register', registerLimiter, authController.register);
router.post('/auth/login', loginLimiter, authController.login);
router.post('/auth/logout', authController.logout);
router.post('/auth/change-password', passwordLimiter, requireAuthApi(['customer', 'employee', 'admin']), authController.changePassword);
router.post('/auth/forgot-password', forgotLimiter, authController.forgotPassword);
router.post('/auth/forgot-password/support', forgotLimiter, authController.requestPhoneOnlyResetSupport);
router.post('/auth/reset-password', resetLimiter, authController.resetPassword);
router.post('/auth/admin/reset-password', requireAuthApi(['admin']), authController.adminResetUserPassword);
router.get('/auth/employees', requireAuthApi(['employee', 'admin']), authController.listEmployees);
router.post('/auth/employees', requireAuthApi(['admin']), authController.createEmployee);
router.patch('/auth/employees/:id', requireAuthApi(['admin']), authController.updateEmployee);

// 1. Locations & Serviceability
router.get('/locations', locationsController.getLocations);
router.get('/locations/check', locationsController.checkServiceability);
router.get('/locations/:id', locationsController.getLocationById);

// 2. Categories & Services
router.get('/categories', servicesController.getCategories);
router.get('/services', servicesController.getServices);
router.get('/services/:identifier', servicesController.getServiceBySlugOrId);

// 3. Travel Cab Services
router.get('/cabs/categories', specialServicesController.getCabCategories);
router.get('/cabs/vehicles', specialServicesController.getCabVehicles);
router.post('/cabs/fare', specialServicesController.calculateCabFare);

// 4. Packers & Movers
router.get('/packers/items', specialServicesController.getPackerItems);
router.post('/packers/estimate', specialServicesController.calculatePackerEstimate);

// 5. Home Appliance Service Requests (with Phone GPS Geolocation)
router.post('/appliance-request', specialServicesController.createApplianceRequest);

// 6. Coupons
router.get('/coupons', couponsController.getCoupons);
router.post('/coupons/validate', couponsController.validateCoupon);

// 7. Technicians / Verified Bhaiyas
router.get('/technicians', techniciansController.getTechnicians);
router.get('/technicians/:id', techniciansController.getTechnicianById);

// 8. Bookings & Scheduling
router.post('/bookings', bookingsController.createBooking);
router.get('/bookings/mine', requireAuthApi(['customer', 'employee', 'admin']), bookingsController.getMyBookings);
router.get('/bookings/search', requireAuthApi(['customer', 'employee', 'admin']), bookingsController.getBookingsByPhone);
router.get('/bookings/:id', requireAuthApi(['customer', 'employee', 'admin']), bookingsController.getBookingById);
router.get('/bookings', requireAuthApi(['employee', 'admin']), bookingsController.getBookings);
router.patch('/bookings/:id/status', requireAuthApi(['employee', 'admin']), bookingsController.updateBookingStatus);

// 9. Queries & Support / Callbacks
router.post('/queries', queriesController.createQuery);
router.get('/queries', requireAuthApi(['employee', 'admin']), queriesController.getQueries);
router.patch('/queries/:id/status', requireAuthApi(['employee', 'admin']), queriesController.updateQueryStatus);

// 10. Customer Reviews & Ratings
router.get('/reviews', reviewsController.getReviews);
router.post('/reviews', reviewsController.createReview);

// 11. Admin & Operations
router.get('/admin/metrics', requireAuthApi(['employee', 'admin']), adminController.getMetrics);

// Health check endpoint (verifies active PostgreSQL connection)
router.get('/health', async (req, res) => {
  try {
    await db.queryOne('SELECT 1 as ok');
    res.json({
      status: 'ok',
      service: 'Kaam Wale Bhaiya (KWB) API',
      database: 'postgresql',
      region: 'Odisha (Markona, Soro, Bhadrak, Basudevpur & across 22 Hubs)',
      transportation_charge_per_km: 15,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database connectivity check failed' });
  }
});

module.exports = router;
