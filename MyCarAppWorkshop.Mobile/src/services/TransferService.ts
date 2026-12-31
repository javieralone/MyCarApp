import { createApiService } from '../config/api';

const api = createApiService();

class TransferService {
  async requestTransfer(vehicleId: string, targetUserId: string, licensePlate: string): Promise<void> {
    await api.post<void>(`/vehicles/${vehicleId}/transfer`, {
      targetUserId,
      licensePlate,
    });
  }

  async acceptTransfer(transferId: string): Promise<void> {
    await api.post<void>(`/transfers/${transferId}/accept`);
  }

  async rejectTransfer(transferId: string): Promise<void> {
    await api.post<void>(`/transfers/${transferId}/reject`);
  }

  async cancelTransfer(transferId: string): Promise<void> {
    await api.delete<void>(`/transfers/${transferId}`);
  }
}

export default new TransferService();
