const { Token, TOKEN_TYPES, TOKEN_STATUS } = require('../models/Token');
const { Doctor } = require('../models/Doctor');
const { TimeSlot } = require('../models/TimeSlot');
const moment = require('moment');

class TokenAllocationService {
  constructor() {
    this.doctors = new Map();
    this.tokens = new Map();
    this.timeSlots = new Map();
    this.dailyStats = {
      totalTokens: 0,
      cancelledTokens: 0,
      noShows: 0,
      emergencyTokens: 0
    };
  }

  initializeDoctors(doctorsData) {
    doctorsData.forEach(docData => {
      const doctor = new Doctor(docData);
      this.doctors.set(doctor.id, doctor);
      
      doctor.timeSlots.forEach(slot => {
        const timeSlot = new TimeSlot({
          doctorId: doctor.id,
          startTime: slot.startTime,
          endTime: slot.endTime,
          maxCapacity: slot.maxTokens
        });
        this.timeSlots.set(timeSlot.getSlotId(), timeSlot);
      });
    });
  }

  async allocateToken(tokenRequest) {
    try {
      const {
        patientId,
        patientName,
        doctorId,
        slotTime,
        tokenType,
        contactNumber,
        notes
      } = tokenRequest;

      const doctor = this.doctors.get(doctorId);
      if (!doctor) {
        throw new Error(`Doctor with ID ${doctorId} not found`);
      }

      const targetSlot = this.findBestSlot(doctorId, slotTime, tokenType);
      if (!targetSlot) {
        throw new Error(`No available slot found for the requested time`);
      }

      const token = new Token({
        patientId,
        patientName,
        doctorId,
        slotTime: targetSlot.startTime,
        tokenType,
        contactNumber,
        notes
      });

      await this.processTokenAllocation(token, targetSlot);

      this.tokens.set(token.id, token);
      
      this.updateStats(tokenType);

      token.updateEstimatedTime(this.calculateEstimatedTime(token));

      return {
        success: true,
        token: token.toJSON(),
        estimatedWaitTime: token.estimatedTime,
        slotInfo: targetSlot.toJSON()
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  findBestSlot(doctorId, preferredSlotTime, tokenType) {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) return null;

    if (tokenType === 'EMERGENCY') {
      return this.findEmergencySlot(doctorId, preferredSlotTime);
    }

    const exactSlot = this.getSlotByTime(doctorId, preferredSlotTime);
    if (exactSlot && exactSlot.canAccommodate(tokenType)) {
      return exactSlot;
    }

    return this.findNextAvailableSlot(doctorId, preferredSlotTime, tokenType);
  }

  findEmergencySlot(doctorId, preferredSlotTime) {
    const currentTime = moment();
    const doctorSlots = Array.from(this.timeSlots.values())
      .filter(slot => slot.doctorId === doctorId && slot.isActive)
      .sort((a, b) => moment(a.startTime, 'HH:mm').diff(moment(b.startTime, 'HH:mm')));

    for (const slot of doctorSlots) {
      const slotStart = moment(slot.startTime, 'HH:mm');
      if (slotStart.isAfter(currentTime.subtract(30, 'minutes'))) {
        return slot;
      }
    }

    return doctorSlots[0];
  }

  findNextAvailableSlot(doctorId, preferredSlotTime, tokenType) {
    const doctorSlots = Array.from(this.timeSlots.values())
      .filter(slot => 
        slot.doctorId === doctorId && 
        slot.isActive &&
        slot.canAccommodate(tokenType)
      )
      .sort((a, b) => moment(a.startTime, 'HH:mm').diff(moment(b.startTime, 'HH:mm')));

    const preferredMoment = moment(preferredSlotTime, 'HH:mm');
    
    for (const slot of doctorSlots) {
      const slotMoment = moment(slot.startTime, 'HH:mm');
      if (slotMoment.isSameOrAfter(preferredMoment)) {
        return slot;
      }
    }

    return null;
  }

  getSlotByTime(doctorId, slotTime) {
    const slotId = `${doctorId}-${moment().format('YYYY-MM-DD')}-${slotTime}`;
    return this.timeSlots.get(slotId);
  }

  async processTokenAllocation(token, targetSlot) {
    if (!targetSlot.canAccommodate(token.tokenType)) {
      await this.handleCapacityExceeded(token, targetSlot);
    } else {
      targetSlot.addToken(token.id, token.tokenType);
    }
  }

  async handleCapacityExceeded(newToken, targetSlot) {
    if (newToken.tokenType === 'EMERGENCY') {
      targetSlot.addToken(newToken.id, newToken.tokenType);
      await this.notifyCapacityExceeded(targetSlot, newToken);
      return;
    }

    const success = await this.reallocateLowerPriorityTokens(newToken, targetSlot);
    if (!success) {
      throw new Error('Unable to accommodate token - slot fully booked');
    }
  }

  async reallocateLowerPriorityTokens(newToken, targetSlot) {
    const slotTokens = targetSlot.tokens
      .map(tokenId => this.tokens.get(tokenId))
      .filter(token => token && token.priority > newToken.priority)
      .sort((a, b) => b.priority - a.priority);

    if (slotTokens.length === 0) {
      return false;
    }

    const tokenToMove = slotTokens[0];
    const newSlot = this.findNextAvailableSlot(
      tokenToMove.doctorId, 
      targetSlot.startTime, 
      tokenToMove.tokenType
    );

    if (newSlot) {
      targetSlot.removeToken(tokenToMove.id);
      newSlot.addToken(tokenToMove.id, tokenToMove.tokenType);
      tokenToMove.slotTime = newSlot.startTime;
      tokenToMove.updateEstimatedTime(this.calculateEstimatedTime(tokenToMove));
      
      targetSlot.addToken(newToken.id, newToken.tokenType);
      
      await this.notifyPatientTimeChange(tokenToMove);
      
      return true;
    }

    return false;
  }

  async cancelToken(tokenId, reason = '') {
    const token = this.tokens.get(tokenId);
    if (!token) {
      throw new Error('Token not found');
    }

    if (token.status === TOKEN_STATUS.CANCELLED || token.status === TOKEN_STATUS.COMPLETED) {
      throw new Error('Token already cancelled or completed');
    }

    const slotId = `${token.doctorId}-${moment().format('YYYY-MM-DD')}-${token.slotTime}`;
    const timeSlot = this.timeSlots.get(slotId);
    if (timeSlot) {
      timeSlot.removeToken(tokenId);
    }

    token.updateStatus(TOKEN_STATUS.CANCELLED);
    token.notes = `${token.notes || ''} | Cancelled: ${reason}`;

    this.dailyStats.cancelledTokens++;

    await this.processWaitingList(token.doctorId, token.slotTime);

    return {
      success: true,
      message: 'Token cancelled successfully',
      freedSlot: timeSlot ? timeSlot.toJSON() : null
    };
  }

  async markNoShow(tokenId) {
    const token = this.tokens.get(tokenId);
    if (!token) {
      throw new Error('Token not found');
    }

    token.updateStatus(TOKEN_STATUS.NO_SHOW);
    this.dailyStats.noShows++;

    const slotId = `${token.doctorId}-${moment().format('YYYY-MM-DD')}-${token.slotTime}`;
    const timeSlot = this.timeSlots.get(slotId);
    if (timeSlot) {
      timeSlot.removeToken(tokenId);
    }

    await this.processWaitingList(token.doctorId, token.slotTime);

    return {
      success: true,
      message: 'Token marked as no-show',
      freedSlot: timeSlot ? timeSlot.toJSON() : null
    };
  }

  calculateEstimatedTime(token) {
    const doctor = this.doctors.get(token.doctorId);
    if (!doctor) return null;

    const slotId = `${token.doctorId}-${moment().format('YYYY-MM-DD')}-${token.slotTime}`;
    const timeSlot = this.timeSlots.get(slotId);
    if (!timeSlot) return null;

    const precedingTokens = timeSlot.tokens
      .map(tokenId => this.tokens.get(tokenId))
      .filter(t => t && t.priority <= token.priority && t.createdAt < token.createdAt)
      .length;

    const estimatedWait = precedingTokens * doctor.avgConsultationTime + doctor.currentDelay;
    const slotStartTime = moment(token.slotTime, 'HH:mm');
    
    return slotStartTime.add(estimatedWait, 'minutes').format('HH:mm');
  }

  getQueueStatus(doctorId) {
    const doctor = this.doctors.get(doctorId);
    if (!doctor) {
      throw new Error('Doctor not found');
    }

    const today = moment().format('YYYY-MM-DD');
    const doctorSlots = Array.from(this.timeSlots.values())
      .filter(slot => slot.doctorId === doctorId && slot.date === today);

    const queueData = doctorSlots.map(slot => {
      const tokens = slot.tokens
        .map(tokenId => this.tokens.get(tokenId))
        .filter(token => token && token.status === TOKEN_STATUS.ALLOCATED)
        .sort((a, b) => a.priority - b.priority || a.createdAt - b.createdAt);

      return {
        ...slot.toJSON(),
        tokens: tokens.map(token => token.toJSON())
      };
    });

    return {
      doctor: doctor.toJSON(),
      currentTime: moment().format('HH:mm'),
      totalTokensToday: Array.from(this.tokens.values())
        .filter(token => token.doctorId === doctorId).length,
      queue: queueData
    };
  }

  updateStats(tokenType) {
    this.dailyStats.totalTokens++;
    if (tokenType === 'EMERGENCY') {
      this.dailyStats.emergencyTokens++;
    }
  }

  async processWaitingList(doctorId, slotTime) {
  }

  async notifyPatientTimeChange(token) {
    console.log(`Notification: Token ${token.id} rescheduled to ${token.slotTime}`);
  }

  async notifyCapacityExceeded(slot, emergencyToken) {
    console.log(`Emergency token ${emergencyToken.id} allocated - slot ${slot.getSlotId()} over capacity`);
  }

  getSystemStats() {
    return {
      ...this.dailyStats,
      activeDoctors: this.doctors.size,
      totalSlots: this.timeSlots.size,
      currentTime: moment().format('YYYY-MM-DD HH:mm:ss')
    };
  }
}

module.exports = { TokenAllocationService };