import api from './api';
import { ApiResponse, Notification, PageResponse } from '../types';

export const notificationService = {
  async getNotifications(page = 0, size = 20): Promise<PageResponse<Notification>> {
    const response = await api.get<ApiResponse<PageResponse<Notification>>>('/notifications', {
      params: { page, size },
    });
    return response.data.data;
  },

  async getUnreadNotifications(): Promise<Notification[]> {
    const response = await api.get<ApiResponse<Notification[]>>('/notifications/unread');
    return response.data.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<ApiResponse<number>>('/notifications/unread/count');
    return response.data.data;
  },

  async markAsRead(notificationId: string): Promise<void> {
    await api.post(`/notifications/${notificationId}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.post('/notifications/read-all');
  },
};
