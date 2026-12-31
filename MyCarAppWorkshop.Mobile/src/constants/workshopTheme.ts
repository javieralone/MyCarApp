import { StyleSheet } from 'react-native';

export const workshopColors = {
  ink: '#172B3A',
  muted: '#748391',
  canvas: '#F3F6F5',
  surface: '#FFFFFF',
  border: '#E5ECE9',
  teal: '#176B67',
  tealDark: '#105652',
  lime: '#CBE96A',
  green: '#247A53',
  greenSoft: '#E7F4EC',
  red: '#B94343',
  redSoft: '#FBECEC',
};

export const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: workshopColors.canvas,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingBottom: 36,
  },
  pageTitle: {
    color: workshopColors.ink,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    color: workshopColors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  card: {
    backgroundColor: workshopColors.surface,
    borderColor: workshopColors.border,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  input: {
    backgroundColor: workshopColors.surface,
    borderColor: workshopColors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: workshopColors.ink,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 15,
  },
  label: {
    color: workshopColors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
});

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
