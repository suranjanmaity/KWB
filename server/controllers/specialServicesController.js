// Special Services Controller: Travel Cabs, Packers & Movers, and GPS Appliance Requests
const db = require('../db/database');
const seedData = require('../seeds/seedData');

function calculateDistanceKm(loc1, loc2) {
  if (!loc1 || !loc2) return 10;
  if (loc1.id === loc2.id) return 3;

  if (loc1.latitude && loc1.longitude && loc2.latitude && loc2.longitude) {
    const R = 6371;
    const dLat = (loc2.latitude - loc1.latitude) * Math.PI / 180;
    const dLon = (loc2.longitude - loc1.longitude) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(loc1.latitude * Math.PI / 180) * Math.cos(loc2.latitude * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const roadDistance = Math.round(R * c * 1.25);
    return Math.max(roadDistance, 3);
  }

  return 15;
}

const getCabCategories = (req, res) => {
  try {
    res.json({
      success: true,
      rate_per_km: 15,
      data: seedData.cabCategories
    });
  } catch (error) {
    console.error('Error fetching cab categories:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving cab categories' });
  }
};

const getCabVehicles = async (req, res) => {
  try {
    const { location_id, category_id } = req.query;

    let query = 'SELECT * FROM cab_vehicles WHERE is_available = 1';
    const params = [];

    if (category_id) {
      query += ' AND category_id = ?';
      params.push(category_id);
    }

    if (location_id) {
      query += ' AND location_id = ?';
      params.push(location_id);
    }

    let vehicles = await db.queryAll(query, params);

    if (vehicles.length === 0 && location_id) {
      const fallbackQuery = 'SELECT * FROM cab_vehicles WHERE is_available = 1' + (category_id ? ' AND category_id = ?' : '');
      vehicles = await db.queryAll(fallbackQuery, category_id ? [category_id] : []);
    }

    res.json({
      success: true,
      count: vehicles.length,
      rate_per_km: 15,
      data: vehicles
    });
  } catch (error) {
    console.error('Error fetching cab vehicles:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving cab vehicles' });
  }
};

const calculateCabFare = async (req, res) => {
  try {
    const { pickup_location_id, drop_location_id, category_id } = req.body;

    if (!pickup_location_id) {
      return res.status(400).json({ success: false, message: 'Please select pickup location' });
    }

    const pickupLoc = await db.queryOne('SELECT * FROM locations WHERE id = ?', [pickup_location_id]);
    const dropLoc = drop_location_id
      ? await db.queryOne('SELECT * FROM locations WHERE id = ?', [drop_location_id])
      : pickupLoc;

    if (!pickupLoc) {
      return res.status(404).json({ success: false, message: 'Pickup location not found' });
    }

    const category = seedData.cabCategories.find(c => c.id === category_id) || seedData.cabCategories[0];
    const distanceKm = calculateDistanceKm(pickupLoc, dropLoc);
    const ratePerKm = 15;
    const transportationCharge = distanceKm * ratePerKm;
    const totalEstimatedFare = category.base_fare + transportationCharge;

    res.json({
      success: true,
      data: {
        pickup_location: pickupLoc.city_name,
        pickup_location_odia: pickupLoc.city_name_odia,
        drop_location: dropLoc ? dropLoc.city_name : pickupLoc.city_name,
        drop_location_odia: dropLoc ? dropLoc.city_name_odia : pickupLoc.city_name_odia,
        vehicle_type: category.name,
        vehicle_type_odia: category.name_odia,
        seating_capacity: category.capacity_passengers,
        distance_km: distanceKm,
        rate_per_km: ratePerKm,
        base_fare: category.base_fare,
        transportation_charge: transportationCharge,
        estimated_total_fare: totalEstimatedFare,
        message: `Estimated fare: ₹${totalEstimatedFare} for ${distanceKm} km (@ ₹15/km)`
      }
    });
  } catch (error) {
    console.error('Error calculating cab fare:', error);
    res.status(500).json({ success: false, message: 'Server error calculating fare' });
  }
};

