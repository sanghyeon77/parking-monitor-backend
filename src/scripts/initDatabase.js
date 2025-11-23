/**
 * 데이터베이스 초기화 스크립트
 * 주차장 초기 데이터를 생성합니다
 */

require('dotenv').config();
const { initializeFirebase } = require('../config/firebase');
const ParkingService = require('../services/parkingService');

async function main() {
  console.log('🔧 데이터베이스 초기화 시작...');
  
  try {
    // Firebase 초기화
    initializeFirebase();
    
    // 주차장 초기 데이터 생성
    await ParkingService.initializeParkingLots();
    
    console.log('✅ 데이터베이스 초기화 완료!');
    process.exit(0);
  } catch (error) {
    console.error('❌ 초기화 실패:', error);
    process.exit(1);
  }
}

main();
