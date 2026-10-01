// Kaam Wale Bhaiya API Router
const express = require('express');
const router = express.Router();

const locationsController = require('../controllers/locationsController');
const servicesController = require('../controllers/servicesController');
const couponsController = require('../controllers/couponsController');
const techniciansController = require('../controllers/techniciansController');
const bookingsController = require('../controllers/bookingsController');
const queriesController = require('../controllers/queriesController');
const reviewsController = require('../controllers/reviewsController');
const adminController = require('../controllers/adminController');

// 1. Locations & Serviceability
router.get('/locations', locationsController.getLocations);
router.get('/locations/check', locationsController.checkServiceability);
router.get('/locations/:id', locationsController.getLocationById);

// 2. Categories & Services
router.get('/categories', servicesController.getCategories);
router.get('/services', servicesController.getServices);
router.get('/services/:identifier', servicesController.getServiceBySlugOrId);

// 3. Coupons
router.get('/coupons', couponsController.getCoupons);
router.post('/coupons/validate', couponsController.validateCoupon);

// 4. Technicians / Verified Bhaiyas
router.get('/technicians', techniciansController.getTechnicians);
router.get('/technicians/:id', techniciansController.getTechnicianById);

// 5. Bookings & Scheduling
router.post('/bookings', bookingsController.createBooking);
router.get('/bookings/search', bookingsController.getBookingsByPhone);
router.get('/bookings/:id', bookingsController.getBookingById);
router.get('/bookings', bookingsController.getBookings);
router.patch('/bookings/:id/status', bookingsController.updateBookingStatus);

// 6. Queries & Support / Callbacks
router.post('/queries', queriesController.createQuery);
router.get('/queries', queriesController.getQueries);
router.patch('/queries/:id/status', queriesController.updateQueryStatus);

// 7. Customer Reviews & Ratings
router.get('/reviews', reviewsController.getReviews);
router.post('/reviews', reviewsController.createReview);

// 8. Admin & Operations
router.get('/admin/metrics', adminController.getMetrics);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Kaam Wale Bhaiya (KWB) API',
    region: 'Odisha (Bhubaneswar, Balasore, Bhadrak, Cuttack)',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
