/**
 * Webhook 라우트
 * Discord 봇으로부터 주차장 업데이트를 수신
 */

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const ParkingService = require('../services/parkingService');
const NotificationService = require('../services/notificationService');

/**
 * POST /api/webhook/parking/update
 * Discord 봇에서 주차장 상태 업데이트
 */
router.post('/parking/update',
  [
    body('parkingLotId').isInt().withMessage('주차장 ID는 정수여야 합니다'),
    body('imageUrl').isURL().withMessage('올바른 이미지 URL이 필요합니다'),
    body('totalSpaces').isInt({ min: 0 }).withMessage('전체 주차 공간은 0 이상이어야 합니다'),
    body('occupiedSpaces').isInt({ min: 0 }).withMessage('주차중 차량은 0 이상이어야 합니다'),
    body('emptySpaces').isInt({ min: 0 }).withMessage('빈 공간은 0 이상이어야 합니다'),
    body('emptyRatio').notEmpty().withMessage('빈 공간 비율이 필요합니다'),
    body('analysisTime').notEmpty().withMessage('분석 시간이 필요합니다'),
    body('statusText').isIn(['여유', '보통', '만차']).withMessage('상태는 여유/보통/만차 중 하나여야 합니다')
  ],
  async (req, res) => {
    try {
      // 유효성 검사
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const updateData = req.body;
      console.log('📥 Webhook 수신:', updateData);

      // 주차장 상태 업데이트
      const result = await ParkingService.updateParkingStatus(updateData);

      // 상태 변경 시 알림 전송
      if (result.statusChanged) {
        await NotificationService.sendStatusChangeNotification(
          updateData.parkingLotId,
          result.previousStatus,
          updateData.statusText
        );
      }

      res.json({
        success: true,
        message: '주차장 상태가 업데이트되었습니다',
        data: result
      });

    } catch (error) {
      console.error('❌ Webhook 처리 오류:', error);
      res.status(500).json({
        success: false,
        message: '주차장 상태 업데이트 실패',
        error: error.message
      });
    }
  }
);

/**
 * GET /api/webhook/test
 * Webhook 테스트 엔드포인트
 */
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Webhook endpoint is working',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
