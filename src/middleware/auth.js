/**
 * Firebase Authentication 미들웨어
 */

const { getAuth } = require('../config/firebase');

/**
 * Firebase ID 토큰 검증 미들웨어
 */
const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '인증 토큰이 필요합니다'
      });
    }

    const idToken = authHeader.split('Bearer ')[1];
    
    const auth = getAuth();
    const decodedToken = await auth.verifyIdToken(idToken);
    
    // 사용자 정보를 req.user에 저장
    req.user = decodedToken;
    
    next();
  } catch (error) {
    console.error('❌ 인증 오류:', error);
    return res.status(401).json({
      success: false,
      message: '유효하지 않은 인증 토큰입니다',
      error: error.message
    });
  }
};

module.exports = {
  authenticateUser
};
