const moment = require('moment');

class Doctor {
  constructor({
    id,
    name,
    specialization,
    timeSlots = [],
    avgConsultationTime = 15,
    maxTokensPerSlot = 10
  }) {
    this.id = id;
    this.name = name;
    this.specialization = specialization;
    this.timeSlots = timeSlots;
    this.avgConsultationTime = avgConsultationTime;
    this.maxTokensPerSlot = maxTokensPerSlot;
    this.currentStatus = 'AVAILABLE';
    this.currentDelay = 0;
  }

  addTimeSlot(startTime, endTime, maxTokens = null) {
    const slot = {
      startTime,
      endTime,
      maxTokens: maxTokens || this.maxTokensPerSlot,
      currentTokens: 0,
      isActive: true
    };
    this.timeSlots.push(slot);
    return slot;
  }

  getSlotByTime(slotTime) {
    return this.timeSlots.find(slot => {
      const slotStart = moment(slot.startTime, 'HH:mm');
      const slotEnd = moment(slot.endTime, 'HH:mm');
      const queryTime = moment(slotTime, 'HH:mm');
      
      return queryTime.isBetween(slotStart, slotEnd, null, '[)');
    });
  }

  canAccommodateToken(slotTime, tokenType) {
    const slot = this.getSlotByTime(slotTime);
    if (!slot || !slot.isActive) return false;
    
    if (tokenType === 'EMERGENCY') return true;
    
    return slot.currentTokens < slot.maxTokens;
  }

  updateStatus(status, delay = 0) {
    this.currentStatus = status;
    this.currentDelay = delay;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      specialization: this.specialization,
      timeSlots: this.timeSlots,
      avgConsultationTime: this.avgConsultationTime,
      maxTokensPerSlot: this.maxTokensPerSlot,
      currentStatus: this.currentStatus,
      currentDelay: this.currentDelay
    };
  }
}

module.exports = { Doctor };