const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  try {
    const tokenService = req.tokenService;
    
    const doctors = Array.from(tokenService.doctors.values())
      .map(doctor => doctor.toJSON());

    res.json({
      success: true,
      doctors,
      count: doctors.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/:doctorId', (req, res) => {
  try {
    const { doctorId } = req.params;
    const tokenService = req.tokenService;
    const doctor = tokenService.doctors.get(doctorId);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      doctor: doctor.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/:doctorId/queue', (req, res) => {
  try {
    const { doctorId } = req.params;
    const tokenService = req.tokenService;
    
    const queueStatus = tokenService.getQueueStatus(doctorId);
    
    res.json({
      success: true,
      ...queueStatus
    });
  } catch (error) {
    if (error.message === 'Doctor not found') {
      res.status(404).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
});

router.get('/:doctorId/availability', (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date = new Date().toISOString().split('T')[0] } = req.query;
    const tokenService = req.tokenService;
    
    const doctor = tokenService.doctors.get(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: 'Doctor not found'
      });
    }

    const doctorSlots = Array.from(tokenService.timeSlots.values())
      .filter(slot => slot.doctorId === doctorId && slot.date === date)
      .map(slot => slot.toJSON())
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    res.json({
      success: true,
      doctor: {
        id: doctor.id,
        name: doctor.name,
        specialization: doctor.specialization
      },
      date,
      slots: doctorSlots,
      totalSlots: doctorSlots.length,
      availableSlots: doctorSlots.filter(slot => !slot.isFullyBooked && slot.isActive).length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.put('/:doctorId/status', (req, res) => {
  try {
    const { doctorId } = req.params;
    const { status, delay = 0 } = req.body;
    const tokenService = req.tokenService;
    
    const doctor = tokenService.doctors.get(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: 'Doctor not found'
      });
    }

    const validStatuses = ['AVAILABLE', 'BUSY', 'BREAK', 'OFFLINE'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Valid values: ' + validStatuses.join(', ')
      });
    }

    doctor.updateStatus(status, delay);

    res.json({
      success: true,
      message: 'Doctor status updated successfully',
      doctor: doctor.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

module.exports = router;