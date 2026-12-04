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
const specialServicesController = require('../controllers/specialServicesController');

// 1. Locations & Serviceability (22 User Specified Locations & 15/km transportation charge)
router.get('/locations', locationsController.getLocations);
router.get('/locations/check', locationsController.checkServiceability);
router.get('/locations/:id', locationsController.getLocationById);

// 2. Categories & Services (including 9 Home Appliance Services)
router.get('/categories', servicesController.getCategories);
router.get('/services', servicesController.getServices);
router.get('/services/:identifier', servicesController.getServiceBySlugOrId);

// 3. Travel Cab Services (Autorickshaw, 5-seater, 7-seater, 9-seater, Traveller)
router.get('/cabs/categories', specialServicesController.getCabCategories);
router.get('/cabs/vehicles', specialServicesController.getCabVehicles);
router.post('/cabs/fare', specialServicesController.calculateCabFare);

// 4. Packers & Movers (38 items catalog & distance quote @ ₹15/km)
router.get('/packers/items', specialServicesController.getPackerItems);
router.post('/packers/estimate', specialServicesController.calculatePackerEstimate);

// 5. Home Appliance Service Requests (with Phone GPS Geolocation support)
router.post('/appliance-request', specialServicesController.createApplianceRequest);

// 6. Coupons
router.get('/coupons', couponsController.getCoupons);
router.post('/coupons/validate', couponsController.validateCoupon);

// 7. Technicians / Verified Bhaiyas
router.get('/technicians', techniciansController.getTechnicians);
router.get('/technicians/:id', techniciansController.getTechnicianById);

// 8. Bookings & Scheduling
router.post('/bookings', bookingsController.createBooking);
router.get('/bookings/search', bookingsController.getBookingsByPhone);
router.get('/bookings/:id', bookingsController.getBookingById);
router.get('/bookings', bookingsController.getBookings);
router.patch('/bookings/:id/status', bookingsController.updateBookingStatus);

// 9. Queries & Support / Callbacks
router.post('/queries', queriesController.createQuery);
router.get('/queries', queriesController.getQueries);
router.patch('/queries/:id/status', queriesController.updateQueryStatus);

// 10. Customer Reviews & Ratings
router.get('/reviews', reviewsController.getReviews);
router.post('/reviews', reviewsController.createReview);

// 11. Admin & Operations
router.get('/admin/metrics', adminController.getMetrics);

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Kaam Wale Bhaiya (KWB) API',
    region: 'Odisha (Markona, Soro, Bhadrak, Basudevpur & across 22 Hubs)',
    transportation_charge_per_km: 15,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
