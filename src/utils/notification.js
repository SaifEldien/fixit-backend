const admin = require('firebase-admin');

const serviceAccount = require('../config/firebase-service-account.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const sendPushNotification = async (targetToken, title, body, data = {}) => {
  if (!targetToken) return;

  const message = {
    notification: { title, body },
    token: targetToken,
    data: data,
  };

  try {
    await admin.messaging().send(message);
    console.log("🔔 Notification sent successfully");
  } catch (error) {
    console.error("❌ Notification error:", error);
  }
};

module.exports = sendPushNotification;