// Locations Controller for Odisha Cities & Coverage
const db = require('../db/database');

const getLocations = async (req, res) => {
  try {
    const locations = await db.queryAll(`
      SELECT id, city_name, city_name_odia, city_name_hindi, state, is_active, pincodes, popular_areas, partner_count, average_eta_minutes, transportation_charge_per_km, latitude, longitude
      FROM locations
      WHERE is_active = 1
      ORDER BY 
        CASE 
          WHEN id = 'loc-markona' THEN 1
          WHEN id = 'loc-jamujhadi' THEN 2
          WHEN id = 'loc-betada' THEN 3
          WHEN id = 'loc-sabira' THEN 4
          WHEN id = 'loc-soro' THEN 5
          WHEN id = 'loc-tudigadia' THEN 6
          WHEN id = 'loc-gandibed' THEN 7
          WHEN id = 'loc-dungura' THEN 8
          WHEN id = 'loc-khaira' THEN 9
          WHEN id = 'loc-kupari' THEN 10
          WHEN id = 'loc-charampa' THEN 11
          WHEN id = 'loc-bhadrak' THEN 12
          WHEN id = 'loc-maitapur' THEN 13
          WHEN id = 'loc-ranital' THEN 14
          WHEN id = 'loc-balikhand' THEN 15
          WHEN id = 'loc-sabarang' THEN 16
          WHEN id = 'loc-basudevpur' THEN 17
          WHEN id = 'loc-sabanga' THEN 18
          WHEN id = 'loc-bari' THEN 19
          WHEN id = 'loc-rudhunga' THEN 20
          WHEN id = 'loc-khirkona' THEN 21
          WHEN id = 'loc-bati' THEN 22
          ELSE 30
        END ASC, city_name ASC
    `);

    const parsedLocations = locations.map(loc => ({
      ...loc,
      transportation_charge_per_km: Number(loc.transportation_charge_per_km) || 15,
      pincodes: JSON.parse(loc.pincodes || '[]'),
      popular_areas: JSON.parse(loc.popular_areas || '[]')
    }));

    res.json({
      success: true,
      count: parsedLocations.length,
      transportation_rate_per_km: 15,
      data: parsedLocations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving locations' });
  }
};

const getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const loc = await db.queryOne('SELECT * FROM locations WHERE id = ? OR city_name LIKE ?', [id, `%${id}%`]);

    if (!loc) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }

    res.json({
      success: true,
      data: {
        ...loc,
        transportation_charge_per_km: Number(loc.transportation_charge_per_km) || 15,
        pincodes: JSON.parse(loc.pincodes || '[]'),
        popular_areas: JSON.parse(loc.popular_areas || '[]')
      }
    });
  } catch (error) {
    console.error('Error fetching location by id:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving location' });
  }
};

const checkServiceability = async (req, res) => {
  try {
    const { city_id, pincode } = req.query;

    if (!city_id && !pincode) {
      return res.status(400).json({ success: false, message: 'Please provide city_id or pincode' });
    }

    let location = null;
    if (city_id) {
      location = await db.queryOne('SELECT * FROM locations WHERE id = ?', [city_id]);
    } else if (pincode) {
      const allLocs = await db.queryAll('SELECT * FROM locations WHERE is_active = 1');
      location = allLocs.find(loc => {
        const pins = JSON.parse(loc.pincodes || '[]');
        return pins.includes(pincode.trim());
      });
    }

    if (!location) {
      return res.json({
        success: true,
        serviceable: false,
        message: 'Currently not serviceable. Expanding to this area soon across Odisha!'
      });
    }

    const popularAreas = JSON.parse(location.popular_areas || '[]');
    res.json({
      success: true,
      serviceable: true,
      city: location.city_name,
      city_odia: location.city_name_odia,
      average_eta_minutes: location.average_eta_minutes,
      available_bhaiyas: location.partner_count,
      transportation_charge_per_km: Number(location.transportation_charge_per_km) || 15,
      popular_areas: popularAreas,
      message: `Great news! Express doorstep service available in ${location.city_name} (${location.city_name_odia})!`
    });
  } catch (error) {
    console.error('Error checking serviceability:', error);
    res.status(500).json({ success: false, message: 'Server error checking serviceability' });
  }
};

module.exports = {
  getLocations,
  getLocationById,
  checkServiceability
};
