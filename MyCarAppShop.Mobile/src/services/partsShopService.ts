import { api } from '../config/api';
import {
  PartOfferInput,
  PartRequestDetails,
  PartRequestSummary,
  ShopOffer,
  ShopProfile,
} from '../types';

export interface ShopProfileInput {
  name: string;
  address: string;
  phoneNumber: string;
  supportedBrands: string[];
  supportedCategories: ShopProfile['supportedCategories'];
}

class PartsShopService {
  async getProfile(): Promise<ShopProfile | null> {
    try {
      const { data } = await api.get<ShopProfile>('/parts-shops/me/profile');
      return data;
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'response' in error) {
        const response = error.response as { status?: number } | undefined;
        if (response?.status === 404) return null;
      }
      throw error;
    }
  }

  async saveProfile(profile: ShopProfileInput): Promise<ShopProfile> {
    const { data } = await api.put<ShopProfile>('/parts-shops/me/profile', profile);
    return data;
  }

  async getPublications(): Promise<PartRequestSummary[]> {
    const { data } = await api.get<PartRequestSummary[]>('/parts-shops/me/part-requests');
    return data;
  }

  async getPublication(requestId: string): Promise<PartRequestDetails> {
    const { data } = await api.get<PartRequestDetails>(`/parts-shops/me/part-requests/${requestId}`);
    return data;
  }

  async dismissPublication(requestId: string): Promise<void> {
    await api.delete(`/parts-shops/me/part-requests/${requestId}`);
  }

  async createOffers(requestId: string, offers: PartOfferInput[]): Promise<void> {
    await api.post(`/parts-shops/me/part-requests/${requestId}/offers`, { offers });
  }

  async getOffers(): Promise<ShopOffer[]> {
    const { data } = await api.get<ShopOffer[]>('/parts-shops/me/offers');
    return data;
  }

  async updateOffer(offerId: string, price: number, brand: string | null): Promise<void> {
    await api.put(`/parts-shops/me/offers/${offerId}`, { price, brand });
  }

  async deleteOffer(offerId: string): Promise<void> {
    await api.delete(`/parts-shops/me/offers/${offerId}`);
  }
}

export default new PartsShopService();
