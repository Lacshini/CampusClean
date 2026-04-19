const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Task = require('../models/Task');
const Location = require('../models/Location');
const { protect, allow } = require('../middleware/auth');

// Overall stats
router.get('/overview', protect, allow('admin', 'faculty'), async (req, res) => {
  try {
    const totalRatings = await Rating.countDocuments();
    const poorRatings = await Rating.countDocuments({ status: 'poor' });
    const averageRatings = await Rating.countDocuments({ status: 'average' });
    const goodRatings = await Rating.countDocuments({ status: 'good' });
    const pendingTasks = await Task.countDocuments({ status: 'pending' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const totalLocations = await Location.countDocuments({ isActive: true });

    // Avg response time (pending -> completed)
    const completedWithTime = await Task.find({
      status: 'completed',
      completedAt: { $exists: true },
    }).select('createdAt completedAt');

    let avgResponseTime = 0;
    if (completedWithTime.length > 0) {
      const total = completedWithTime.reduce((sum, t) => {
        return sum + (new Date(t.completedAt) - new Date(t.createdAt));
      }, 0);
      avgResponseTime = Math.round(total / completedWithTime.length / 60000); // minutes
    }

    res.json({
      totalRatings,
      poorRatings,
      averageRatings,
      goodRatings,
      pendingTasks,
      completedTasks,
      totalLocations,
      avgResponseTime,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Worst locations (most poor ratings)
router.get('/worst-locations', protect, allow('admin', 'faculty'), async (req, res) => {
  try {
    const result = await Rating.aggregate([
      { $match: { status: 'poor' } },
      { $group: { _id: '$location', poorCount: { $sum: 1 } } },
      { $sort: { poorCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'locations',
          localField: '_id',
          foreignField: '_id',
          as: 'location',
        },
      },
      { $unwind: '$location' },
      {
        $project: {
          name: '$location.name',
          block: '$location.block',
          type: '$location.type',
          poorCount: 1,
          averageRating: '$location.averageRating',
        },
      },
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rating trend by day (last 30 days)
router.get('/trend', protect, allow('admin', 'faculty'), async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await Rating.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.date': 1 } },
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Per-block breakdown
router.get('/blocks', protect, allow('admin', 'faculty'), async (req, res) => {
  try {
    const result = await Rating.aggregate([
      {
        $lookup: {
          from: 'locations',
          localField: 'location',
          foreignField: '_id',
          as: 'loc',
        },
      },
      { $unwind: '$loc' },
      {
        $group: {
          _id: '$loc.block',
          avgRating: { $avg: '$rating' },
          totalRatings: { $sum: 1 },
          poorCount: {
            $sum: { $cond: [{ $eq: ['$status', 'poor'] }, 1, 0] },
          },
        },
      },
      { $sort: { avgRating: 1 } },
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Worker leaderboard (admin only)
router.get('/workers', protect, allow('admin'), async (req, res) => {
  try {
    const result = await Task.aggregate([
      {
        $group: {
          _id: '$assignedTo',
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          avgResponseMs: {
            $avg: {
              $cond: [
                { $and: [{ $eq: ['$status', 'completed'] }, { $ne: ['$completedAt', null] }] },
                { $subtract: ['$completedAt', '$createdAt'] },
                null,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'worker',
        },
      },
      { $unwind: '$worker' },
      {
        $project: {
          name: '$worker.name',
          assignedBlock: '$worker.assignedBlock',
          total: 1,
          completed: 1,
          completionRate: {
            $round: [{ $multiply: [{ $divide: ['$completed', { $max: ['$total', 1] }] }, 100] }, 0],
          },
          avgResponseMinutes: {
            $round: [{ $divide: [{ $ifNull: ['$avgResponseMs', 0] }, 60000] }, 0],
          },
        },
      },
      { $sort: { completed: -1 } },
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;