// Locations Controller for Odisha Cities & Coverage
const db = require('../db/database');

const getLocations = (req, res) => {
  try {
    const locations = db.prepare(`
      SELECT id, city_name, city_name_odia, city_name_hindi, state, is_active, pincodes, popular_areas, partner_count, average_eta_minutes
      FROM locations
      WHERE is_active = 1
      ORDER BY 
        CASE 
          WHEN id = 'loc-bhubaneswar' THEN 1
          WHEN id = 'loc-balasore' THEN 2
          WHEN id = 'loc-bhadrak' THEN 3
          WHEN id = 'loc-cuttack' THEN 4
          ELSE 5
        END
    `).all();

    const parsedLocations = locations.map(loc => ({
      ...loc,
      pincodes: JSON.parse(loc.pincodes || '[]'),
      popular_areas: JSON.parse(loc.popular_areas || '[]')
    }));

    res.json({
      success: true,
      count: parsedLocations.length,
      data: parsedLocations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving locations' });
  }
};

const getLocationById = (req, res) => {
  try {
    const { id } = req.params;
    const loc = db.prepare('SELECT * FROM locations WHERE id = ? OR city_name LIKE ?').get(id, `%${id}%`);

    if (!loc) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }

    res.json({
      success: true,
      data: {
        ...loc,
        pincodes: JSON.parse(loc.pincodes || '[]'),
        popular_areas: JSON.parse(loc.popular_areas || '[]')
      }
    });
  } catch (error) {
    console.error('Error fetching location by id:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving location' });
  }
};

const checkServiceability = (req, res) => {
  try {
    const { city_id, pincode, area } = req.query;

    if (!city_id && !pincode) {
      return res.status(400).json({ success: false, message: 'Please provide city_id or pincode' });
    }

    let location = null;
    if (city_id) {
      location = db.prepare('SELECT * FROM locations WHERE id = ?').get(city_id);
    } else if (pincode) {
      const allLocs = db.prepare('SELECT * FROM locations WHERE is_active = 1').all();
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
