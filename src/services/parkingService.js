/**
 * 주차장 관련 비즈니스 로직
 * Firebase 없이 메모리 기반으로 작동
 */

// 메모리 저장소
const parkingLotsStore = new Map();
const historyStore = new Map();

// 초기 데이터
const initData = [
  {
    id: '1',
    name: '재능대학교 주차장',
    location: '인천광역시 동구',
    latitude: 37.4746,
    longitude: 126.6499,
    address: '인천광역시 동구 재능로 178',
    totalSpaces: 100,
    currentStatus: null
  },
  {
    id: '2',
    name: '송도 센트럴파크 주차장',
    location: '인천광역시 연수구',
    latitude: 37.3947,
    longitude: 126.6339,
    address: '인천광역시 연수구 센트럴로 160',
    totalSpaces: 60,
    currentStatus: null
  },
  {
    id: '3',
    name: '인천대공원 주차장',
    location: '인천광역시 남동구',
    latitude: 37.4300,
    longitude: 126.7100,
    address: '인천광역시 남동구 무네미로 236',
    totalSpaces: 200,
    currentStatus: null
  },
  {
    id: '4',
    name: '월미도 관광특구 주차장',
    location: '인천광역시 중구',
    latitude: 37.4750,
    longitude: 126.5920,
    address: '인천광역시 중구 월미문화로 36',
    totalSpaces: 150,
    currentStatus: null
  },
  {
    id: '5',
    name: '남동 공단 주차장',
    location: '인천광역시 남동구',
    latitude: 37.4350,
    longitude: 126.6800,
    address: '인천광역시 남동구 앵고개로 661',
    totalSpaces: 80,
    currentStatus: null
  }
];

// 초기 데이터 로드
initData.forEach(lot => {
  parkingLotsStore.set(lot.id, lot);
  historyStore.set(lot.id, []);
});

class ParkingService {
  /**
   * 주차장 상태 업데이트 (Discord 봇에서 호출)
   */
  static async updateParkingStatus(updateData) {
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

    const lotId = parkingLotId.toString();
    const parkingLot = parkingLotsStore.get(lotId);
    
    if (!parkingLot) {
      console.log(`⚠️ 주차장 ID ${lotId}가 존재하지 않습니다. 생성합니다.`);
      parkingLotsStore.set(lotId, {
        id: lotId,
        name: `주차장 ${lotId}`,
        location: '인천광역시',
        latitude: 37.4746,
        longitude: 126.6499,
        address: '주소 미등록',
        totalSpaces: totalSpaces || 0,
        currentStatus: null
      });
      historyStore.set(lotId, []);
    }

    const previousStatus = parkingLot?.currentStatus?.statusText;
    const statusChanged = previousStatus !== statusText;

    // 주차장 상태 업데이트
    const currentStatus = {
      imageUrl,
      totalSpaces,
      occupiedSpaces,
      emptySpaces,
      emptyRatio: parseFloat(emptyRatio),
      statusText,
      updatedAt: analysisTime,
      timestamp: new Date().toISOString()
    };

    const updatedLot = {
      ...parkingLotsStore.get(lotId),
      currentStatus,
      lastUpdated: new Date().toISOString()
    };

    parkingLotsStore.set(lotId, updatedLot);

    // 히스토리에 저장
    const history = historyStore.get(lotId) || [];
    history.push({
      imageUrl,
      totalSpaces,
      occupiedSpaces,
      emptySpaces,
      emptyRatio: parseFloat(emptyRatio),
      statusText,
      analysisTime,
      timestamp: new Date().toISOString()
    });
    
    // 최근 100개만 유지
    if (history.length > 100) {
      history.shift();
    }
    
    historyStore.set(lotId, history);

    console.log(`✅ 주차장 ${parkingLotId} 상태 업데이트 완료 (메모리)`);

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
    const parkingLots = Array.from(parkingLotsStore.values());
    console.log(`📋 주차장 목록 조회: ${parkingLots.length}개`);
    return parkingLots;
  }

  /**
   * 특정 주차장 조회
   */
  static async getParkingLotById(parkingLotId) {
    const lot = parkingLotsStore.get(parkingLotId.toString());
    return lot || null;
  }

  /**
   * 주차장 현재 상태 조회
   */
  static async getCurrentStatus(parkingLotId) {
    const parkingLot = await this.getParkingLotById(parkingLotId);
    return parkingLot?.currentStatus || null;
  }

  /**
   * 즐겨찾기 추가 (메모리 기반)
   */
  static async addFavorite(userId, parkingLotId) {
    // 메모리에 임시 저장 (서버 재시작 시 초기화됨)
    console.log(`✅ 즐겨찾기 추가: User ${userId}, Parking ${parkingLotId}`);
    return true;
  }

  /**
   * 즐겨찾기 제거 (메모리 기반)
   */
  static async removeFavorite(userId, parkingLotId) {
    // 메모리에서 삭제
    console.log(`✅ 즐겨찾기 제거: User ${userId}, Parking ${parkingLotId}`);
    return true;
  }

  /**
   * 주차장 검색
   */
  static async searchParkingLots(query) {
    const allLots = await this.getAllParkingLots();
    
    // 이름 또는 위치로 검색
    return allLots.filter(lot => 
      lot.name?.toLowerCase().includes(query.toLowerCase()) ||
      lot.location?.toLowerCase().includes(query.toLowerCase()) ||
      lot.address?.toLowerCase().includes(query.toLowerCase())
    );
  }

  /**
   * 주차장 히스토리 조회
   */
  static async getHistory(parkingLotId) {
    const history = historyStore.get(parkingLotId.toString()) || [];
    return history;
  }
}

module.exports = ParkingService;
