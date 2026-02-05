// API Configuration
// Change this based on your environment

// ============================================
// IMPORTANT: Choose the correct configuration
// ============================================

// Option 1: For Web/Expo Web (localhost)
// export const API_BASE_URL = 'http://localhost:3000/api';

// Option 2: For Android Emulator (use 10.0.2.2 instead of localhost)
// export const API_BASE_URL = 'http://10.0.2.2:3000/api';

// Option 3: For Physical Device (iPhone/Android phone)
// STEP 1: Find your computer's IP address
//   - Windows: Open cmd and run: ipconfig (look for IPv4 Address)
//   - Mac: Open terminal and run: ifconfig | grep "inet " | grep -v 127.0.0.1
//   - Linux: Open terminal and run: ip addr show
// STEP 2: Replace the IP below with YOUR computer's IP address
// STEP 3: Make sure your phone and computer are on the SAME WiFi network
export const API_BASE_URL = 'http://172.17.74.163:3000/api';

// Option 4: For iOS Simulator (use localhost)
// export const API_BASE_URL = 'http://localhost:3000/api';

// Option 5: For production
// export const API_BASE_URL = 'https://your-production-api.com/api';

// ============================================
// Troubleshooting Connection Issues:
// ============================================
// 1. Make sure backend server is running: cd FitNote/backend && npm run dev
// 2. Test if server is accessible: Open browser and go to http://YOUR_IP:3000/api/health
// 3. Disable Windows Firewall temporarily to test
// 4. Make sure both devices are on the same network
// 5. Try pinging your computer from your phone using a ping app

