import { AppLanguage, UserType } from '../types';
import { createApiService } from '../config/api';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  phoneNumber: string | null;
  preferredLanguage: AppLanguage;
  darkMode: boolean;
}

const api = createApiService();

class UserProfileService {
  getMyProfile(): Promise<UserProfile> {
    return api.get<UserProfile>('/users/me');
  }

  updateMyProfile(
    name: string,
    phoneNumber: string,
    preferredLanguage: AppLanguage,
    darkMode: boolean,
  ): Promise<UserProfile> {
    return api.put<UserProfile>('/users/me', {
      name,
      phoneNumber: phoneNumber.trim() || null,
      preferredLanguage,
      darkMode,
    });
  }
}

export default new UserProfileService();
