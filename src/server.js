/**
 * 주차장 모니터링 시스템 백엔드 서버
 * Discord 봇과 Android 앱을 연결하는 중개 API 서버
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Firebase Admin 초기화 (메모리 기반으로 변경하여 비활성화)
// const { initializeFirebase } = require('./config/firebase');
// initializeFirebase();
console.log('🗄️ 메모리 기반 저장소 사용 (Firebase 비활성화)');

// Routes
const webhookRoutes = require('./routes/webhook');
const parkingRoutes = require('./routes/parking');
const userRoutes = require('./routes/user');
const notificationRoutes = require('./routes/notification');
const historyRoutes = require('./routes/history');

app.use('/api/webhook', webhookRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/history', historyRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'parking-monitor-backend'
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: 'Not Found',
      status: 404
    }
  });
});

// Server start
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔥 Firebase initialized`);
});

module.exports = app;
