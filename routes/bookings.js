const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');

router.post('/', async (req, res) => {
  try {
    const { carId, startDate, endDate } = req.body;
    const car = await Car.findById(carId);
    if (!car || !car.available) {
      return res.status(400).json({ message: 'Car not available' });
    }
    const totalDays = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    const totalPrice = totalDays * car.pricePerDay;
    const booking = new Booking({
      user: req.session.user._id,
      car: carId,
      startDate,
      endDate,
      totalPrice
    });
    await booking.save();
    car.available = false;
    await car.save();
    res.status(201).json({ message: 'Booking created successfully', booking });
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking' });
  }
});

module.exports = router;