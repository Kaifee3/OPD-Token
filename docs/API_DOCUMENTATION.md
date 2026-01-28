# OPD Token Allocation Engine - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently, no authentication is required. In production, implement JWT or similar authentication mechanism.

## Response Format

All responses follow this format:
```json
{
  "success": boolean,
  "data": object | array,
  "error": string,
  "message": string
}
```

## Token Endpoints

### Allocate Token
Allocates a new token for a patient with dynamic prioritization.

**Endpoint:** `POST /tokens/allocate`

**Request Body:**
```json
{
  "patientId": "P001",
  "patientName": "Sunny",
  "doctorId": "DOC001",
  "slotTime": "10:00",
  "tokenType": "ONLINE_BOOKING",
  "contactNumber": "+1234567890",
  "notes": "Regular checkup"
}
```

**Request Parameters:**
- `patientId` (required): Unique patient identifier
- `patientName` (required): Patient's full name
- `doctorId` (required): Doctor's unique identifier
- `slotTime` (required): Preferred time slot (HH:mm format)
- `tokenType` (optional): Token type - one of `EMERGENCY`, `PAID_PRIORITY`, `FOLLOW_UP`, `ONLINE_BOOKING`, `WALK_IN`
- `contactNumber` (optional): Patient's contact number
- `notes` (optional): Additional notes

**Response:**
```json
{
  "success": true,
  "token": {
    "id": "uuid",
    "patientId": "P001",
    "patientName": "Sunny",
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "ONLINE_BOOKING",
    "priority": 4,
    "status": "ALLOCATED",
    "contactNumber": "+1234567890",
    "notes": "Regular checkup",
    "createdAt": "2025-01-28T...",
    "updatedAt": "2025-01-28T...",
    "estimatedTime": "10:15"
  },
  "estimatedWaitTime": "10:15",
  "slotInfo": {
    "slotId": "DOC001-2025-01-28-10:00",
    "doctorId": "DOC001",
    "date": "2025-01-28",
    "startTime": "10:00",
    "endTime": "11:00",
    "maxCapacity": 12,
    "currentCount": 8,
    "availableSpots": 4,
    "availabilityPercentage": 33.33,
    "isFullyBooked": false,
    "isActive": true
  }
}
```

### Get Token Details
Retrieves details of a specific token.

**Endpoint:** `GET /tokens/:tokenId`

**Response:**
```json
{
  "success": true,
  "token": {
    "id": "uuid",
    "patientId": "P001",
    "patientName": "Sunny",
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "ONLINE_BOOKING",
    "priority": 4,
    "status": "ALLOCATED",
    "contactNumber": "+1234567890",
    "notes": "Regular checkup",
    "createdAt": "2025-01-28T...",
    "updatedAt": "2025-01-28T...",
    "estimatedTime": "10:15"
  }
}
```

### Cancel Token
Cancels an allocated token and frees up the slot.

**Endpoint:** `PUT /tokens/:tokenId/cancel`

**Request Body:**
```json
{
  "reason": "Patient unable to attend"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token cancelled successfully",
  "freedSlot": {
    "slotId": "DOC001-2025-01-28-10:00",
    "availableSpots": 5
  }
}
```

### Mark No-Show
Marks a token as no-show when patient doesn't arrive.

**Endpoint:** `PUT /tokens/:tokenId/no-show`

**Response:**
```json
{
  "success": true,
  "message": "Token marked as no-show",
  "freedSlot": {
    "slotId": "DOC001-2025-01-28-10:00",
    "availableSpots": 5
  }
}
```

### Check-in Patient
Marks patient as checked in when they arrive.

**Endpoint:** `PUT /tokens/:tokenId/check-in`

**Response:**
```json
{
  "success": true,
  "message": "Patient checked in successfully",
  "token": {
    "id": "uuid",
    "status": "CHECKED_IN",
    "updatedAt": "2025-01-28T..."
  }
}
```

