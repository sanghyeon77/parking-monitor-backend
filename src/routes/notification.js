/**
 * 알림 관련 라우트
 */

const express = require('express');
const router = express.Router();
const NotificationService = require('../services/notificationService');
const { authenticateUser } = require('../middleware/auth');

/**
 * GET /api/notifications/settings
 * 사용자의 알림 설정 조회
 */
router.get('/settings', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const settings = await NotificationService.getNotificationSettings(userId);

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('❌ 알림 설정 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '알림 설정 조회 실패',
      error: error.message
    });
  }
});

/**
 * PUT /api/notifications/settings/:parkingLotId
 * 특정 주차장에 대한 알림 설정 업데이트
 */
router.put('/settings/:parkingLotId', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const parkingLotId = parseInt(req.params.parkingLotId);
    const { statusConditions, timeRanges, enabled } = req.body;

    await NotificationService.updateNotificationSettings(userId, parkingLotId, {
      statusConditions,  // ['여유', '보통', '만차']
      timeRanges,        // [{ start: '09:00', end: '18:00', days: [1,2,3,4,5] }]
      enabled
    });

    res.json({
      success: true,
      message: '알림 설정이 업데이트되었습니다'
    });
  } catch (error) {
    console.error('❌ 알림 설정 업데이트 오류:', error);
    res.status(500).json({
      success: false,
      message: '알림 설정 업데이트 실패',
      error: error.message
    });
  }
});

/**
 * POST /api/notifications/test
 * 테스트 알림 전송
 */
router.post('/test', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;

    await NotificationService.sendTestNotification(userId);

    res.json({
      success: true,
      message: '테스트 알림이 전송되었습니다'
    });
  } catch (error) {
    console.error('❌ 테스트 알림 전송 오류:', error);
    res.status(500).json({
      success: false,
      message: '테스트 알림 전송 실패',
      error: error.message
    });
  }
});

module.exports = router;
