const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Location = require('./models/Location');
const Rating = require('./models/Rating');
const Task = require('./models/Task');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

const users = [
  { name: 'Admin PSNA', email: 'admin@psna.ac.in', password: 'admin123', role: 'admin' },
  { name: 'Dr. Ramesh Kumar', email: 'faculty1@psna.ac.in', password: 'faculty123', role: 'faculty', department: 'CSE' },
  { name: 'Dr. Priya Lakshmi', email: 'faculty2@psna.ac.in', password: 'faculty123', role: 'faculty', department: 'ECE' },
  { name: 'Murugan S', email: 'worker1@psna.ac.in', password: 'worker123', role: 'mgs_worker', assignedBlock: 'A Block' },
  { name: 'Selvam R', email: 'worker2@psna.ac.in', password: 'worker123', role: 'mgs_worker', assignedBlock: 'B Block' },
  { name: 'Kannan P', email: 'worker3@psna.ac.in', password: 'worker123', role: 'mgs_worker', assignedBlock: 'C Block' },
  { name: 'Arjun Raj', email: 'student1@psna.ac.in', password: 'student123', role: 'student', department: 'CSE' },
  { name: 'Divya M', email: 'student2@psna.ac.in', password: 'student123', role: 'student', department: 'ECE' },
  { name: 'Karthik S', email: 'student3@psna.ac.in', password: 'student123', role: 'student', department: 'MECH' },
];

const locationTemplates = [
  // A Block
  { name: 'A Block Ground Floor Washroom (Boys)', type: 'washroom', block: 'A Block', floor: 'Ground Floor' },
  { name: 'A Block Ground Floor Washroom (Girls)', type: 'washroom', block: 'A Block', floor: 'Ground Floor' },
  { name: 'A Block First Floor Washroom', type: 'washroom', block: 'A Block', floor: 'First Floor' },
  { name: 'A Block Main Corridor', type: 'corridor', block: 'A Block', floor: 'Ground Floor' },
  { name: 'A Block Seminar Hall', type: 'classroom', block: 'A Block', floor: 'Ground Floor' },
  { name: 'A Block CSE Lab 1', type: 'lab', block: 'A Block', floor: 'First Floor' },

  // B Block
  { name: 'B Block Ground Floor Washroom (Boys)', type: 'washroom', block: 'B Block', floor: 'Ground Floor' },
  { name: 'B Block Ground Floor Washroom (Girls)', type: 'washroom', block: 'B Block', floor: 'Ground Floor' },
  { name: 'B Block Second Floor Washroom', type: 'washroom', block: 'B Block', floor: 'Second Floor' },
  { name: 'B Block Main Corridor', type: 'corridor', block: 'B Block', floor: 'Ground Floor' },
  { name: 'B Block ECE Lab', type: 'lab', block: 'B Block', floor: 'First Floor' },

  // C Block
  { name: 'C Block Ground Floor Washroom (Boys)', type: 'washroom', block: 'C Block', floor: 'Ground Floor' },
  { name: 'C Block Ground Floor Washroom (Girls)', type: 'washroom', block: 'C Block', floor: 'Ground Floor' },
  { name: 'C Block Corridor', type: 'corridor', block: 'C Block', floor: 'Ground Floor' },
  { name: 'C Block MECH Lab', type: 'lab', block: 'C Block', floor: 'Ground Floor' },

  // Common Areas
  { name: 'Main Cafeteria', type: 'cafeteria', block: 'Main Block', floor: 'Ground Floor' },
  { name: 'Mini Canteen Near Library', type: 'cafeteria', block: 'Library Block', floor: 'Ground Floor' },
  { name: 'Library Corridor', type: 'corridor', block: 'Library Block', floor: 'Ground Floor' },
  { name: 'Main Block Washroom (Boys)', type: 'washroom', block: 'Main Block', floor: 'Ground Floor' },
  { name: 'Main Block Washroom (Girls)', type: 'washroom', block: 'Main Block', floor: 'Ground Floor' },
];

