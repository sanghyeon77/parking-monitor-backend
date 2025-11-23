/**
 * 주차장 정보 라우트
 * Android 앱에서 주차장 정보 조회
 */

const express = require('express');
const router = express.Router();
const ParkingService = require('../services/parkingService');
const { authenticateUser } = require('../middleware/auth');

/**
 * GET /api/parking/list
 * 전체 주차장 목록 조회
 */
router.get('/list', async (req, res) => {
  try {
    const parkingLots = await ParkingService.getAllParkingLots();
    
    res.json({
      success: true,
      data: parkingLots
    });
  } catch (error) {
    console.error('❌ 주차장 목록 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '주차장 목록 조회 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/parking/:id
 * 특정 주차장 상세 정보 조회
 */
router.get('/:id', async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.id);
    const parkingLot = await ParkingService.getParkingLotById(parkingLotId);
    
    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        message: '주차장을 찾을 수 없습니다'
      });
    }

    res.json({
      success: true,
      data: parkingLot
    });
  } catch (error) {
    console.error('❌ 주차장 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '주차장 조회 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/parking/:id/status
 * 주차장 실시간 상태 조회
 */
router.get('/:id/status', async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.id);
    const status = await ParkingService.getCurrentStatus(parkingLotId);
    
    if (!status) {
      return res.status(404).json({
        success: false,
        message: '주차장 상태를 찾을 수 없습니다'
      });
    }

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('❌ 주차장 상태 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '주차장 상태 조회 실패',
      error: error.message
    });
  }
});

/**
 * POST /api/parking/:id/favorite
 * 주차장 즐겨찾기 추가 (로그인 필요)
 */
router.post('/:id/favorite', authenticateUser, async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.id);
    const userId = req.user.uid;

    await ParkingService.addFavorite(userId, parkingLotId);

    res.json({
      success: true,
      message: '즐겨찾기에 추가되었습니다'
    });
  } catch (error) {
    console.error('❌ 즐겨찾기 추가 오류:', error);
    res.status(500).json({
      success: false,
      message: '즐겨찾기 추가 실패',
      error: error.message
    });
  }
});

/**
 * DELETE /api/parking/:id/favorite
 * 주차장 즐겨찾기 제거 (로그인 필요)
 */
router.delete('/:id/favorite', authenticateUser, async (req, res) => {
  try {
    const parkingLotId = parseInt(req.params.id);
    const userId = req.user.uid;

    await ParkingService.removeFavorite(userId, parkingLotId);

    res.json({
      success: true,
      message: '즐겨찾기에서 제거되었습니다'
    });
  } catch (error) {
    console.error('❌ 즐겨찾기 제거 오류:', error);
    res.status(500).json({
      success: false,
      message: '즐겨찾기 제거 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/parking/search
 * 주차장 검색 (이름, 키워드)
 */
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: '검색어가 필요합니다'
      });
    }

    const results = await ParkingService.searchParkingLots(query);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('❌ 주차장 검색 오류:', error);
    res.status(500).json({
      success: false,
      message: '주차장 검색 실패',
      error: error.message
    });
  }
});

module.exports = router;
