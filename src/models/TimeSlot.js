class TimeSlot {
  constructor({
    doctorId,
    startTime,
    endTime,
    maxCapacity,
    date = new Date().toISOString().split('T')[0]
  }) {
    this.doctorId = doctorId;
    this.startTime = startTime;
    this.endTime = endTime;
    this.date = date;
    this.maxCapacity = maxCapacity;
    this.currentCount = 0;
    this.reservedCount = 0;
    this.tokens = [];
    this.isActive = true;
    this.notes = '';
  }

  getSlotId() {
    return `${this.doctorId}-${this.date}-${this.startTime}`;
  }

  canAccommodate(tokenType) {
    if (tokenType === 'EMERGENCY') return true;
    
    return this.currentCount < this.maxCapacity;
  }

  addToken(tokenId, tokenType) {
    if (!this.canAccommodate(tokenType) && tokenType !== 'EMERGENCY') {
      throw new Error('Slot capacity exceeded');
    }
    
    this.tokens.push(tokenId);
    this.currentCount++;
    
    return true;
  }

  removeToken(tokenId) {
    const index = this.tokens.indexOf(tokenId);
    if (index > -1) {
      this.tokens.splice(index, 1);
      this.currentCount--;
      return true;
    }
    return false;
  }

  getAvailabilityPercentage() {
    return ((this.maxCapacity - this.currentCount) / this.maxCapacity) * 100;
  }

  isFullyBooked() {
    return this.currentCount >= this.maxCapacity;
  }

  deactivate(reason = '') {
    this.isActive = false;
    this.notes = reason;
  }

  activate() {
    this.isActive = true;
    this.notes = '';
  }

  toJSON() {
    return {
      slotId: this.getSlotId(),
      doctorId: this.doctorId,
      date: this.date,
      startTime: this.startTime,
      endTime: this.endTime,
      maxCapacity: this.maxCapacity,
      currentCount: this.currentCount,
      reservedCount: this.reservedCount,
      availableSpots: this.maxCapacity - this.currentCount,
      availabilityPercentage: this.getAvailabilityPercentage(),
      isFullyBooked: this.isFullyBooked(),
      isActive: this.isActive,
      tokens: this.tokens,
      notes: this.notes
    };
  }
}

module.exports = { TimeSlot };