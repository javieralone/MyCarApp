import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../config/api';
import { User } from '../types';

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  name: string;
  email: string;
  userType: string;
}

const saveAuth = async (response: AuthResponse): Promise<User> => {
  if (response.userType !== 'Shop') {
    throw new Error('This account is not registered as a parts shop.');
  }
  await Promise.all([
    AsyncStorage.setItem('shop_access_token', response.accessToken),
    AsyncStorage.setItem('shop_refresh_token', response.refreshToken),
  ]);
  const user: User = {
    id: response.userId,
    name: response.name,
    email: response.email,
    userType: 'Shop',
  };
  await AsyncStorage.setItem('shop_user', JSON.stringify(user));
  return user;
};

export const login = async (email: string, password: string): Promise<User> => {
  const { data } = await api.post<AuthResponse>('/login', {
    user: email,
    password,
    userType: 'Shop',
  });
  return saveAuth(data);
};

export const register = async (name: string, email: string, password: string): Promise<User> => {
  const { data } = await api.post<AuthResponse>('/register', {
    name,
    email,
    password,
    userType: 'Shop',
  });
  return saveAuth(data);
};

export const restoreUser = async (): Promise<User | null> => {
  const [token, serializedUser] = await Promise.all([
    AsyncStorage.getItem('shop_access_token'),
    AsyncStorage.getItem('shop_user'),
  ]);
  if (!token || !serializedUser) return null;

  try {
    const user: unknown = JSON.parse(serializedUser);
    if (
      user !== null &&
      typeof user === 'object' &&
      'id' in user &&
      typeof user.id === 'string' &&
      'name' in user &&
      typeof user.name === 'string' &&
      'email' in user &&
      typeof user.email === 'string' &&
      'userType' in user &&
      user.userType === 'Shop'
    ) {
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        userType: 'Shop',
      };
    }
    await logout();
    return null;
  } catch {
    await logout();
    return null;
  }
};

export const logout = async (): Promise<void> => {
  const refreshToken = await AsyncStorage.getItem('shop_refresh_token');
  try {
    if (refreshToken) await api.post('/login/revoke', { token: refreshToken });
  } catch (error) {
    console.error('Could not revoke shop refresh token:', error);
  } finally {
    await Promise.all([
      AsyncStorage.removeItem('shop_access_token'),
      AsyncStorage.removeItem('shop_refresh_token'),
      AsyncStorage.removeItem('shop_user'),
    ]);
  }
};
