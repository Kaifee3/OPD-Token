const express = require('express');
const router = express.Router();

router.get('/stats', (req, res) => {
  try {
    const tokenService = req.tokenService;
    const stats = tokenService.getSystemStats();

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

router.get('/overview', (req, res) => {
  try {
    const tokenService = req.tokenService;
    const stats = tokenService.getSystemStats();
    
    const totalActiveTokens = Array.from(tokenService.tokens.values())
      .filter(token => token.status === 'ALLOCATED' || token.status === 'CHECKED_IN')
      .length;

    const totalCompletedTokens = Array.from(tokenService.tokens.values())
      .filter(token => token.status === 'COMPLETED')
      .length;

    const busyDoctors = Array.from(tokenService.doctors.values())
      .filter(doctor => doctor.currentStatus === 'BUSY')
      .length;

    const availableDoctors = Array.from(tokenService.doctors.values())
      .filter(doctor => doctor.currentStatus === 'AVAILABLE')
      .length;

    const totalSlots = Array.from(tokenService.timeSlots.values()).length;
    const fullyBookedSlots = Array.from(tokenService.timeSlots.values())
      .filter(slot => slot.isFullyBooked())
      .length;

    res.json({
      success: true,
      overview: {
        ...stats,
        activeTokens: totalActiveTokens,
        completedTokens: totalCompletedTokens,
        busyDoctors,
        availableDoctors,
        slotUtilization: {
          totalSlots,
          fullyBookedSlots,
          utilizationPercentage: totalSlots > 0 ? (fullyBookedSlots / totalSlots * 100).toFixed(2) : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.post('/reset', (req, res) => {
  try {
    const tokenService = req.tokenService;
    
    tokenService.tokens.clear();
    tokenService.timeSlots.clear();
    tokenService.doctors.clear();
    tokenService.dailyStats = {
      totalTokens: 0,
      cancelledTokens: 0,
      noShows: 0,
      emergencyTokens: 0
    };

    res.json({
      success: true,
      message: 'System reset successfully'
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