### Get Patient Tokens
Retrieves all tokens for a specific patient.

**Endpoint:** `GET /tokens/patient/:patientId`

**Response:**
```json
{
  "success": true,
  "tokens": [
    {
      "id": "uuid",
      "patientId": "P001",
      "patientName": "Sunny",
      "doctorId": "DOC001",
      "slotTime": "10:00",
      "tokenType": "ONLINE_BOOKING",
      "status": "ALLOCATED",
      "createdAt": "2025-01-28T..."
    }
  ],
  "count": 1
}
```

## Doctor Endpoints

### Get All Doctors
Retrieves list of all doctors.

**Endpoint:** `GET /doctors`

**Response:**
```json
{
  "success": true,
  "doctors": [
    {
      "id": "DOC001",
      "name": "Dr. Yaseen Karim",
      "specialization": "General Medicine",
      "timeSlots": [
        {
          "startTime": "09:00",
          "endTime": "10:00",
          "maxTokens": 12,
          "currentTokens": 0,
          "isActive": true
        }
      ],
      "avgConsultationTime": 12,
      "maxTokensPerSlot": 12,
      "currentStatus": "AVAILABLE",
      "currentDelay": 0
    }
  ],
  "count": 3
}
```

### Get Doctor Details
Retrieves details of a specific doctor.

**Endpoint:** `GET /doctors/:doctorId`

**Response:**
```json
{
  "success": true,
  "doctor": {
    "id": "DOC001",
    "name": "Dr. Kaifee Azam",
    "specialization": "General Medicine",
    "timeSlots": [...],
    "avgConsultationTime": 12,
    "maxTokensPerSlot": 12,
    "currentStatus": "AVAILABLE",
    "currentDelay": 0
  }
}
```

### Get Doctor Queue
Retrieves current queue status for a doctor.

**Endpoint:** `GET /doctors/:doctorId/queue`

**Response:**
```json
{
  "success": true,
  "doctor": {
    "id": "DOC001",
    "name": "Dr. Bk Yadav",
    "specialization": "General Medicine"
  },
  "currentTime": "10:30",
  "totalTokensToday": 25,
  "queue": [
    {
      "slotId": "DOC001-2025-01-28-10:00",
      "startTime": "10:00",
      "endTime": "11:00",
      "maxCapacity": 12,
      "currentCount": 8,
      "tokens": [
        {
          "id": "uuid",
          "patientName": "Sunny",
          "tokenType": "ONLINE_BOOKING",
          "priority": 4,
          "estimatedTime": "10:15"
        }
      ]
    }
  ]
}
```

### Get Doctor Availability
Retrieves availability for a specific date.

**Endpoint:** `GET /doctors/:doctorId/availability`

**Query Parameters:**
- `date` (optional): Date in YYYY-MM-DD format (defaults to today)

**Response:**
```json
{
  "success": true,
  "doctor": {
    "id": "DOC001",
    "name": "Dr. Yaseen Karim",
    "specialization": "General Medicine"
  },
  "date": "2025-01-28",
  "slots": [
    {
      "slotId": "DOC001-2025-01-28-09:00",
      "startTime": "09:00",
      "endTime": "10:00",
      "maxCapacity": 12,
      "currentCount": 5,
      "availableSpots": 7,
      "availabilityPercentage": 58.33,
      "isFullyBooked": false,
      "isActive": true
    }
  ],
  "totalSlots": 6,
  "availableSlots": 4
}
```

### Update Doctor Status
Updates doctor's current status and delay information.

**Endpoint:** `PUT /doctors/:doctorId/status`

**Request Body:**
```json
{
  "status": "BUSY",
  "delay": 15
}
```

**Status Values:**
- `AVAILABLE`: Doctor is available for consultations
- `BUSY`: Doctor is currently with a patient
- `BREAK`: Doctor is on break
- `OFFLINE`: Doctor is not available

