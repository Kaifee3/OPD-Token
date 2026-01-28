const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { tokenService } = require('./routes/tokens');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  req.tokenService = tokenService;
  next();
});

const initializeSampleData = () => {
  const sampleDoctors = [
    {
      id: 'DOC001',
      name: 'Dr. Yaseen Karim',
      specialization: 'General Medicine',
      timeSlots: [
        { startTime: '09:00', endTime: '10:00', maxTokens: 12 },
        { startTime: '10:00', endTime: '11:00', maxTokens: 12 },
        { startTime: '11:00', endTime: '12:00', maxTokens: 12 },
        { startTime: '14:00', endTime: '15:00', maxTokens: 10 },
        { startTime: '15:00', endTime: '16:00', maxTokens: 10 },
        { startTime: '16:00', endTime: '17:00', maxTokens: 10 }
      ],
      avgConsultationTime: 12,
      maxTokensPerSlot: 12
    },
    {
      id: 'DOC002',
      name: 'Dr. Kaifee Azam',
      specialization: 'Cardiology',
      timeSlots: [
        { startTime: '09:30', endTime: '10:30', maxTokens: 8 },
        { startTime: '10:30', endTime: '11:30', maxTokens: 8 },
        { startTime: '11:30', endTime: '12:30', maxTokens: 8 },
        { startTime: '14:30', endTime: '15:30', maxTokens: 6 },
        { startTime: '15:30', endTime: '16:30', maxTokens: 6 }
      ],
      avgConsultationTime: 18,
      maxTokensPerSlot: 8
    },
    {
      id: 'DOC003',
      name: 'Dr. BK Yadav',
      specialization: 'Pediatrics',
      timeSlots: [
        { startTime: '10:00', endTime: '11:00', maxTokens: 15 },
        { startTime: '11:00', endTime: '12:00', maxTokens: 15 },
        { startTime: '14:00', endTime: '15:00', maxTokens: 12 },
        { startTime: '15:00', endTime: '16:00', maxTokens: 12 },
        { startTime: '16:00', endTime: '17:00', maxTokens: 12 },
        { startTime: '17:00', endTime: '18:00', maxTokens: 10 }
      ],
      avgConsultationTime: 10,
      maxTokensPerSlot: 15
    }
  ];

  tokenService.initializeDoctors(sampleDoctors);
  console.log('Sample data initialized with 3 doctors and their time slots');
};

app.use('/api/tokens', require('./routes/tokens').router);
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/system', require('./routes/system'));

app.get('/', (req, res) => {
  res.json({
    message: 'OPD Token Allocation Engine API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      tokens: '/api/tokens',
      doctors: '/api/doctors',
      system: '/api/system'
    },
    documentation: '/api/docs'
  });
});

app.get('/api/docs', (req, res) => {
  res.json({
    title: 'OPD Token Allocation Engine API Documentation',
    version: '1.0.0',
    description: 'API for managing hospital OPD token allocation with dynamic capacity management',
    endpoints: {
      tokens: {
        'POST /api/tokens/allocate': 'Allocate a new token',
        'GET /api/tokens/:tokenId': 'Get token details',
        'PUT /api/tokens/:tokenId/cancel': 'Cancel a token',
        'PUT /api/tokens/:tokenId/no-show': 'Mark token as no-show',
        'PUT /api/tokens/:tokenId/check-in': 'Check in patient',
        'GET /api/tokens/patient/:patientId': 'Get all tokens for a patient'
      },
      doctors: {
        'GET /api/doctors': 'Get all doctors',
        'GET /api/doctors/:doctorId': 'Get doctor details',
        'GET /api/doctors/:doctorId/queue': 'Get current queue status',
        'GET /api/doctors/:doctorId/availability': 'Get doctor availability',
        'PUT /api/doctors/:doctorId/status': 'Update doctor status'
      },
      system: {
        'GET /api/system/health': 'Health check',
        'GET /api/system/stats': 'Get system statistics',
        'GET /api/system/overview': 'Get system overview',
        'POST /api/system/reset': 'Reset system (testing only)'
      }
    },
    tokenTypes: {
      EMERGENCY: { priority: 1, description: 'Emergency cases - can exceed slot capacity' },
      PAID_PRIORITY: { priority: 2, description: 'Paid priority patients' },
      FOLLOW_UP: { priority: 3, description: 'Follow-up appointments' },
      ONLINE_BOOKING: { priority: 4, description: 'Online bookings' },
      WALK_IN: { priority: 5, description: 'Walk-in patients' }
    },
    sampleRequest: {
      allocateToken: {
        endpoint: 'POST /api/tokens/allocate',
        body: {
          patientId: 'P001',
          patientName: 'Sunny',
          doctorId: 'DOC001',
          slotTime: '10:00',
          tokenType: 'ONLINE_BOOKING',
          contactNumber: '+1234567890',
          notes: 'Regular checkup'
        }
      }
    }
  });
});

app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    availableEndpoints: [
      '/api/tokens',
      '/api/doctors',
      '/api/system',
      '/api/docs'
    ]
  });
});

const server = app.listen(PORT, () => {
  console.log(`OPD Token Allocation Engine running on port ${PORT}`);
  console.log(`API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`Health Check: http://localhost:${PORT}/api/system/health`);
  
  initializeSampleData();
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app;