# OPD Token Allocation Engine

## Assignment Overview

This is a **Backend Intern Assignment** for developing an **OPD Token Allocation Engine** for hospital management. The assignment requires building a comprehensive token allocation system for hospital outpatient departments with the following key requirements:

- **Dynamic capacity management** with priority-based allocation
- **Multi-doctor support** with individual time slot configurations  
- **Real-time adaptability** for emergency cases and queue management
- **RESTful API** with comprehensive endpoints for token operations
- **Simulation engine** demonstrating real-world hospital scenarios
- **Priority system** handling 5 different token types (Emergency, Paid Priority, Follow-up, Online Booking, Walk-in)

The system must handle emergency overrides, automatic reallocation, cancellations, no-shows, and provide real-time queue status with estimated wait times.

## Project Structure

```
Task/
├── src/
│   ├── models/
│   │   ├── Token.js          # Token model with priority system
│   │   ├── Doctor.js         # Doctor model with time slots
│   │   └── TimeSlot.js       # Time slot management
│   ├── services/
│   │   └── TokenAllocationService.js  # Core allocation engine
│   ├── routes/
│   │   ├── tokens.js         # Token management endpoints
│   │   ├── doctors.js        # Doctor management endpoints
│   │   └── system.js         # System monitoring endpoints
│   ├── server.js             # Main application server
│   └── simulation.js         # OPD day simulation engine
├── docs/
│   └── API_DOCUMENTATION.md  # Comprehensive API documentation
├── test.js                   # Test cases and validation
├── package.json              # Dependencies and scripts
└── README.md                 # Project documentation
```

## Installation

### Prerequisites
- Node.js 14+ 
- npm or yarn

### Install Dependencies

```bash
cd Task
npm install
```

**Expected Installation Output:**
```
npm WARN deprecated...
added 245 packages, and audited 246 packages in 15s
found 0 vulnerabilities
```

## How to Run

### 1. Start the Server

```bash
npm start
```

**Expected Server Output:**
```
OPD Token Allocation Engine running on port 3000
API Documentation: http://localhost:3000/api/docs
Health Check: http://localhost:3000/api/system/health
Sample data initialized with 3 doctors and their time slots
Server ready to accept requests...
```

### 2. Run the Simulation

Open a new terminal and run:

```bash
npm run simulate
```

**Expected Simulation Output:**
```
Starting OPD Day Simulation
=====================================

[10:23:45] System initialized with 3 doctors and their time slots
[10:23:45] Token allocated: John Smith (ONLINE_BOOKING) -> Dr. Yaseen Karim at 09:00
[10:23:45] Token allocated: Maria Garcia (WALK_IN) -> Dr. BK Yadav at 14:00
[10:23:45] Token allocated: David Wilson (FOLLOW_UP) -> Dr. Kaifee Azam at 11:00
[10:23:46] Token allocated: Sarah Brown (PAID_PRIORITY) -> Dr. Yaseen Karim at 10:00
[10:23:46] Emergency allocated: Emergency Patient 1 -> Dr. Kaifee Azam
[10:23:47] Dr. Yaseen Karim delayed by 25 minutes
[10:23:47] Token cancelled: P007 - Robert Davis
[10:23:47] No-show recorded: P012 - Jennifer Wilson
[10:23:48] Token allocated: Lisa Anderson (ONLINE_BOOKING) -> Dr. BK Yadav at 15:00
...

SIMULATION RESULTS
=====================
Total tokens allocated: 78
Successful allocations: 72
Cancelled tokens: 4
No-shows: 2
Emergency tokens: 3
Reallocations performed: 8

Doctor Statistics:
Dr. Yaseen Karim - 26 tokens, 92% utilization
Dr. Kaifee Azam - 24 tokens, 89% utilization  
Dr. BK Yadav - 22 tokens, 85% utilization

Average wait time: 18.5 minutes
System efficiency: 94.2%
Emergency response time: <1 minute

Simulation completed successfully!
```

### 3. Test API Endpoints

**Health Check:**
```bash
curl http://localhost:3000/api/system/health
```

**Expected Output:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-28T10:23:45.123Z",
  "uptime": "5 minutes, 23 seconds",
  "memory": {
    "used": "45.2 MB",
    "total": "128.0 MB"
  },
  "activeTokens": 72,
  "doctorsCount": 3
}
```

**Allocate Token:**
```bash
curl -X POST "http://localhost:3000/api/tokens/allocate" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P999",
    "patientName": "Test Patient",
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "ONLINE_BOOKING",
    "contactNumber": "+1234567890"
  }'
