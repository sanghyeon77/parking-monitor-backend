/**
 * 사용자 관련 라우트
 */

const express = require('express');
const router = express.Router();
const UserService = require('../services/userService');
const { authenticateUser } = require('../middleware/auth');

/**
 * GET /api/users/me
 * 현재 로그인한 사용자 정보 조회
 */
router.get('/me', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const userInfo = await UserService.getUserInfo(userId);

    res.json({
      success: true,
      data: userInfo
    });
  } catch (error) {
    console.error('❌ 사용자 정보 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '사용자 정보 조회 실패',
      error: error.message
    });
  }
});

/**
 * GET /api/users/me/favorites
 * 사용자의 즐겨찾기 목록 조회
 */
router.get('/me/favorites', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const favorites = await UserService.getUserFavorites(userId);

    res.json({
      success: true,
      data: favorites
    });
  } catch (error) {
    console.error('❌ 즐겨찾기 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '즐겨찾기 조회 실패',
      error: error.message
    });
  }
});

/**
 * POST /api/users/me/fcm-token
 * FCM 토큰 등록/업데이트
 */
router.post('/me/fcm-token', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const { fcmToken } = req.body;

    if (!fcmToken) {
      return res.status(400).json({
        success: false,
        message: 'FCM 토큰이 필요합니다'
      });
    }

    await UserService.updateFcmToken(userId, fcmToken);

    res.json({
      success: true,
      message: 'FCM 토큰이 등록되었습니다'
    });
  } catch (error) {
    console.error('❌ FCM 토큰 등록 오류:', error);
    res.status(500).json({
      success: false,
      message: 'FCM 토큰 등록 실패',
      error: error.message
    });
  }
});

module.exports = router;
