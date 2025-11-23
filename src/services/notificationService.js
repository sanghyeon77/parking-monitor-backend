/**
 * 푸시 알림 관련 비즈니스 로직
 * Firebase 없이 메모리 기반으로 작동
 */

class NotificationService {
  /**
   * 상태 변경 알림 전송 (메모리 기반 - 로그만 출력)
   */
  static async sendStatusChangeNotification(parkingLotId, previousStatus, newStatus) {
    console.log(`📢 알림: 주차장 ${parkingLotId} 상태 변경`);
    console.log(`   이전: ${previousStatus} → 현재: ${newStatus}`);
    return { success: true, notified: 0 };
  }

  /**
   * 사용자별 알림 전송 (메모리 기반)
   */
  static async sendNotificationToUser(userId, title, body, data) {
    console.log(`📢 사용자 ${userId}에게 알림: ${title}`);
    return { success: true };
  }

  /**
   * 알림 설정 조회 (메모리 기반)
   */
  static async getNotificationSettings(userId) {
    console.log(`📋 알림 설정 조회: User ${userId}`);
    return {};
  }

  /**
   * 알림 설정 업데이트 (메모리 기반)
   */
  static async updateNotificationSettings(userId, parkingLotId, settings) {
    console.log(`✅ 알림 설정 업데이트: User ${userId}, Parking ${parkingLotId}`);
    return { success: true };
  }

  /**
   * 테스트 알림 전송 (메모리 기반)
   */
  static async sendTestNotification(userId) {
    console.log(`✅ 테스트 알림 전송: User ${userId}`);
    return { success: true };
  }
}

module.exports = NotificationService;
