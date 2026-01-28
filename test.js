const { TokenAllocationService } = require('./src/services/TokenAllocationService');
const { TOKEN_TYPES } = require('./src/models/Token');

/**
 * Simple test to verify the token allocation system
 */
async function runTests() {
  console.log('🧪 Running Token Allocation System Tests\n');

  const tokenService = new TokenAllocationService();

  // Initialize with sample doctors
  const sampleDoctors = [
    {
      id: 'DOC001',
      name: 'Dr. Test Johnson',
      specialization: 'General Medicine',
      timeSlots: [
        { startTime: '09:00', endTime: '10:00', maxTokens: 2 },
        { startTime: '10:00', endTime: '11:00', maxTokens: 2 }
      ],
      avgConsultationTime: 15,
      maxTokensPerSlot: 2
    }
  ];

  tokenService.initializeDoctors(sampleDoctors);

  // Test 1: Basic token allocation
  console.log('Test 1: Basic token allocation');
  try {
    const result1 = await tokenService.allocateToken({
      patientId: 'P001',
      patientName: 'Test Patient 1',
      doctorId: 'DOC001',
      slotTime: '09:00',
      tokenType: 'ONLINE_BOOKING',
      contactNumber: '+1234567890'
    });
    console.log(result1.success ? '✅ PASSED' : '❌ FAILED');
    console.log(`   Token ID: ${result1.token?.id}`);
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Test 2: Fill slot to capacity
  console.log('\nTest 2: Fill slot to capacity');
  try {
    const result2 = await tokenService.allocateToken({
      patientId: 'P002',
      patientName: 'Test Patient 2',
      doctorId: 'DOC001',
      slotTime: '09:00',
      tokenType: 'WALK_IN'
    });
    console.log(result2.success ? '✅ PASSED' : '❌ FAILED');
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Test 3: Try to exceed capacity with regular token
  console.log('\nTest 3: Attempt to exceed capacity (should fail)');
  try {
    const result3 = await tokenService.allocateToken({
      patientId: 'P003',
      patientName: 'Test Patient 3',
      doctorId: 'DOC001',
      slotTime: '09:00',
      tokenType: 'WALK_IN'
    });
    console.log(result3.success ? '❌ FAILED (should not succeed)' : '✅ PASSED (correctly rejected)');
  } catch (error) {
    console.log('✅ PASSED (correctly rejected):', error.message);
  }

  // Test 4: Emergency override
  console.log('\nTest 4: Emergency token override');
  try {
    const result4 = await tokenService.allocateToken({
      patientId: 'EMG001',
      patientName: 'Emergency Patient',
      doctorId: 'DOC001',
      slotTime: '09:00',
      tokenType: 'EMERGENCY',
      notes: 'Emergency case'
    });
    console.log(result4.success ? '✅ PASSED' : '❌ FAILED');
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Test 5: Priority reallocation
  console.log('\nTest 5: Priority reallocation');
  try {
    const result5 = await tokenService.allocateToken({
      patientId: 'P004',
      patientName: 'Priority Patient',
      doctorId: 'DOC001',
      slotTime: '09:00',
      tokenType: 'PAID_PRIORITY'
    });
    console.log(result5.success ? '✅ PASSED' : '❌ FAILED');
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Test 6: Token cancellation
  console.log('\nTest 6: Token cancellation');
  try {
    const tokens = Array.from(tokenService.tokens.values());
    if (tokens.length > 0) {
      const tokenToCancel = tokens[0];
      const result6 = await tokenService.cancelToken(tokenToCancel.id, 'Test cancellation');
      console.log(result6.success ? '✅ PASSED' : '❌ FAILED');
    } else {
      console.log('❌ FAILED: No tokens to cancel');
    }
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Test 7: Queue status
  console.log('\nTest 7: Queue status retrieval');
  try {
    const queueStatus = tokenService.getQueueStatus('DOC001');
    console.log('✅ PASSED');
    console.log(`   Total tokens today: ${queueStatus.totalTokensToday}`);
  } catch (error) {
    console.log('❌ FAILED:', error.message);
  }

  // Display final statistics
  console.log('\n📊 Final Statistics:');
  const stats = tokenService.getSystemStats();
  console.log(`   Total tokens: ${stats.totalTokens}`);
  console.log(`   Cancelled tokens: ${stats.cancelledTokens}`);
  console.log(`   Emergency tokens: ${stats.emergencyTokens}`);

  console.log('\n✨ Test suite completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests };