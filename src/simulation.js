const { TokenAllocationService } = require('./services/TokenAllocationService');
const { TOKEN_TYPES } = require('./models/Token');
const moment = require('moment');

class OPDSimulation {
  constructor() {
    this.tokenService = new TokenAllocationService();
    this.simulationLog = [];
    this.patients = this.generatePatients();
  }

  initializeSimulation() {
    console.log('🏥 Starting OPD Day Simulation');
    console.log('=====================================\n');

    const doctors = [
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

    this.tokenService.initializeDoctors(doctors);
    this.log('System initialized with 3 doctors and their time slots');
  }

  generatePatients() {
    const firstNames = ['John', 'Sarah', 'Michael', 'Emily', 'David', 'Lisa', 'Robert', 'Jennifer', 'James', 'Maria',
                       'William', 'Patricia', 'Richard', 'Linda', 'Joseph', 'Barbara', 'Thomas', 'Elizabeth', 'Christopher', 'Susan'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
                       'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

    const patients = [];
    
    for (let i = 0; i < 35; i++) {
      patients.push({
        id: `P${(i + 1).toString().padStart(3, '0')}`,
        name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        type: 'ONLINE_BOOKING',
        arrivalTime: this.getRandomTime('08:45', '16:00'),
        contact: `+1-555-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        notes: 'Online booking - regular checkup'
      });
    }

    for (let i = 35; i < 55; i++) {
      patients.push({
        id: `P${(i + 1).toString().padStart(3, '0')}`,
        name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        type: 'WALK_IN',
        arrivalTime: this.getRandomTime('09:00', '17:00'),
        contact: `+1-555-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        notes: 'Walk-in patient'
      });
    }

    for (let i = 55; i < 65; i++) {
      patients.push({
        id: `P${(i + 1).toString().padStart(3, '0')}`,
        name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        type: 'PAID_PRIORITY',
        arrivalTime: this.getRandomTime('09:30', '16:30'),
        contact: `+1-555-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        notes: 'Priority consultation'
      });
    }

    for (let i = 65; i < 75; i++) {
      patients.push({
        id: `P${(i + 1).toString().padStart(3, '0')}`,
        name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        type: 'FOLLOW_UP',
        arrivalTime: this.getRandomTime('10:00', '16:00'),
        contact: `+1-555-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        notes: 'Follow-up appointment'
      });
    }

    return patients.sort((a, b) => moment(a.arrivalTime, 'HH:mm').diff(moment(b.arrivalTime, 'HH:mm')));
  }

  getRandomTime(start, end) {
    const startMoment = moment(start, 'HH:mm');
    const endMoment = moment(end, 'HH:mm');
    const diffMinutes = endMoment.diff(startMoment, 'minutes');
    const randomMinutes = Math.floor(Math.random() * diffMinutes);
    return startMoment.add(randomMinutes, 'minutes').format('HH:mm');
  }

  getRandomDoctorId() {
    const doctors = ['DOC001', 'DOC002', 'DOC003'];
    return doctors[Math.floor(Math.random() * doctors.length)];
  }

  log(message) {
    const timestamp = moment().format('HH:mm:ss');
    const logEntry = `[${timestamp}] ${message}`;
    this.simulationLog.push(logEntry);
    console.log(logEntry);
  }

  async simulateTokenAllocations() {
    this.log('\n Starting token allocation process...\n');

    let successCount = 0;
    let failureCount = 0;

    for (const patient of this.patients) {
      const doctorId = this.getRandomDoctorId();
      const preferredSlot = this.getPreferredSlot(patient.arrivalTime);

      try {
        const result = await this.tokenService.allocateToken({
          patientId: patient.id,
          patientName: patient.name,
          doctorId: doctorId,
          slotTime: preferredSlot,
          tokenType: patient.type,
          contactNumber: patient.contact,
          notes: patient.notes
        });

        if (result.success) {
          successCount++;
          this.log(`✅ Token allocated: ${patient.name} (${patient.type}) -> Dr. ${this.getDoctorName(doctorId)} at ${result.token.slotTime}`);
        } else {
          failureCount++;
          this.log(`❌ Failed to allocate: ${patient.name} - ${result.error}`);
        }
      } catch (error) {
        failureCount++;
        this.log(`❌ Error allocating token for ${patient.name}: ${error.message}`);
      }
    }

    this.log(`\n📊 Allocation Summary: ${successCount} successful, ${failureCount} failed\n`);
  }

  getDoctorName(doctorId) {
    const doctor = this.tokenService.doctors.get(doctorId);
    return doctor ? doctor.name : 'Unknown';
  }

  getPreferredSlot(arrivalTime) {
    const arrival = moment(arrivalTime, 'HH:mm');
    
    const minutes = arrival.minutes();
    if (minutes <= 30) {
      return arrival.startOf('hour').add(30, 'minutes').format('HH:mm');
    } else {
      return arrival.add(1, 'hour').startOf('hour').format('HH:mm');
    }
  }

  async simulateRealWorldEvents() {
    this.log('\n  Simulating real-world events...\n');

    const allTokens = Array.from(this.tokenService.tokens.values());

    const cancellationCount = Math.floor(allTokens.length * 0.05);
    for (let i = 0; i < cancellationCount; i++) {
      const randomToken = allTokens[Math.floor(Math.random() * allTokens.length)];
      if (randomToken.status === 'ALLOCATED') {
        await this.tokenService.cancelToken(randomToken.id, 'Patient cancelled appointment');
        this.log(` Cancelled: ${randomToken.patientName}`);
      }
    }

    const noShowCount = Math.floor(allTokens.length * 0.03);
    for (let i = 0; i < noShowCount; i++) {
      const randomToken = allTokens[Math.floor(Math.random() * allTokens.length)];
      if (randomToken.status === 'ALLOCATED') {
        await this.tokenService.markNoShow(randomToken.id);
        this.log(` No-show: ${randomToken.patientName}`);
      }
    }

    const emergencies = [
      { name: 'Emergency Patient 1', reason: 'Chest pain' },
      { name: 'Emergency Patient 2', reason: 'Accident victim' },
      { name: 'Emergency Patient 3', reason: 'Severe allergic reaction' }
    ];

    for (const emergency of emergencies) {
      const doctorId = this.getRandomDoctorId();
      const currentTime = moment().format('HH:mm');
      
      try {
        const result = await this.tokenService.allocateToken({
          patientId: `EMG${Date.now()}`,
          patientName: emergency.name,
          doctorId: doctorId,
          slotTime: currentTime,
          tokenType: 'EMERGENCY',
          contactNumber: '+1-555-EMERGENCY',
          notes: `Emergency: ${emergency.reason}`
        });

        if (result.success) {
          this.log(`🚨 Emergency allocated: ${emergency.name} -> Dr. ${this.getDoctorName(doctorId)}`);
        }
      } catch (error) {
        this.log(`❌ Failed to allocate emergency: ${emergency.name}`);
      }
    }

    const doctorIds = ['DOC001', 'DOC002', 'DOC003'];
    for (const doctorId of doctorIds) {
      if (Math.random() < 0.3) {
        const delay = Math.floor(Math.random() * 30) + 5;
        const doctor = this.tokenService.doctors.get(doctorId);
        doctor.updateStatus('BUSY', delay);
        this.log(`⏰ Dr. ${doctor.name} delayed by ${delay} minutes`);
      }
    }
  }

  displayResults() {
    this.log('\n SIMULATION RESULTS');
    this.log('=====================\n');

    const stats = this.tokenService.getSystemStats();
    this.log(`Total tokens allocated: ${stats.totalTokens}`);
    this.log(`Cancelled tokens: ${stats.cancelledTokens}`);
    this.log(`No-shows: ${stats.noShows}`);
    this.log(`Emergency tokens: ${stats.emergencyTokens}`);


    this.log('\n Doctor-wise Queue Status:\n');
    
    for (const [doctorId, doctor] of this.tokenService.doctors) {
      try {
        const queueStatus = this.tokenService.getQueueStatus(doctorId);
        this.log(`${doctor.name} (${doctor.specialization}):`);
        this.log(`  Status: ${doctor.currentStatus} (Delay: ${doctor.currentDelay} mins)`);
        
        let totalPatients = 0;
        queueStatus.queue.forEach(slot => {
          totalPatients += slot.tokens.length;
          if (slot.tokens.length > 0) {
            this.log(`  ${slot.startTime}-${slot.endTime}: ${slot.tokens.length}/${slot.maxCapacity} patients`);
          }
        });
        this.log(`  Total patients today: ${totalPatients}\n`);
      } catch (error) {
        this.log(`  Error getting queue status: ${error.message}\n`);
      }
    }

    this.log(' Slot Utilization:');
    const totalSlots = Array.from(this.tokenService.timeSlots.values()).length;
    const fullyBookedSlots = Array.from(this.tokenService.timeSlots.values())
      .filter(slot => slot.isFullyBooked()).length;
    const utilizationPercentage = totalSlots > 0 ? (fullyBookedSlots / totalSlots * 100).toFixed(2) : 0;
    
    this.log(`Total slots: ${totalSlots}`);
    this.log(`Fully booked slots: ${fullyBookedSlots}`);
    this.log(`Utilization: ${utilizationPercentage}%\n`);
  }

  async runSimulation() {
    this.initializeSimulation();
    await this.simulateTokenAllocations();
    await this.simulateRealWorldEvents();
    this.displayResults();
    
    console.log('\n Simulation completed successfully!');
    console.log('\n Key Features Demonstrated:');
    console.log('   - Dynamic token allocation with priority management');
    console.log('   - Automatic reallocation when slots become available');
    console.log('   - Emergency token handling (can exceed slot capacity)');
    console.log('   - Real-world event simulation (cancellations, no-shows, delays)');
    console.log('   - Queue management and estimated wait times');
    console.log('   - Multi-doctor schedule coordination');
  }
}

if (require.main === module) {
  const simulation = new OPDSimulation();
  simulation.runSimulation().catch(console.error);
}

module.exports = { OPDSimulation };