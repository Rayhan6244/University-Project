const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({ label: { type: String, required: true, trim: true } }, { _id: false });
const driverSchema = new mongoose.Schema({ name: String, rating: String, vehicle: String, plate: String }, { _id: false });

const rideSchema = new mongoose.Schema(
  {
    rider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pickup: { type: placeSchema, required: true },
    destination: { type: placeSchema, required: true },
    serviceType: { type: String, enum: ['MoveX', 'Premium', 'Bike'], required: true },
    fare: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['searching', 'driver_assigned', 'cancelled', 'completed'], default: 'searching' },
    driver: driverSchema
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ride', rideSchema);
