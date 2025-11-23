/**
 * 사용자 관련 비즈니스 로직
 */

const { getFirestore } = require('../config/firebase');
const ParkingService = require('./parkingService');

class UserService {
  /**
   * 사용자 정보 조회
   */
  static async getUserInfo(userId) {
    const db = getFirestore();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      // 사용자 정보가 없으면 생성
      await this.createUser(userId);
      return await this.getUserInfo(userId);
    }

    return {
      uid: userId,
      ...userDoc.data()
    };
  }

  /**
   * 사용자 생성
   */
  static async createUser(userId, userData = {}) {
    const db = getFirestore();
    const userRef = db.collection('users').doc(userId);

    const defaultData = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...userData
    };

    await userRef.set(defaultData, { merge: true });
    console.log(`✅ 사용자 생성: ${userId}`);
  }

  /**
   * FCM 토큰 업데이트
   */
  static async updateFcmToken(userId, fcmToken) {
    const db = getFirestore();
    const userRef = db.collection('users').doc(userId);

    await userRef.set({
      fcmToken,
      fcmTokenUpdatedAt: new Date().toISOString()
    }, { merge: true });

    console.log(`✅ FCM 토큰 업데이트: ${userId}`);
  }

  /**
   * 사용자의 즐겨찾기 목록 조회
   */
  static async getUserFavorites(userId) {
    const db = getFirestore();
    const favoritesSnapshot = await db
      .collection('users')
      .doc(userId)
      .collection('favorites')
      .get();

    const favorites = [];
    for (const doc of favoritesSnapshot.docs) {
      const parkingLotId = parseInt(doc.id);
      const parkingLot = await ParkingService.getParkingLotById(parkingLotId);
      
      if (parkingLot) {
        favorites.push({
          ...parkingLot,
          addedAt: doc.data().addedAt
        });
      }
    }

    return favorites;
  }
}

module.exports = UserService;
