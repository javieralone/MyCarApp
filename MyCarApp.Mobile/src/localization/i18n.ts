import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

void i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          common: {
            back: 'Back',
          },
          profile: {
            title: 'Profile',
            userName: 'User name *',
            registrationEmail: 'Registration email',
            userId: 'User ID',
            copy: 'Copy',
            copyUserId: 'Copy user ID',
            copied: 'Copied',
            userIdCopied: 'Your user ID was copied to the clipboard.',
            unableToCopy: 'Unable to copy',
            phoneNumber: 'Phone number (optional)',
            language: 'Language',
            english: 'English',
            spanish: 'Español',
            darkMode: 'Dark mode',
            saveChanges: 'Save changes',
            nameRequired: 'Name required',
            enterName: 'Enter your name before saving.',
            saved: 'Profile saved',
            updated: 'Your profile has been updated.',
            unableToSave: 'Unable to save profile',
            loadError: 'Unable to load your profile.',
            tryAgain: 'Try again',
            retry: 'Please try again.',
          },
        },
      },
      es: {
        translation: {
          common: {
            back: 'Volver',
          },
          profile: {
            title: 'Perfil',
            userName: 'Nombre de usuario *',
            registrationEmail: 'Email de registro',
            userId: 'ID de usuario',
            copy: 'Copiar',
            copyUserId: 'Copiar ID de usuario',
            copied: 'Copiado',
            userIdCopied: 'El ID de usuario se copió al portapapeles.',
            unableToCopy: 'No se pudo copiar',
            phoneNumber: 'Teléfono (opcional)',
            language: 'Idioma',
            english: 'English',
            spanish: 'Español',
            darkMode: 'Modo oscuro',
            saveChanges: 'Guardar cambios',
            nameRequired: 'Falta el nombre',
            enterName: 'Ingresá tu nombre antes de guardar.',
            saved: 'Perfil guardado',
            updated: 'Se actualizaron los datos del perfil.',
            unableToSave: 'No se pudo guardar el perfil',
            loadError: 'No se pudo cargar el perfil.',
            tryAgain: 'Reintentar',
            retry: 'Intentá de nuevo.',
          },
        },
      },
    },
    lng: 'en',
    fallbackLng: 'en',
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
