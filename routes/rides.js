const express = require('express');
const mongoose = require('mongoose');
const Ride = require('../models/Ride');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const rides = await Ride.find({ rider: req.user.userId }).sort({ createdAt: -1 }).limit(30);
    res.json({ rides });
  } catch { res.status(500).json({ message: 'Could not load ride history.' }); }
});

router.post('/', async (req, res) => {
  try {
    const { pickup, destination, serviceType, fare } = req.body;
    if (!pickup?.label || !destination?.label || !serviceType || !Number.isFinite(Number(fare))) return res.status(400).json({ message: 'Pickup, destination, service type and fare are required.' });
    const ride = await Ride.create({ rider: req.user.userId, pickup, destination, serviceType, fare: Number(fare) });
    res.status(201).json({ ride });
  } catch { res.status(500).json({ message: 'Could not create ride request.' }); }
});

router.patch('/:id/cancel', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return res.status(400).json({ message: 'Invalid ride.' });
  try {
    const ride = await Ride.findOneAndUpdate({ _id: req.params.id, rider: req.user.userId, status: { $in: ['searching', 'driver_assigned'] } }, { status: 'cancelled' }, { new: true });
    if (!ride) return res.status(404).json({ message: 'This ride cannot be cancelled.' });
    res.json({ ride });
  } catch { res.status(500).json({ message: 'Could not cancel ride.' }); }
});

module.exports = router;
