import api from './api';
import { ApiResponse, Ward, RoomInfo, BedInfo, BedStatus } from '../types';

export const wardService = {
  async getAllWards(): Promise<Ward[]> {
    const res = await api.get<ApiResponse<Ward[]>>('/wards');
    return res.data.data;
  },

  async getWardById(id: string): Promise<Ward> {
    const res = await api.get<ApiResponse<Ward>>(`/wards/${id}`);
    return res.data.data;
  },

  async createWard(data: { name: string; wardType: string; floorNumber: number; dailyRate: number; departmentId?: string; description?: string }): Promise<Ward> {
    const res = await api.post<ApiResponse<Ward>>('/wards', data);
    return res.data.data;
  },

  async updateWard(id: string, data: { name: string; wardType: string; floorNumber: number; dailyRate: number; departmentId?: string; description?: string }): Promise<Ward> {
    const res = await api.put<ApiResponse<Ward>>(`/wards/${id}`, data);
    return res.data.data;
  },

  async deactivateWard(id: string): Promise<void> {
    await api.delete(`/wards/${id}`);
  },

  async getRoomsByWard(wardId: string): Promise<RoomInfo[]> {
    const res = await api.get<ApiResponse<RoomInfo[]>>(`/wards/${wardId}/rooms`);
    return res.data.data;
  },

  async createRoom(data: { wardId: string; roomNumber: string; floorNumber: number; dailyRate: number; roomType?: string; totalBeds?: number; hasAc?: boolean; hasOxygen?: boolean; hasAttachedBathroom?: boolean }): Promise<RoomInfo> {
    const res = await api.post<ApiResponse<RoomInfo>>('/wards/rooms', data);
    return res.data.data;
  },

  async getAvailableBeds(): Promise<BedInfo[]> {
    const res = await api.get<ApiResponse<BedInfo[]>>('/wards/beds/available');
    return res.data.data;
  },

  async getBedsByRoom(roomId: string): Promise<BedInfo[]> {
    const res = await api.get<ApiResponse<BedInfo[]>>(`/wards/rooms/${roomId}/beds`);
    return res.data.data;
  },

  async createBed(data: { roomId: string; bedNumber: string; bedType?: string }): Promise<BedInfo> {
    const res = await api.post<ApiResponse<BedInfo>>('/wards/beds', data);
    return res.data.data;
  },

  async updateBedStatus(bedId: string, status: BedStatus): Promise<void> {
    await api.patch(`/wards/beds/${bedId}/status`, null, { params: { status } });
  },
};
