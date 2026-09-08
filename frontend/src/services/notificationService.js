/**
 * Notification Service - Quản lý toast notifications
 * Để tương thích, tôi tạo một dạng in-memory subscribers
 * Có thể thay thế bằng react-toastify hoặc sonner
 */

class NotificationService {
  constructor() {
    this.subscribers = [];
  }

  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  notify(type, message) {
    this.subscribers.forEach(callback => {
      callback({ type, message });
    });
  }

  success(message) {
    this.notify('success', message);
    console.log('✅', message);
  }

  error(message) {
    this.notify('error', message);
    console.error('❌', message);
  }

  warning(message) {
    this.notify('warning', message);
    console.warn('⚠️', message);
  }

  info(message) {
    this.notify('info', message);
    console.info('ℹ️', message);
  }
}

export const notificationService = new NotificationService();