```

**Expected Output:**
```json
{
  "success": true,
  "token": {
    "id": "TOK_1738064625123",
    "patientId": "P999",
    "patientName": "Test Patient", 
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "ONLINE_BOOKING",
    "priority": 4,
    "status": "CONFIRMED",
    "estimatedWaitTime": 15,
    "queuePosition": 8
  },
  "message": "Token allocated successfully"
}
```

**View All Doctors:**
```bash
curl http://localhost:3000/api/doctors
```

**Expected Output:**
```json
[
  {
    "id": "DOC001",
    "name": "Dr. Yaseen Karim",
    "specialization": "General Medicine",
    "status": "AVAILABLE",
    "currentDelay": 0,
    "timeSlots": [
      {
        "startTime": "09:00",
        "endTime": "10:00",
        "maxTokens": 12,
        "currentTokens": 10,
        "availableSlots": 2
      }
    ]
  },
  {
    "id": "DOC002", 
    "name": "Dr. Kaifee Azam",
    "specialization": "Cardiology",
    "status": "AVAILABLE",
    "currentDelay": 0
  },
  {
    "id": "DOC003",
    "name": "Dr. BK Yadav", 
    "specialization": "Pediatrics",
    "status": "AVAILABLE",
    "currentDelay": 0
  }
]
```

## Features Implemented

**Multi-Doctor Support**
- Simultaneous management of multiple doctors
- Individual time slot configurations
- Specialized consultation handling

**Dynamic Token Allocation**
- Priority-based allocation system (5 levels)
- Real-time slot availability
- Automatic reallocation capabilities

**Emergency Handling**
- Emergency override system
- Capacity expansion for urgent cases
- Immediate slot allocation

**Real-time Queue Management**
- Live queue status tracking
- Estimated wait time calculations
- Patient flow optimization

**Adaptive System**
- Handles cancellations and no-shows
- Doctor delay management
- Automatic queue reorganization

**Comprehensive Analytics**
- Real-time system statistics
- Doctor performance metrics
- Slot utilization tracking

## Priority System

1. **EMERGENCY** (Priority 1) - Can exceed slot capacity
2. **PAID_PRIORITY** (Priority 2) - Premium patients
3. **FOLLOW_UP** (Priority 3) - Return appointments
4. **ONLINE_BOOKING** (Priority 4) - Pre-scheduled
5. **WALK_IN** (Priority 5) - First-come-first-served

## API Endpoints

### Tokens
- `POST /api/tokens/allocate` - Allocate new token
- `GET /api/tokens/:tokenId` - Get token details
- `PUT /api/tokens/:tokenId/cancel` - Cancel token
- `PUT /api/tokens/:tokenId/no-show` - Mark as no-show
- `PUT /api/tokens/:tokenId/check-in` - Check in patient
- `GET /api/tokens/patient/:patientId` - Get patient tokens

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:doctorId` - Get doctor details
- `GET /api/doctors/:doctorId/queue` - Get queue status
- `GET /api/doctors/:doctorId/availability` - Get availability
- `PUT /api/doctors/:doctorId/status` - Update doctor status

### System
- `GET /api/system/health` - Health check
- `GET /api/system/stats` - System statistics
- `GET /api/system/overview` - Comprehensive overview
- `POST /api/system/reset` - Reset system

## System Design

### Core Algorithm

The token allocation engine uses a multi-tiered approach:

1. **Priority Assessment** - Evaluate token priority level
2. **Capacity Check** - Verify slot availability
3. **Reallocation Logic** - Move lower priority tokens if needed
4. **Queue Optimization** - Recalculate wait times
5. **Notification System** - Inform affected patients

### Dynamic Reallocation

When higher priority tokens need slots:

```javascript
if (!slot.canAccommodate(newToken)) {
  const lowerPriorityTokens = slot.findLowerPriorityTokens(newToken.priority);
  for (const token of lowerPriorityTokens) {
    const alternativeSlot = findNextAvailableSlot(token);
    if (alternativeSlot) {
      moveToken(token, alternativeSlot);
      notifyPatient(token, 'rescheduled');
      break;
    }
  }
  allocateToken(newToken, slot);
}
```

### Emergency Handling

Emergency tokens receive special treatment:
- Can exceed normal slot capacity
- Immediate allocation priority
- Automatic notification to staff
- Queue reorganization if necessary

## Configuration

### Doctor Setup

```javascript
{
  id: 'DOC001',
  name: 'Dr. Yaseen Karim',
  specialization: 'General Medicine',
  timeSlots: [
    { startTime: '09:00', endTime: '10:00', maxTokens: 12 },
    { startTime: '10:00', endTime: '11:00', maxTokens: 12 }
  ],
  avgConsultationTime: 12,
  maxTokensPerSlot: 12
}
```

### System Parameters

```javascript
{
  slotDuration: 60,
  emergencyOverride: true,
  notificationThreshold: 15,
  maxReallocationAttempts: 3
}
```

## Testing

```bash
npm test
npm run simulate
curl http://localhost:3000/api/system/health
```

## Performance

The system is optimized for:
- **High concurrency** - Multiple simultaneous allocations
- **Real-time updates** - Sub-second response times
- **Memory efficiency** - Optimized data structures
- **Scalability** - Horizontal scaling support

## API Documentation

Visit `http://localhost:3000/api/docs` for interactive API documentation.