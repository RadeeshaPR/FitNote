/**
 * Walking API Test Suite
 * 
 * This file contains example requests to test all Walking API endpoints.
 * Run this with: node test-walking.js (after building TypeScript)
 * Or use these as examples for curl, Postman, or your frontend app.
 * 
 * Before running:
 * 1. Start the backend: npm run dev
 * 2. The server should be running on http://localhost:3000
 */

const BASE_URL = 'http://localhost:3000/api';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

// Helper function to log formatted messages
function log(title, message, color = 'cyan') {
  console.log(`\n${colors.bright}${colors[color]}${title}${colors.reset}`);
  console.log(message);
}

// Async delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test 1: Health Check
async function testHealthCheck() {
  log('Test 1: Health Check', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/health`);
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    log('Result', '✅ Server is running!', 'green');
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 2: Add Walking Data (from steps)
async function testAddWalkingSteps() {
  log('Test 2: Add Walking Data (5000 steps)', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: 5000,
        userId: 'student-001'
      })
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    
    if (data.success) {
      log('Result', `✅ ${data.message}`, 'green');
    } else {
      log('Error', `❌ ${data.error}`, 'red');
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 3: Add More Walking Data
async function testAddMoreWalkingSteps() {
  log('Test 3: Add More Walking Data (8000 steps)', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: 8000,
        userId: 'student-001'
      })
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 4: Add Third Walking Data
async function testAddThirdWalkingSteps() {
  log('Test 4: Add Third Walking Data (6500 steps)', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: 6500,
        userId: 'student-001'
      })
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 5: Get Total Distance
async function testGetTotalDistance() {
  log('Test 5: Get Total Distance', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/stats?userId=student-001`);
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    
    if (data.success) {
      log('Result Summary', `
📊 Total Distance: ${data.stats.totalDistance} km
📈 Total Steps: ${data.stats.totalSteps}
📋 Number of Records: ${data.stats.totalRecords}
⌛ Average Distance: ${data.stats.averageDistance} km
🔝 Max Distance: ${data.stats.maxDistance} km
🔻 Min Distance: ${data.stats.minDistance} km`, 'green');
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 6: Get Average Distance
async function testGetAverageDistance() {
  log('Test 6: Get Average Distance (extracted from stats)', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/stats?userId=student-001`);
    const data = await response.json();
    
    if (data.success) {
      const avgDistance = data.stats.averageDistance;
      log('Result', `✅ Average Walking Distance: ${avgDistance} km per record`, 'green');
      console.log(`\nCalculation:\n(Total Distance / Number of Records) = (${data.stats.totalDistance} / ${data.stats.totalRecords}) = ${avgDistance} km`);
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 7: Get All Walking Records
async function testGetAllRecords() {
  log('Test 7: Get All Walking Records', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps?userId=student-001`);
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    
    if (data.success) {
      log('Result', `✅ Retrieved ${data.count} walking records`, 'green');
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 8: Test with Different User
async function testDifferentUser() {
  log('Test 8: Add Data for Different User', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: 3000,
        userId: 'student-002'
      })
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    log('Result', `✅ Data saved for different user`, 'green');
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 9: Delete Records
async function testDeleteRecords() {
  log('Test 9: Delete All Records for student-002', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/all?userId=student-002`, {
      method: 'DELETE'
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    
    if (data.success) {
      log('Result', `✅ ${data.message}`, 'green');
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Test 10: Error Handling - Invalid Steps
async function testErrorHandling() {
  log('Test 10: Error Handling - Invalid Steps (negative)', '-----------------------------------');
  try {
    const response = await fetch(`${BASE_URL}/walking/steps/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        steps: -100,
        userId: 'student-001'
      })
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
    
    if (!data.success) {
      log('Result', `✅ Error correctly handled: ${data.error}`, 'green');
    }
  } catch (error) {
    log('Error', `❌ ${error.message}`, 'red');
  }
}

// Main test runner
async function runAllTests() {
  log('🏃 Walking API Test Suite', '═══════════════════════════════════════════', 'bright');
  console.log('Starting tests... Make sure the backend is running!');
  
  await testHealthCheck();
  await delay(500);
  
  await testAddWalkingSteps();
  await delay(500);
  
  await testAddMoreWalkingSteps();
  await delay(500);
  
  await testAddThirdWalkingSteps();
  await delay(500);
  
  await testGetTotalDistance();
  await delay(500);
  
  await testGetAverageDistance();
  await delay(500);
  
  await testGetAllRecords();
  await delay(500);
  
  await testDifferentUser();
  await delay(500);
  
  await testDeleteRecords();
  await delay(500);
  
  await testErrorHandling();
  
  log('✅ Test Suite Complete!', '═══════════════════════════════════════════', 'green');
  console.log('\n📝 Summary:');
  console.log('   - Total steps in 3 records: 5000 + 8000 + 6500 = 19500 steps');
  console.log('   - Total distance: 19500 × 0.762m = 14.859 km ≈ 14.86 km');
  console.log('   - Average distance: 14.86 km / 3 = 4.95 km per record\n');
}

// Run tests
runAllTests().catch(error => {
  log('Fatal Error', `❌ ${error.message}`, 'red');
  process.exit(1);
});