const getPackerItems = async (req, res) => {
  try {
    const items = await db.queryAll('SELECT * FROM packer_items ORDER BY id ASC');
    res.json({
      success: true,
      count: items.length,
      transportation_rate_per_km: 15,
      data: items.length > 0 ? items : seedData.packerItems
    });
  } catch (error) {
    console.error('Error fetching packer items:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving packer items' });
  }
};

const calculatePackerEstimate = async (req, res) => {
  try {
    const {
      from_location_id,
      from_pincode,
      from_area,
      to_location_id,
      to_location,
      to_pincode,
      to_area,
      items
    } = req.body || {};

    if (!from_location_id) {
      return res.status(400).json({ success: false, message: 'Please select a From location' });
    }

    const fromLoc = await db.queryOne('SELECT * FROM locations WHERE id = ?', [from_location_id]);
    if (!fromLoc) {
      return res.status(404).json({ success: false, message: 'Selected From location not found' });
    }

    const cleanPin = (val) => {
      const digits = typeof val === 'string' || typeof val === 'number' ? String(val).replace(/\D/g, '') : '';
      return digits.length === 6 ? digits : '';
    };

    let fromDefaultPins = [];
    try {
      fromDefaultPins = JSON.parse(fromLoc.pincodes || '[]');
    } catch (e) {
      fromDefaultPins = [];
    }

    const resolvedFromPincode = cleanPin(from_pincode) || fromDefaultPins[0] || '';
    const resolvedFromArea = typeof from_area === 'string' ? from_area.trim() : '';

    let resolvedToName = typeof to_location === 'string' ? to_location.trim() : '';
    const resolvedToPincode = cleanPin(to_pincode);
    const resolvedToArea = typeof to_area === 'string' ? to_area.trim() : '';
    let resolvedToOdia = '';
    let matchedToLoc = null;

    if (resolvedToName) {
      matchedToLoc = await db.queryOne(
        'SELECT * FROM locations WHERE LOWER(city_name) = LOWER(?)',
        [resolvedToName]
      );
      if (matchedToLoc) {
        resolvedToOdia = matchedToLoc.city_name_odia || '';
      }
    } else if (to_location_id) {
      matchedToLoc = await db.queryOne('SELECT * FROM locations WHERE id = ?', [to_location_id]);
      if (matchedToLoc) {
        resolvedToName = matchedToLoc.city_name;
        resolvedToOdia = matchedToLoc.city_name_odia || '';
      }
    }

    if (!matchedToLoc && resolvedToPincode) {
      const activeLocs = await db.queryAll('SELECT * FROM locations WHERE is_active = 1');
      matchedToLoc = activeLocs.find((loc) => {
        try {
          const pins = JSON.parse(loc.pincodes || '[]');
          return pins.includes(resolvedToPincode);
        } catch (e) {
          return false;
        }
      }) || null;
      if (matchedToLoc && !resolvedToName) {
        resolvedToName = matchedToLoc.city_name;
        resolvedToOdia = matchedToLoc.city_name_odia || '';
      }
    }

    const distanceKm = matchedToLoc ? calculateDistanceKm(fromLoc, matchedToLoc) : null;
    const ratePerKm = 15;

    let totalItemsCount = 0;
    let totalVolumeCft = 0;
    let totalWeightKg = 0;
    const itemCatalog = seedData.packerItems;
    const validatedItems = [];

    if (Array.isArray(items) && items.length > 0) {
      for (const it of items) {
        const catalogItem = itemCatalog.find(c => c.name.toLowerCase() === (it.name || '').toLowerCase() || c.id === it.id);
        const qty = parseInt(it.quantity, 10) || 1;
        if (qty > 0 && catalogItem) {
          totalItemsCount += qty;
          totalVolumeCft += (catalogItem.volume_cft || 5) * qty;
          totalWeightKg += (catalogItem.approx_weight_kg || 10) * qty;
          validatedItems.push({
            name: catalogItem.name,
            name_odia: catalogItem.name_odia,
            quantity: qty,
            volume_cft: (catalogItem.volume_cft || 5) * qty,
            icon: catalogItem.icon
          });
        }
      }
    }

    let recommendedVehicle = 'Tata Ace (Chota Hathi)';
    let baseHandlingFee = 600;
    if (totalVolumeCft > 400) {
      recommendedVehicle = '17ft Eicher Heavy Truck';
      baseHandlingFee = 1800;
    } else if (totalVolumeCft > 220) {
      recommendedVehicle = '14ft Canter Truck';
      baseHandlingFee = 1400;
    } else if (totalVolumeCft > 100) {
      recommendedVehicle = '8ft Bolero Pickup Maxi';
      baseHandlingFee = 900;
    }

    // Packing + Loading + Unloading estimate (transit cost is decided post-verification)
    const totalEstimate = baseHandlingFee;

    res.json({
      success: true,
      data: {
        from_location: fromLoc.city_name,
        from_location_odia: fromLoc.city_name_odia,
        from_pincode: resolvedFromPincode || null,
        from_area: resolvedFromArea || null,
        to_location: resolvedToName || null,
        to_location_odia: resolvedToOdia,
        to_pincode: resolvedToPincode || null,
        to_area: resolvedToArea || null,
        distance_km: distanceKm,
        rate_per_km: ratePerKm,
        transit_cost_pending: true,
        transit_note: 'Transit cost will be decided after verification by a Kaam Wale Bhaiya employee via doorstep visit or video call (@ ₹15/km).',
        base_handling_fee: baseHandlingFee,
        estimate_breakdown: 'Packing + Loading + Unloading',
        total_estimate: totalEstimate,
        total_items_count: totalItemsCount,
        total_volume_cft: totalVolumeCft,
        total_weight_kg: totalWeightKg,
        recommended_vehicle: recommendedVehicle,
        items: validatedItems
      }
    });
  } catch (error) {
    console.error('Error calculating packer estimate:', error);
    res.status(500).json({ success: false, message: 'Server error calculating shift quote' });
  }
};

const createApplianceRequest = async (req, res) => {
  try {
    const {
      service_name,
      customer_name,
      customer_phone,
      location_id,
      address,
      landmark,
      latitude,
      longitude,
      gps_accuracy,
      preferred_date,
      preferred_time,
      notes
    } = req.body;

    if (!service_name || !customer_name || !customer_phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide service name, customer name, and contact number.'
      });
    }

    const cleanPhone = customer_phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 10-digit mobile number' });
    }

    const queryId = 'APP-' + Math.floor(100000 + Math.random() * 900000);
    const loc = location_id ? await db.queryOne('SELECT city_name FROM locations WHERE id = ?', [location_id]) : null;
    const cityName = loc ? loc.city_name : 'Bhadrak';

    let fullMessage = `Appliance Service Request: ${service_name}. \nCustomer: ${customer_name} (${cleanPhone}). \nAddress: ${address || 'Local'}. Landmark: ${landmark || 'N/A'}. \nSlot: ${preferred_date || 'Today'} (${preferred_time || 'Express 45-min'}).`;

    if (latitude && longitude) {
      fullMessage += ` \n📍 GPS Coordinates: Lat ${latitude}, Lng ${longitude} (Accuracy: ~${gps_accuracy ? Math.round(gps_accuracy) + 'm' : 'accurate'}).`;
    }

    if (notes) {
      fullMessage += ` \nCustomer Note: ${notes}`;
    }

    await db.execute(`
      INSERT INTO queries (id, name, phone, city, service_needed, query_type, message, status, created_at)
      VALUES (?, ?, ?, ?, ?, 'appliance_request', ?, 'open', CURRENT_TIMESTAMP)
    `, [queryId, customer_name, cleanPhone, cityName, service_name, fullMessage]);

    res.json({
      success: true,
      request_id: queryId,
      message: `Request received for ${service_name}! Our technician will arrive with verified tools.`,
      dispatch_eta_minutes: 30,
      phone_location_recorded: !!(latitude && longitude)
    });
  } catch (error) {
    console.error('Error creating appliance request:', error);
    res.status(500).json({ success: false, message: 'Server error creating service request' });
  }
};

module.exports = {
  getCabCategories,
  getCabVehicles,
  calculateCabFare,
  getPackerItems,
  calculatePackerEstimate,
  createApplianceRequest
};
