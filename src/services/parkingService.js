/**
 * 주차장 관련 비즈니스 로직
 */

const { getFirestore } = require('../config/firebase');
const HistoryService = require('./historyService');

class ParkingService {
  /**
   * 주차장 상태 업데이트 (Discord 봇에서 호출)
   */
  static async updateParkingStatus(updateData) {
    const db = getFirestore();
    const {
      parkingLotId,
      imageUrl,
      totalSpaces,
      occupiedSpaces,
      emptySpaces,
      emptyRatio,
      analysisTime,
      statusText
    } = updateData;

    // 현재 상태 조회
    const parkingRef = db.collection('parkingLots').doc(parkingLotId.toString());
    const parkingDoc = await parkingRef.get();
    
    let previousStatus = null;
    let statusChanged = false;

    if (parkingDoc.exists) {
      const currentData = parkingDoc.data();
      previousStatus = currentData.currentStatus?.statusText;
      statusChanged = previousStatus !== statusText;
    }

    // 주차장 상태 업데이트
    const statusData = {
      parkingLotId,
      currentStatus: {
        imageUrl,
        totalSpaces,
        occupiedSpaces,
        emptySpaces,
        emptyRatio: parseFloat(emptyRatio),
        statusText,
        updatedAt: analysisTime,
        timestamp: new Date().toISOString()
      },
      lastUpdated: new Date().toISOString()
    };

    await parkingRef.set(statusData, { merge: true });

    // 히스토리에 저장
    await HistoryService.saveHistory(parkingLotId, {
      imageUrl,
      totalSpaces,
      occupiedSpaces,
      emptySpaces,
      emptyRatio: parseFloat(emptyRatio),
      statusText,
      analysisTime,
      timestamp: new Date().toISOString()
    });

    console.log(`✅ 주차장 ${parkingLotId} 상태 업데이트 완료`);

    return {
      success: true,
      parkingLotId,
      statusChanged,
      previousStatus,
      currentStatus: statusText
    };
  }

  /**
   * 전체 주차장 목록 조회
   */
  static async getAllParkingLots() {
    const db = getFirestore();
    const snapshot = await db.collection('parkingLots').get();
    
    const parkingLots = [];
    snapshot.forEach(doc => {
      parkingLots.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return parkingLots;
  }

  /**
   * 특정 주차장 조회
   */
  static async getParkingLotById(parkingLotId) {
    const db = getFirestore();
    const doc = await db.collection('parkingLots').doc(parkingLotId.toString()).get();
    
    if (!doc.exists) {
      return null;
    }

    return {
      id: doc.id,
      ...doc.data()
    };
  }

  /**
   * 주차장 현재 상태 조회
   */
  static async getCurrentStatus(parkingLotId) {
    const parkingLot = await this.getParkingLotById(parkingLotId);
    return parkingLot?.currentStatus || null;
  }

  /**
   * 즐겨찾기 추가
   */
  static async addFavorite(userId, parkingLotId) {
    const db = getFirestore();
    const favoriteRef = db.collection('users').doc(userId).collection('favorites').doc(parkingLotId.toString());
    
    await favoriteRef.set({
      parkingLotId,
      addedAt: new Date().toISOString()
    });
  }

  /**
   * 즐겨찾기 제거
   */
  static async removeFavorite(userId, parkingLotId) {
    const db = getFirestore();
    const favoriteRef = db.collection('users').doc(userId).collection('favorites').doc(parkingLotId.toString());
    
    await favoriteRef.delete();
  }

  /**
   * 주차장 검색
   */
  static async searchParkingLots(query) {
    const allLots = await this.getAllParkingLots();
    
    // 이름 또는 위치로 검색
    return allLots.filter(lot => 
      lot.name?.toLowerCase().includes(query.toLowerCase()) ||
      lot.location?.toLowerCase().includes(query.toLowerCase())
    );
  }

  /**
   * 주차장 초기 데이터 생성 (최초 1회 실행)
   */
  static async initializeParkingLots() {
    const db = getFirestore();
    
    const parkingLots = [
      {
        id: '1',
        name: '재능고 주차장',
        location: '경기도 인천시',
        latitude: 37.3947,
        longitude: 126.6339,
        totalSpaces: 30,
        address: '재능고등학교'
      },
      {
        id: '2',
        name: '다이소 주차장',
        location: '경기도 인천시',
        latitude: 37.3950,
        longitude: 126.6350,
        totalSpaces: 10,
        address: '다이소 인천점'
      },
      {
        id: '3',
        name: '휴먼시아 주차장',
        location: '경기도 인천시',
        latitude: 37.3940,
        longitude: 126.6330,
        totalSpaces: 50,
        address: '휴먼시아 아파트'
      },
      {
        id: '4',
        name: '동산고 주차장',
        location: '경기도 인천시',
        latitude: 37.3960,
        longitude: 126.6360,
        totalSpaces: 40,
        address: '동산고등학교'
      },
      {
        id: '5',
        name: '문화센터 주차장',
        location: '경기도 인천시',
        latitude: 37.3935,
        longitude: 126.6325,
        totalSpaces: 20,
        address: '인천 문화센터'
      }
    ];

    for (const lot of parkingLots) {
      await db.collection('parkingLots').doc(lot.id).set(lot, { merge: true });
    }

    console.log('✅ 주차장 초기 데이터 생성 완료');
  }
}

module.exports = ParkingService;
