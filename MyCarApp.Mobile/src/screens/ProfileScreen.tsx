import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { AppLanguage } from '../types';
import { MainStackNavigationProp } from '../types/navigation';
import HeaderBar from '../components/HeaderBar';
import ActionButton from '../components/ActionButton';
import UserProfileService from '../services/UserProfileService';
import i18n from '../localization/i18n';

interface ProfileScreenProps {
  navigation: MainStackNavigationProp;
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return fallback;
};

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, updateUser } = useAuth();
  const { t } = useTranslation();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [userId, setUserId] = useState(user?.id ?? '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState<AppLanguage>(user?.preferredLanguage ?? 'en');
  const [darkMode, setDarkMode] = useState(user?.darkMode ?? false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isActive = true;

    const loadProfile = async (): Promise<void> => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const profile = await UserProfileService.getMyProfile();
        if (!isActive) return;
        setName(profile.name);
        setEmail(profile.email);
        setUserId(profile.id);
        setPhoneNumber(profile.phoneNumber ?? '');
        setPreferredLanguage(profile.preferredLanguage);
        setDarkMode(profile.darkMode);
      } catch (error) {
        if (isActive) {
          setLoadError(getErrorMessage(error, i18n.t('profile.loadError')));
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      isActive = false;
    };
  }, [reloadKey]);

  const handleSave = async (): Promise<void> => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert(t('profile.nameRequired'), t('profile.enterName'));
      return;
    }

    setIsSaving(true);
    try {
      const profile = await UserProfileService.updateMyProfile(
        trimmedName,
        phoneNumber,
        preferredLanguage,
        darkMode,
      );
      setName(profile.name);
      setEmail(profile.email);
      setUserId(profile.id);
      setPhoneNumber(profile.phoneNumber ?? '');
      setPreferredLanguage(profile.preferredLanguage);
      setDarkMode(profile.darkMode);
      await updateUser({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        userType: profile.userType,
        phoneNumber: profile.phoneNumber,
        preferredLanguage: profile.preferredLanguage,
        darkMode: profile.darkMode,
      });
      Alert.alert(
        i18n.t('profile.saved', { lng: profile.preferredLanguage }),
        i18n.t('profile.updated', { lng: profile.preferredLanguage }),
      );
    } catch (error) {
      Alert.alert(t('profile.unableToSave'), getErrorMessage(error, t('profile.retry')));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyUserId = async (): Promise<void> => {
    if (!userId) return;
    try {
      await Clipboard.setStringAsync(userId);
      Alert.alert(t('profile.copied'), t('profile.userIdCopied'));
    } catch (error) {
      Alert.alert(t('profile.unableToCopy'), getErrorMessage(error, t('profile.retry')));
    }
  };

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <HeaderBar
        title={t('profile.title')}
        backLabel={t('common.back')}
        onBackPress={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={darkMode ? '#73b7ff' : '#007AFF'} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.avatarContainer}>
              <Text style={styles.avatar}>
                {name.trim().charAt(0).toUpperCase() || '?'}
              </Text>
            </View>

            {loadError ? (
              <View style={styles.errorContainer}>
                <Text style={[styles.errorText, darkMode && styles.darkText]}>{loadError}</Text>
                <TouchableOpacity onPress={() => setReloadKey(value => value + 1)}>
                  <Text style={styles.retryText}>{t('profile.tryAgain')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <View style={styles.field}>
                  <Text style={[styles.label, darkMode && styles.darkText]}>{t('profile.userName')}</Text>
                  <TextInput
                    style={[styles.input, darkMode && styles.darkInput]}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    maxLength={200}
                    accessibilityLabel={t('profile.userName')}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, darkMode && styles.darkText]}>{t('profile.registrationEmail')}</Text>
                  <TextInput
                    style={[styles.input, styles.readOnlyInput, darkMode && styles.darkInput, darkMode && styles.darkReadOnlyInput]}
                    value={email}
                    editable={false}
                    selectTextOnFocus
                    keyboardType="email-address"
                    autoCapitalize="none"
                    accessibilityLabel={t('profile.registrationEmail')}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, darkMode && styles.darkText]}>{t('profile.userId')}</Text>
                  <View style={styles.userIdRow}>
                    <TextInput
                      style={[styles.input, styles.userIdInput, styles.readOnlyInput, darkMode && styles.darkInput, darkMode && styles.darkReadOnlyInput]}
                      value={userId}
                      editable={false}
                      selectTextOnFocus
                      accessibilityLabel={t('profile.userId')}
                    />
                    <TouchableOpacity
                      style={[styles.copyButton, darkMode && styles.darkCopyButton]}
                      onPress={handleCopyUserId}
                      disabled={!userId}
                      accessibilityRole="button"
                      accessibilityLabel={t('profile.copyUserId')}
                    >
                      <Text style={[styles.copyButtonText, darkMode && styles.darkCopyButtonText]}>
                        {t('profile.copy')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, darkMode && styles.darkText]}>{t('profile.phoneNumber')}</Text>
                  <TextInput
                    style={[styles.input, darkMode && styles.darkInput]}
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                    maxLength={30}
                    accessibilityLabel={t('profile.phoneNumber')}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, darkMode && styles.darkText]}>{t('profile.language')}</Text>
                  <View style={[styles.languageOptions, darkMode && styles.darkLanguageOptions]}>
                    <TouchableOpacity
                      style={[
                        styles.languageOption,
                        darkMode && styles.darkLanguageOption,
                        preferredLanguage === 'en' && styles.selectedLanguageOption,
                      ]}
                      onPress={() => setPreferredLanguage('en')}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: preferredLanguage === 'en' }}
                    >
                      <Text style={[
                        styles.languageOptionText,
                        darkMode && styles.darkText,
                        preferredLanguage === 'en' && styles.selectedLanguageText,
                      ]}>
                        {t('profile.english')}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.languageOption,
                        darkMode && styles.darkLanguageOption,
                        preferredLanguage === 'es' && styles.selectedLanguageOption,
                      ]}
                      onPress={() => setPreferredLanguage('es')}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: preferredLanguage === 'es' }}
                    >
                      <Text style={[
                        styles.languageOptionText,
                        darkMode && styles.darkText,
                        preferredLanguage === 'es' && styles.selectedLanguageText,
                      ]}>
                        {t('profile.spanish')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={[styles.switchRow, darkMode && styles.darkSwitchRow]}>
                  <Text style={[styles.label, styles.switchLabel, darkMode && styles.darkText]}>
                    {t('profile.darkMode')}
                  </Text>
                  <Switch
                    value={darkMode}
                    onValueChange={setDarkMode}
                    trackColor={{ false: '#cbd2d9', true: '#007AFF' }}
                    thumbColor={darkMode ? '#fff' : '#f4f3f4'}
                    accessibilityLabel={t('profile.darkMode')}
                  />
                </View>

                <View style={styles.saveButton}>
                  <ActionButton
                    title={t('profile.saveChanges')}
                    onPress={() => void handleSave()}
                    isLoading={isSaving}
                    disabled={!name.trim()}
                  />
                </View>
              </>
            )}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  darkContainer: {
    backgroundColor: '#111827',
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 28,
  },
  avatar: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  field: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  darkText: {
    color: '#f3f4f6',
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#cbd2d9',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#222',
    backgroundColor: '#fff',
  },
  readOnlyInput: {
    color: '#66717a',
    backgroundColor: '#f3f5f7',
  },
  darkInput: {
    color: '#f3f4f6',
    borderColor: '#4b5563',
    backgroundColor: '#1f2937',
  },
  darkReadOnlyInput: {
    color: '#bdc5cf',
    backgroundColor: '#273244',
  },
  userIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userIdInput: {
    flex: 1,
    minWidth: 0,
  },
  copyButton: {
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f2ff',
  },
  copyButtonText: {
    color: '#0066cc',
    fontSize: 15,
    fontWeight: '600',
  },
  darkCopyButton: {
    backgroundColor: '#1d3b60',
  },
  darkCopyButtonText: {
    color: '#9dccff',
  },
  languageOptions: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#cbd2d9',
    borderRadius: 10,
    overflow: 'hidden',
  },
  darkLanguageOptions: {
    borderColor: '#4b5563',
  },
  languageOption: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  darkLanguageOption: {
    backgroundColor: '#1f2937',
  },
  selectedLanguageOption: {
    backgroundColor: '#007AFF',
  },
  languageOptionText: {
    color: '#333',
    fontSize: 15,
    fontWeight: '600',
  },
  selectedLanguageText: {
    color: '#fff',
  },
  switchRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#cbd2d9',
    borderRadius: 10,
    marginBottom: 8,
  },
  darkSwitchRow: {
    borderColor: '#4b5563',
    backgroundColor: '#1f2937',
  },
  switchLabel: {
    marginBottom: 0,
  },
  saveButton: {
    marginTop: 14,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  errorText: {
    color: '#b42318',
    textAlign: 'center',
    fontSize: 15,
    marginBottom: 14,
  },
  retryText: {
    color: '#0066cc',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;
