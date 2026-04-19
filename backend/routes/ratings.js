const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Location = require('../models/Location');
const Task = require('../models/Task');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { getIO } = require('../socket/socket');

// Submit a rating
router.post('/', protect, upload.array('photos', 3), async (req, res) => {
  try {
    const { location: locationId, rating, status, comment } = req.body;
    const photos = req.files ? req.files.map((f) => f.path) : [];

    const ratingDoc = await Rating.create({
      location: locationId,
      ratedBy: req.user._id,
      rating: Number(rating),
      status,
      comment,
      photos,
    });

    // Update location average rating
    const allRatings = await Rating.find({ location: locationId });
    const avg = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length;
    await Location.findByIdAndUpdate(locationId, {
      averageRating: avg.toFixed(1),
      totalRatings: allRatings.length,
    });

    // If poor, create a task and notify MGS workers
    if (status === 'poor') {
      const location = await Location.findById(locationId).populate('assignedWorker');

      let assignedTo = location.assignedWorker;

      // If no assigned worker, find any available MGS worker
      if (!assignedTo) {
        assignedTo = await User.findOne({ role: 'mgs_worker', isActive: true });
      }

      if (assignedTo) {
        const task = await Task.create({
          location: locationId,
          assignedTo: assignedTo._id,
          triggeredBy: ratingDoc._id,
          priority: rating === 1 ? 'high' : 'medium',
        });

        await Rating.findByIdAndUpdate(ratingDoc._id, { task: task._id });

        // Real-time notification to MGS workers room
        getIO().to('mgs_workers').emit('new_task', {
          taskId: task._id,
          locationName: location.name,
          block: location.block,
          type: location.type,
          priority: task.priority,
          message: `Attention needed at ${location.name}, ${location.block}`,
          time: new Date(),
        });

        // Also notify admins
        getIO().to('admins').emit('poor_rating', {
          locationName: location.name,
          block: location.block,
          ratingId: ratingDoc._id,
          time: new Date(),
        });
      }
    }

    res.status(201).json(ratingDoc);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get ratings for a location
router.get('/location/:locationId', protect, async (req, res) => {
  try {
    const ratings = await Rating.find({ location: req.params.locationId })
      .populate('ratedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all poor ratings (admin/faculty)
router.get('/poor', protect, allow('admin', 'faculty'), async (req, res) => {
  try {
    const ratings = await Rating.find({ status: 'poor', isResolved: false })
      .populate('location', 'name block type')
      .populate('ratedBy', 'name role')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
