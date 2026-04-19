const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Rating = require('../models/Rating');
const Location = require('../models/Location');
const { protect, allow } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { getIO } = require('../socket/socket');

// Get tasks for logged-in MGS worker
router.get('/my', protect, allow('mgs_worker'), async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('location', 'name block type floor')
      .populate('triggeredBy', 'rating status comment photos')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all tasks (admin)
router.get('/', protect, allow('admin'), async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const tasks = await Task.find(filter)
      .populate('location', 'name block type')
      .populate('assignedTo', 'name')
      .populate('triggeredBy', 'rating status')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update task status (MGS worker)
router.put('/:id/status', protect, allow('mgs_worker', 'admin'), upload.single('afterPhoto'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const update = { status, notes };

    if (status === 'in_progress') {
      // nothing extra
    }

    if (status === 'completed') {
      update.completedAt = new Date();
      if (req.file) update.afterPhoto = req.file.path;

      // Update location lastCleaned
      const task = await Task.findById(req.params.id);
      await Location.findByIdAndUpdate(task.location, { lastCleaned: new Date() });

      // Mark linked rating as resolved
      if (task.triggeredBy) {
        await Rating.findByIdAndUpdate(task.triggeredBy, {
          isResolved: true,
          resolvedAt: new Date(),
          resolvedBy: req.user._id,
        });
      }

      // Notify admins that task is done
      getIO().to('admins').emit('task_completed', {
        taskId: req.params.id,
        workerName: req.user.name,
        time: new Date(),
      });
    }

    const task = await Task.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('location', 'name block type');

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
