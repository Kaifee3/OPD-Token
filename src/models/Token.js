const { v4: uuidv4 } = require('uuid');
const moment = require('moment');

const TOKEN_TYPES = {
  EMERGENCY: { name: 'EMERGENCY', priority: 1 },
  PAID_PRIORITY: { name: 'PAID_PRIORITY', priority: 2 },
  FOLLOW_UP: { name: 'FOLLOW_UP', priority: 3 },
  ONLINE_BOOKING: { name: 'ONLINE_BOOKING', priority: 4 },
  WALK_IN: { name: 'WALK_IN', priority: 5 }
};

const TOKEN_STATUS = {
  ALLOCATED: 'ALLOCATED',
  CHECKED_IN: 'CHECKED_IN',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
  COMPLETED: 'COMPLETED'
};

class Token {
  constructor({
    patientId,
    patientName,
    doctorId,
    slotTime,
    tokenType = TOKEN_TYPES.WALK_IN.name,
    contactNumber = null,
    notes = null
  }) {
    this.id = uuidv4();
    this.patientId = patientId;
    this.patientName = patientName;
    this.doctorId = doctorId;
    this.slotTime = slotTime;
    this.tokenType = tokenType;
    this.priority = TOKEN_TYPES[tokenType].priority;
    this.status = TOKEN_STATUS.ALLOCATED;
    this.contactNumber = contactNumber;
    this.notes = notes;
    this.createdAt = new Date();
    this.updatedAt = new Date();
    this.estimatedTime = null;
  }

  updateStatus(newStatus) {
    this.status = newStatus;
    this.updatedAt = new Date();
  }

  updateEstimatedTime(estimatedTime) {
    this.estimatedTime = estimatedTime;
  }

  toJSON() {
    return {
      id: this.id,
      patientId: this.patientId,
      patientName: this.patientName,
      doctorId: this.doctorId,
      slotTime: this.slotTime,
      tokenType: this.tokenType,
      priority: this.priority,
      status: this.status,
      contactNumber: this.contactNumber,
      notes: this.notes,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      estimatedTime: this.estimatedTime
    };
  }
}

module.exports = { Token, TOKEN_TYPES, TOKEN_STATUS };