const randomRating = () => Math.floor(Math.random() * 5) + 1;
const randomStatus = (rating) => {
  if (rating >= 4) return 'good';
  if (rating === 3) return 'average';
  return 'poor';
};
const randomDaysAgo = (max) => {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * max));
  return d;
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Location.deleteMany({}),
      Rating.deleteMany({}),
      Task.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const u of users) {
      const user = new User(u);
      await user.save();
      createdUsers.push(user);
    }
    console.log(`Created ${createdUsers.length} users`);

    const workers = createdUsers.filter(u => u.role === 'mgs_worker');
    const students = createdUsers.filter(u => u.role === 'student');
    const faculty = createdUsers.filter(u => u.role === 'faculty');
    const allRaters = [...students, ...faculty];

    // Worker block map
    const workerBlockMap = {
      'A Block': workers[0],
      'B Block': workers[1],
      'C Block': workers[2],
    };

    // Create locations with QR codes
    const createdLocations = [];
    for (const tmpl of locationTemplates) {
      const assignedWorker = workerBlockMap[tmpl.block] || workers[Math.floor(Math.random() * workers.length)];
      const loc = new Location({ ...tmpl, assignedWorker: assignedWorker._id });
      await loc.save();

      const qrUrl = `${CLIENT_URL}/rate/${loc._id}`;
      const qrCode = await QRCode.toDataURL(qrUrl);
      loc.qrCode = qrCode;
      await loc.save();

      createdLocations.push(loc);
    }
    console.log(`Created ${createdLocations.length} locations with QR codes`);

    // Seed ratings (last 30 days)
    let ratingCount = 0;
    let taskCount = 0;

    for (const loc of createdLocations) {
      const numRatings = Math.floor(Math.random() * 12) + 3;

      for (let i = 0; i < numRatings; i++) {
        const rating = randomRating();
        const status = randomStatus(rating);
        const ratedBy = allRaters[Math.floor(Math.random() * allRaters.length)];
        const createdAt = randomDaysAgo(30);

        const r = await Rating.create({
          location: loc._id,
          ratedBy: ratedBy._id,
          rating,
          status,
          comment: status === 'poor'
            ? ['Dirty floor, needs immediate attention', 'Foul smell present', 'No water supply', 'Waste bin overflowing', 'Broken tap'][Math.floor(Math.random() * 5)]
            : status === 'average'
            ? ['Could be cleaner', 'Acceptable condition', 'Needs some attention'][Math.floor(Math.random() * 3)]
            : null,
          createdAt,
          updatedAt: createdAt,
        });

        ratingCount++;

        // Create task for poor ratings
        if (status === 'poor') {
          const assignedWorker = workerBlockMap[loc.block] || workers[0];
          const isOld = createdAt < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
          const taskStatus = isOld ? 'completed' : (Math.random() > 0.5 ? 'pending' : 'in_progress');
          const completedAt = taskStatus === 'completed' ? new Date(createdAt.getTime() + Math.random() * 90 * 60000) : undefined;

          const task = await Task.create({
            location: loc._id,
            assignedTo: assignedWorker._id,
            triggeredBy: r._id,
            priority: rating === 1 ? 'high' : 'medium',
            status: taskStatus,
            completedAt,
            createdAt,
            updatedAt: completedAt || createdAt,
          });

          await Rating.findByIdAndUpdate(r._id, {
            task: task._id,
            isResolved: taskStatus === 'completed',
            resolvedAt: completedAt,
            resolvedBy: taskStatus === 'completed' ? assignedWorker._id : undefined,
          });

          if (taskStatus === 'completed') {
            await Location.findByIdAndUpdate(loc._id, { lastCleaned: completedAt });
          }

          taskCount++;
        }
      }

      // Update location average
      const allRatings = await Rating.find({ location: loc._id });
      const avg = allRatings.reduce((s, r) => s + r.rating, 0) / allRatings.length;
      await Location.findByIdAndUpdate(loc._id, {
        averageRating: avg.toFixed(1),
        totalRatings: allRatings.length,
      });
    }

    console.log(`Created ${ratingCount} ratings`);
    console.log(`Created ${taskCount} tasks`);

    console.log('\nSeed complete. Login credentials:');
    console.log('  Admin:   admin@psna.ac.in / admin123');
    console.log('  Faculty: faculty1@psna.ac.in / faculty123');
    console.log('  Worker:  worker1@psna.ac.in / worker123');
    console.log('  Student: student1@psna.ac.in / student123');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