**Response:**
```json
{
  "success": true,
  "message": "Doctor status updated successfully",
  "doctor": {
    "id": "DOC001",
    "currentStatus": "BUSY",
    "currentDelay": 15,
    "updatedAt": "2025-01-28T..."
  }
}
```

## System Endpoints

### Health Check
Basic health check endpoint.

**Endpoint:** `GET /system/health`

**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2025-01-28T10:30:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

### System Statistics
Retrieves current system statistics.

**Endpoint:** `GET /system/stats`

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalTokens": 75,
    "cancelledTokens": 3,
    "noShows": 2,
    "emergencyTokens": 1,
    "activeDoctors": 3,
    "totalSlots": 18,
    "currentTime": "2025-01-28 10:30:00"
  }
}
```

### System Overview
Comprehensive system overview with real-time metrics.

**Endpoint:** `GET /system/overview`

**Response:**
```json
{
  "success": true,
  "overview": {
    "totalTokens": 75,
    "activeTokens": 45,
    "completedTokens": 25,
    "cancelledTokens": 3,
    "noShows": 2,
    "emergencyTokens": 1,
    "activeDoctors": 3,
    "busyDoctors": 1,
    "availableDoctors": 2,
    "slotUtilization": {
      "totalSlots": 18,
      "fullyBookedSlots": 5,
      "utilizationPercentage": "27.78"
    },
    "currentTime": "2025-01-28 10:30:00"
  }
}
```

### System Reset
Resets the entire system (for testing purposes only).

**Endpoint:** `POST /system/reset`

**Response:**
```json
{
  "success": true,
  "message": "System reset successfully"
}
```

## Error Responses

### Common Error Codes

- `400 Bad Request`: Invalid request parameters
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

### Error Response Format
```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information"
}
```

### Specific Error Examples

**Token Not Found:**
```json
{
  "success": false,
  "error": "Token not found"
}
```

**Slot Full:**
```json
{
  "success": false,
  "error": "Unable to accommodate token - slot fully booked"
}
```

**Doctor Not Found:**
```json
{
  "success": false,
  "error": "Doctor with ID DOC999 not found"
}
```

**Invalid Token Type:**
```json
{
  "success": false,
  "error": "Invalid token type. Valid values: EMERGENCY, PAID_PRIORITY, FOLLOW_UP, ONLINE_BOOKING, WALK_IN"
}
```

## Rate Limiting

Currently no rate limiting is implemented. In production, consider:
- 100 requests per minute per IP for general endpoints
- 10 requests per minute for allocation endpoints
- Higher limits for authenticated users

## Data Validation

All endpoints validate input data:
- Required fields must be present
- Time formats must be HH:mm
- Token types must be from predefined list
- Doctor IDs must exist in the system

## Usage Examples

### Complete Token Allocation Flow

```bash
curl -X GET "http://localhost:3000/api/doctors/DOC001/availability"

curl -X POST "http://localhost:3000/api/tokens/allocate" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P001",
    "patientName": "John Doe",
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "ONLINE_BOOKING",
    "contactNumber": "+1234567890"
  }'

curl -X GET "http://localhost:3000/api/doctors/DOC001/queue"

curl -X PUT "http://localhost:3000/api/tokens/{tokenId}/check-in"
```

### Emergency Allocation

```bash
curl -X POST "http://localhost:3000/api/tokens/allocate" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "EMG001",
    "patientName": "Emergency Patient",
    "doctorId": "DOC001",
    "slotTime": "10:00",
    "tokenType": "EMERGENCY",
    "notes": "Chest pain - urgent"
  }'
```

### Bulk Operations

```bash
# Get all tokens for a patient
curl -X GET "http://localhost:3000/api/tokens/patient/P001"

# Get system overview
curl -X GET "http://localhost:3000/api/system/overview"

# Update doctor status
curl -X PUT "http://localhost:3000/api/doctors/DOC001/status" \
  -H "Content-Type: application/json" \
  -d '{"status": "BUSY", "delay": 15}'
```