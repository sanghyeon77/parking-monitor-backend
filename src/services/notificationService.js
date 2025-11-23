/**
 * 푸시 알림 관련 비즈니스 로직
 */

const { getFirestore, getMessaging } = require('../config/firebase');

class NotificationService {
  /**
   * 상태 변경 알림 전송
   */
  static async sendStatusChangeNotification(parkingLotId, previousStatus, newStatus) {
    try {
      const db = getFirestore();
      const messaging = getMessaging();

      // 해당 주차장을 즐겨찾기한 사용자 조회
      const usersSnapshot = await db.collection('users').get();
      
      for (const userDoc of usersSnapshot.docs) {
        const userId = userDoc.id;
        
        // 즐겨찾기 확인
        const favoriteDoc = await db
          .collection('users')
          .doc(userId)
          .collection('favorites')
          .doc(parkingLotId.toString())
          .get();

        if (!favoriteDoc.exists) continue;

        // 알림 설정 확인
        const settingsDoc = await db
          .collection('users')
          .doc(userId)
          .collection('notificationSettings')
          .doc(parkingLotId.toString())
          .get();

        const settings = settingsDoc.data();
        
        // 알림이 비활성화되어 있으면 스킵
        if (settings && settings.enabled === false) continue;

        // 상태 조건 확인
        if (settings?.statusConditions && !settings.statusConditions.includes(newStatus)) {
          continue;
        }

        // 시간대 확인
        if (settings?.timeRanges && !this.isWithinTimeRange(settings.timeRanges)) {
          continue;
        }

        // FCM 토큰 조회
        const userDoc = await db.collection('users').doc(userId).get();
        const fcmToken = userDoc.data()?.fcmToken;

        if (!fcmToken) continue;

        // 주차장 정보 조회
        const parkingDoc = await db.collection('parkingLots').doc(parkingLotId.toString()).get();
        const parkingName = parkingDoc.data()?.name || '주차장';

        // 상태에 따른 이모지
        const emoji = this.getStatusEmoji(newStatus);

        // 알림 메시지 구성
        const message = {
          token: fcmToken,
          notification: {
            title: '주차장 상태 변경',
            body: `${parkingName} ${emoji} 상태가 ${newStatus}로 변경되었습니다.`
          },
          data: {
            parkingLotId: parkingLotId.toString(),
            previousStatus: previousStatus || '',
            newStatus,
            timestamp: new Date().toISOString()
          },
          android: {
            priority: 'high',
            notification: {
              channelId: 'parking_status',
              sound: 'default'
            }
          }
        };

        // FCM 전송
        await messaging.send(message);
        console.log(`✅ 알림 전송 완료: User ${userId}, Parking ${parkingLotId}`);
      }
    } catch (error) {
      console.error('❌ 알림 전송 오류:', error);
    }
  }

  /**
   * 상태에 따른 이모지 반환
   */
  static getStatusEmoji(status) {
    const emojiMap = {
      '여유': '🟢',
      '보통': '🟡',
      '만차': '🔴'
    };
    return emojiMap[status] || '⚪';
  }

  /**
   * 현재 시간이 알림 시간대에 포함되는지 확인
   */
  static isWithinTimeRange(timeRanges) {
    const now = new Date();
    const currentDay = now.getDay(); // 0(일) ~ 6(토)
    const currentTime = now.getHours() * 60 + now.getMinutes();

    for (const range of timeRanges) {
      // 요일 확인
      if (range.days && !range.days.includes(currentDay)) continue;

      // 시간 확인
      const [startHour, startMin] = range.start.split(':').map(Number);
      const [endHour, endMin] = range.end.split(':').map(Number);
      const startTime = startHour * 60 + startMin;
      const endTime = endHour * 60 + endMin;

      if (currentTime >= startTime && currentTime <= endTime) {
        return true;
      }
    }

    return false;
  }

  /**
   * 알림 설정 조회
   */
  static async getNotificationSettings(userId) {
    const db = getFirestore();
    const snapshot = await db
      .collection('users')
      .doc(userId)
      .collection('notificationSettings')
      .get();

    const settings = {};
    snapshot.forEach(doc => {
      settings[doc.id] = doc.data();
    });

    return settings;
  }

  /**
   * 알림 설정 업데이트
   */
  static async updateNotificationSettings(userId, parkingLotId, settings) {
    const db = getFirestore();
    const settingsRef = db
      .collection('users')
      .doc(userId)
      .collection('notificationSettings')
      .doc(parkingLotId.toString());

    await settingsRef.set({
      ...settings,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    console.log(`✅ 알림 설정 업데이트: User ${userId}, Parking ${parkingLotId}`);
  }

  /**
   * 테스트 알림 전송
   */
  static async sendTestNotification(userId) {
    const db = getFirestore();
    const messaging = getMessaging();

    const userDoc = await db.collection('users').doc(userId).get();
    const fcmToken = userDoc.data()?.fcmToken;

    if (!fcmToken) {
      throw new Error('FCM 토큰이 등록되지 않았습니다');
    }

    const message = {
      token: fcmToken,
      notification: {
        title: '테스트 알림',
        body: '주차장 모니터링 앱 알림이 정상적으로 작동합니다.'
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'parking_status',
          sound: 'default'
        }
      }
    };

    await messaging.send(message);
    console.log(`✅ 테스트 알림 전송 완료: User ${userId}`);
  }
}

module.exports = NotificationService;
