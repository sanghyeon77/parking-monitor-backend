/**
 * 히스토리 및 통계 라우트
 */

const express = require('express');
const router = express.Router();
const HistoryService = require('../services/historyService');

/**
 * GET /api/history/:parkingLotId
 * 주차장 히스토리 조회 (날짜/시간 범위)
 */
router.get('/:parkingLotId', async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.parkingLotId);
    const { startDate, endDate, startTime, endTime } = req.query;

    const history = await HistoryService.getHistory(parkingLotId, {
      startDate,
      endDate,
      startTime,
      endTime
    });

    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('❌ 히스토리 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '히스토리 조회 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/history/:parkingLotId/statistics
 * 주차장 통계 데이터 조회 (시간대별 평균)
 */
router.get('/:parkingLotId/statistics', async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.parkingLotId);
    const { period } = req.query; // 'day', 'week', 'month'

    const statistics = await HistoryService.getStatistics(parkingLotId, period || 'week');

    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error('❌ 통계 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '통계 조회 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/history/:parkingLotId/snapshot/:timestamp
 * 특정 시점의 주차장 상태 조회
 */
router.get('/:parkingLotId/snapshot/:timestamp', async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.parkingLotId);
    const timestamp = req.params.timestamp;

    const snapshot = await HistoryService.getSnapshot(parkingLotId, timestamp);

    if (!snapshot) {
      return res.status(404).json({
        success: false,
        message: '해당 시점의 데이터를 찾을 수 없습니다'
      });
    }

    res.json({
      success: true,
      data: snapshot
    });
  } catch (error) {
    console.error('❌ 스냅샷 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '스냅샷 조회 실패',
      error: error.message
    });
  }
});

module.exports = router;
