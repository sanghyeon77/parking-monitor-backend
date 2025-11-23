/**
 * 히스토리 및 통계 관련 비즈니스 로직
 */

const { getFirestore } = require('../config/firebase');

class HistoryService {
  /**
   * 히스토리 저장
   */
  static async saveHistory(parkingLotId, data) {
    const db = getFirestore();
    const historyRef = db
      .collection('parkingLots')
      .doc(parkingLotId.toString())
      .collection('history');

    await historyRef.add({
      ...data,
      savedAt: new Date().toISOString()
    });

    console.log(`✅ 히스토리 저장: Parking ${parkingLotId}`);
  }

  /**
   * 히스토리 조회
   */
  static async getHistory(parkingLotId, filters = {}) {
    const db = getFirestore();
    let query = db
      .collection('parkingLots')
      .doc(parkingLotId.toString())
      .collection('history')
      .orderBy('timestamp', 'desc');

    // 날짜 필터링
    if (filters.startDate) {
      query = query.where('analysisTime', '>=', filters.startDate);
    }
    if (filters.endDate) {
      query = query.where('analysisTime', '<=', filters.endDate);
    }

    const snapshot = await query.limit(100).get();
    
    const history = [];
    snapshot.forEach(doc => {
      history.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // 시간 필터링 (로컬에서 처리)
    if (filters.startTime || filters.endTime) {
      return history.filter(item => {
        const time = item.analysisTime?.split(' ')[1]; // "HH:MM:SS"
        if (!time) return false;

        if (filters.startTime && time < filters.startTime) return false;
        if (filters.endTime && time > filters.endTime) return false;
        
        return true;
      });
    }

    return history;
  }

  /**
   * 통계 데이터 조회 (시간대별 평균)
   */
  static async getStatistics(parkingLotId, period = 'week') {
    const db = getFirestore();
    
    // 기간 설정
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'day':
        startDate.setDate(now.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    const startDateStr = startDate.toISOString().split('T')[0];

    // 히스토리 데이터 조회
    const history = await this.getHistory(parkingLotId, {
      startDate: startDateStr
    });

    // 시간대별로 그룹화 (0~23시)
    const hourlyData = {};
    for (let i = 0; i < 24; i++) {
      hourlyData[i] = {
        hour: i,
        totalOccupied: 0,
        count: 0,
        average: 0
      };
    }

    // 데이터 집계
    history.forEach(item => {
      if (!item.analysisTime) return;
      
      const time = item.analysisTime.split(' ')[1]; // "HH:MM:SS"
      if (!time) return;
      
      const hour = parseInt(time.split(':')[0]);
      
      if (hourlyData[hour]) {
        hourlyData[hour].totalOccupied += item.occupiedSpaces || 0;
        hourlyData[hour].count += 1;
      }
    });

    // 평균 계산
    const statistics = [];
    for (let i = 0; i < 24; i++) {
      const data = hourlyData[i];
      if (data.count > 0) {
        data.average = Math.round(data.totalOccupied / data.count);
      }
      statistics.push({
        hour: i,
        averageOccupied: data.average,
        dataCount: data.count
      });
    }

    return {
      period,
      startDate: startDateStr,
      endDate: now.toISOString().split('T')[0],
      statistics
    };
  }

  /**
   * 특정 시점의 스냅샷 조회
   */
  static async getSnapshot(parkingLotId, timestamp) {
    const db = getFirestore();
    
    // timestamp 주변의 데이터 조회
    const snapshot = await db
      .collection('parkingLots')
      .doc(parkingLotId.toString())
      .collection('history')
      .where('timestamp', '>=', timestamp)
      .orderBy('timestamp', 'asc')
      .limit(1)
      .get();

    if (snapshot.empty) {
      // 이전 데이터 조회
      const prevSnapshot = await db
        .collection('parkingLots')
        .doc(parkingLotId.toString())
        .collection('history')
        .where('timestamp', '<=', timestamp)
        .orderBy('timestamp', 'desc')
        .limit(1)
        .get();

      if (prevSnapshot.empty) return null;

      return {
        id: prevSnapshot.docs[0].id,
        ...prevSnapshot.docs[0].data()
      };
    }

    return {
      id: snapshot.docs[0].id,
      ...snapshot.docs[0].data()
    };
  }
}

module.exports = HistoryService;
