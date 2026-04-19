const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const Location = require('../models/Location');
const { protect, allow } = require('../middleware/auth');

// Get all locations
router.get('/', protect, async (req, res) => {
  try {
    const { type, block } = req.query;
    const filter = { isActive: true };
    if (type) filter.type = type;
    if (block) filter.block = block;
    const locations = await Location.find(filter).populate('assignedWorker', 'name email');
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single location
router.get('/:id', protect, async (req, res) => {
  try {
    const location = await Location.findById(req.params.id).populate('assignedWorker', 'name email');
    if (!location) return res.status(404).json({ message: 'Location not found' });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create location (admin only)
router.post('/', protect, allow('admin'), async (req, res) => {
  try {
    const location = await Location.create(req.body);

    // Generate QR code pointing to rating page
    const url = `${process.env.CLIENT_URL}/rate/${location._id}`;
    const qrCode = await QRCode.toDataURL(url);
    location.qrCode = qrCode;
    await location.save();

    res.status(201).json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update location (admin only)
router.put('/:id', protect, allow('admin'), async (req, res) => {
  try {
    const location = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete location (admin only)
router.delete('/:id', protect, allow('admin'), async (req, res) => {
  try {
    await Location.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Location deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
