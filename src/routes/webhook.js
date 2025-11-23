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
  async (req, res) => {
    try {
      console.log('\n🌐 ============ Webhook 요청 수신 ============');
      console.log('📥 요청 본문:', JSON.stringify(req.body, null, 2));
      console.log('🔑 요청 헤더:', req.headers);
      
      const updateData = req.body;
      
      // 필수 필드 확인 (유연한 검증)
      if (!updateData.parkingLotId) {
        console.error('❌ parkingLotId 없음');
        return res.status(400).json({ 
          success: false, 
          message: 'parkingLotId가 필요합니다'
        });
      }

      // 데이터 정규화
      const normalizedData = {
        parkingLotId: parseInt(updateData.parkingLotId),
        imageUrl: updateData.imageUrl || '',
        totalSpaces: parseInt(updateData.totalSpaces) || 0,
        occupiedSpaces: parseInt(updateData.occupiedSpaces) || 0,
        emptySpaces: parseInt(updateData.emptySpaces) || 0,
        emptyRatio: updateData.emptyRatio || '0',
        analysisTime: updateData.analysisTime || new Date().toISOString(),
        statusText: updateData.statusText || '정보 없음'
      };

      console.log('✅ 정규화된 데이터:', normalizedData);

      // 주차장 상태 업데이트
      const result = await ParkingService.updateParkingStatus(normalizedData);
      console.log('✅ 업데이트 결과:', result);

      // 상태 변경 시 알림 전송 (에러 무시)
      if (result.statusChanged) {
        try {
          await NotificationService.sendStatusChangeNotification(
            normalizedData.parkingLotId,
            result.previousStatus,
            normalizedData.statusText
          );
        } catch (notifError) {
          console.warn('⚠️ 알림 전송 실패 (무시):', notifError.message);
        }
      }

      console.log('🎉 Webhook 처리 완료');
      console.log('============================================\n');

      res.json({
        success: true,
        message: '주차장 상태가 업데이트되었습니다',
        data: result
      });

    } catch (error) {
      console.error('\n❌ ============ Webhook 처리 오류 ============');
      console.error('오류 메시지:', error.message);
      console.error('오류 스택:', error.stack);
      console.error('============================================\n');
      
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
