// Coupons Controller
const db = require('../db/database');

const getCoupons = (req, res) => {
  try {
    const coupons = db.prepare('SELECT code, discount_type, discount_value, min_order_amount, max_discount, description FROM coupons WHERE is_active = 1').all();
    res.json({ success: true, data: coupons });
  } catch (error) {
    console.error('Error fetching coupons:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving coupons' });
  }
};

const validateCoupon = (req, res) => {
  try {
    const { code, order_amount } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code' });
    }

    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code.toUpperCase().trim());

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    }

    const orderTotal = parseFloat(order_amount) || 0;
    if (orderTotal < coupon.min_order_amount) {
      return res.status(400).json({
        success: false,
        message: `This coupon requires a minimum cart amount of ₹${coupon.min_order_amount}. Add ₹${(coupon.min_order_amount - orderTotal).toFixed(0)} more!`
      });
    }

    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (orderTotal * coupon.discount_value) / 100;
      if (coupon.max_discount && discountAmount > coupon.max_discount) {
        discountAmount = coupon.max_discount;
      }
    } else {
      discountAmount = coupon.discount_value;
    }

    // Ensure discount doesn't exceed order amount
    discountAmount = Math.min(discountAmount, orderTotal);

    res.json({
      success: true,
      message: `Coupon '${coupon.code}' applied successfully! Saved ₹${discountAmount.toFixed(0)}!`,
      data: {
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_amount: parseFloat(discountAmount.toFixed(2)),
        description: coupon.description
      }
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({ success: false, message: 'Server error validating coupon' });
  }
};

module.exports = {
  getCoupons,
  validateCoupon
};
