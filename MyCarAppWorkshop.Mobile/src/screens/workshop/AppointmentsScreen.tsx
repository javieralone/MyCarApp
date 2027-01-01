import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  WorkshopAppointment,
  WorkshopScheduleDay,
  WorkshopScheduleInput,
  WorkshopWeekday,
} from '../../types/workshop';
import WorkshopIntakeService from '../../services/WorkshopIntakeService';
import { getErrorMessage } from '../../utils/errorMessage';
import { screenStyles, workshopColors } from '../../constants/workshopTheme';

const DAYS: { value: WorkshopWeekday; label: string }[] = [
  { value: 'Monday', label: 'Monday' },
  { value: 'Tuesday', label: 'Tuesday' },
  { value: 'Wednesday', label: 'Wednesday' },
  { value: 'Thursday', label: 'Thursday' },
  { value: 'Friday', label: 'Friday' },
  { value: 'Saturday', label: 'Saturday' },
  { value: 'Sunday', label: 'Sunday' },
];

const deviceTimeZone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

const createInitialDays = (): WorkshopScheduleDay[] =>
  DAYS.map(({ value }) => ({
    dayOfWeek: value,
    isOpen: false,
    openingTime: '09:00',
    closingTime: '18:00',
    appointmentSlots: [],
  }));

const AppointmentsScreen: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'reservations' | 'availability'>('reservations');
  const [appointments, setAppointments] = useState<WorkshopAppointment[]>([]);
  const [days, setDays] = useState<WorkshopScheduleDay[]>(createInitialDays);
  const [slotOptions, setSlotOptions] = useState<string[]>([]);
  const [timeZoneId, setTimeZoneId] = useState(deviceTimeZone);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [processingAppointmentId, setProcessingAppointmentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadAppointments = useCallback(async (refresh = false): Promise<void> => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const [savedSchedule, savedAppointments] = await Promise.all([
        WorkshopIntakeService.getSchedule(),
        WorkshopIntakeService.getAppointments(),
      ]);
      setAppointments(savedAppointments);
      if (savedSchedule) {
        setDays(savedSchedule.days);
        setSlotOptions(savedSchedule.appointmentSlotOptions);
        if (savedSchedule.timeZoneId) setTimeZoneId(savedSchedule.timeZoneId);
      } else {
        setDays(createInitialDays());
      }
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Could not load appointments. Check your connection and try again.'));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void loadAppointments();
  }, [loadAppointments]));

  const sortedAppointments = useMemo(
    () => [...appointments].sort((a, b) =>
      `${a.appointmentDate} ${a.timeSlot}`.localeCompare(`${b.appointmentDate} ${b.timeSlot}`)),
    [appointments],
  );

  const updateDay = (
    dayOfWeek: WorkshopWeekday,
    update: (current: WorkshopScheduleDay) => WorkshopScheduleDay,
  ): void => {
    setDays(current => current.map(day =>
      day.dayOfWeek === dayOfWeek ? update(day) : day,
    ));
    setSuccess(null);
    setError(null);
  };

  const saveSchedule = async (): Promise<void> => {
    const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    const toMinutes = (value: string): number => {
      const [hours, minutes] = value.split(':').map(Number);
      return hours * 60 + minutes;
    };
    const invalidDay = days.find(day =>
      !timePattern.test(day.openingTime)
      || !timePattern.test(day.closingTime)
      || toMinutes(day.closingTime) <= toMinutes(day.openingTime)
      || day.appointmentSlots.some(slot =>
        !isSlotWithinHours(slot, day.openingTime, day.closingTime)),
    );
    if (invalidDay) {
      const label = DAYS.find(day => day.value === invalidDay.dayOfWeek)?.label ?? 'A day';
      setError(`${label}: check opening hours and make sure each selected one-hour slot fits before closing.`);
      return;
    }
    if (!timeZoneId) {
      setError('The device time zone could not be detected.');
      return;
    }

    setError(null);
    setSuccess(null);
    setIsSaving(true);
    const input: WorkshopScheduleInput = { days, timeZoneId };
    try {
      const savedSchedule = await WorkshopIntakeService.saveSchedule(input);
      setDays(savedSchedule.days);
      setSlotOptions(savedSchedule.appointmentSlotOptions);
      setSuccess('Weekly schedule saved.');
      await loadAppointments(true);
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Could not save the schedule. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAppointmentAction = async (
    appointmentId: string,
    action: 'cancel' | 'checkIn',
  ): Promise<void> => {
    setProcessingAppointmentId(appointmentId);
    setError(null);
    try {
      if (action === 'cancel') {
        await WorkshopIntakeService.cancelAppointment(appointmentId);
      } else {
        await WorkshopIntakeService.checkInAppointment(appointmentId);
      }
      setAppointments(current => current.filter(appointment => appointment.id !== appointmentId));
    } catch (actionError) {
      setError(getErrorMessage(
        actionError,
        action === 'cancel' ? 'Could not cancel this appointment.' : 'Could not check in this vehicle.',
      ));
    } finally {
      setProcessingAppointmentId(null);
    }
  };

  const confirmCancelAppointment = (appointment: WorkshopAppointment): void => {
    Alert.alert(
      'Cancel appointment?',
      `Cancel the ${appointment.timeSlot} appointment for ${appointment.vehicleName}?`,
      [
        { text: 'Keep appointment', style: 'cancel' },
        {
          text: 'Cancel appointment',
          style: 'destructive',
          onPress: () => void handleAppointmentAction(appointment.id, 'cancel'),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={screenStyles.container}>
      <ScrollView
        contentContainerStyle={screenStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadAppointments(true)}
            tintColor={workshopColors.teal}
          />
        }
      >
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>WORKSHOP CALENDAR</Text>
          <Text style={screenStyles.pageTitle}>Appointments</Text>
          <Text style={screenStyles.pageSubtitle}>
            Review reservations or manage your weekly availability.
          </Text>
        </View>

        <View style={styles.sectionToggle}>
          <TouchableOpacity
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSection === 'reservations' }}
            style={[styles.sectionToggleButton, activeSection === 'reservations' && styles.sectionToggleButtonSelected]}
            onPress={() => setActiveSection('reservations')}
          >
            <Text style={[styles.sectionToggleText, activeSection === 'reservations' && styles.sectionToggleTextSelected]}>
              Reservations
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="tab"
            accessibilityState={{ selected: activeSection === 'availability' }}
            style={[styles.sectionToggleButton, activeSection === 'availability' && styles.sectionToggleButtonSelected]}
            onPress={() => setActiveSection('availability')}
          >
            <Text style={[styles.sectionToggleText, activeSection === 'availability' && styles.sectionToggleTextSelected]}>
              Availability
            </Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <Text style={styles.successText}>{success}</Text> : null}

        {activeSection === 'availability' && (
        <View style={styles.card}>
          <View style={styles.cardHeading}>
            <View style={styles.headingIcon}>
              <MaterialCommunityIcons name="clock-time-four-outline" size={21} color={workshopColors.teal} />
            </View>
            <View style={styles.headingCopy}>
              <Text style={styles.cardTitle}>Weekly availability</Text>
              <Text style={styles.cardSubtitle}>
                Set business hours and choose which 60-minute appointment slots to offer each day.
              </Text>
            </View>
          </View>

          {DAYS.map(dayInfo => {
            const day = days.find(value => value.dayOfWeek === dayInfo.value);
            if (!day) return null;
            return (
              <View key={day.dayOfWeek} style={styles.dayCard}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayLabel}>{dayInfo.label}</Text>
                  <View style={styles.dayStatus}>
                    <Text style={[styles.dayStatusText, day.isOpen && styles.dayStatusOpen]}>
                      {day.isOpen ? 'OPEN' : 'CLOSED'}
                    </Text>
                    <Switch
                      accessibilityLabel={`${dayInfo.label} open`}
                      accessibilityRole="switch"
                      value={day.isOpen}
                      disabled={isLoading || isSaving}
                      onValueChange={isOpen => updateDay(day.dayOfWeek, current => ({ ...current, isOpen }))}
                      trackColor={{ false: '#DCE4E1', true: workshopColors.teal }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                </View>

                {day.isOpen && (
                  <>
                    <View style={styles.timeRow}>
                      <TimeField
                        label="Opens"
                        value={day.openingTime}
                        editable={!isLoading && !isSaving}
                        onChangeText={openingTime => updateDay(
                          day.dayOfWeek, current => ({ ...current, openingTime }),
                        )}
                      />
                      <TimeField
                        label="Closes"
                        value={day.closingTime}
                        editable={!isLoading && !isSaving}
                        onChangeText={closingTime => updateDay(
                          day.dayOfWeek, current => ({ ...current, closingTime }),
                        )}
                      />
                    </View>

                    <Text style={styles.slotsTitle}>Appointment start times</Text>
                    <View style={styles.slotGrid}>
                      {slotOptions.map(slot => {
                        const selected = day.appointmentSlots.includes(slot);
                        const fits = isSlotWithinHours(slot, day.openingTime, day.closingTime);
                        return (
                          <TouchableOpacity
                            key={slot}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: selected, disabled: !fits && !selected }}
                            disabled={isLoading || isSaving || (!fits && !selected)}
                            style={[
                              styles.slotButton,
                              selected && styles.slotButtonSelected,
                              !fits && !selected && styles.slotButtonDisabled,
                            ]}
                            onPress={() => updateDay(day.dayOfWeek, current => ({
                              ...current,
                              appointmentSlots: selected
                                ? current.appointmentSlots.filter(value => value !== slot)
                                : [...current.appointmentSlots, slot],
                            }))}
                          >
                            <Text style={[
                              styles.slotButtonText,
                              selected && styles.slotButtonTextSelected,
                              !fits && !selected && styles.slotButtonTextDisabled,
                            ]}>
                              {slot}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}
                <Text style={styles.dayHint}>
                  {day.isOpen
                    ? `${day.appointmentSlots.length} appointment ${day.appointmentSlots.length === 1 ? 'slot' : 'slots'} offered`
                    : 'Closed days do not appear in the booking calendar.'}
                </Text>
              </View>
            );
          })}

          <View style={styles.timeZoneNote}>
            <MaterialCommunityIcons name="earth" size={16} color={workshopColors.muted} />
            <Text style={styles.timeZoneText}>Times use this device's time zone: {timeZoneId}</Text>
          </View>
          <TouchableOpacity
            style={[styles.primaryButton, isSaving && styles.disabledButton]}
            onPress={() => void saveSchedule()}
            disabled={isSaving || isLoading}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Save schedule</Text>
            )}
          </TouchableOpacity>
        </View>
        )}

        {activeSection === 'reservations' && (
        <>
        <View style={styles.appointmentsHeading}>
          <View>
            <Text style={styles.sectionTitle}>Upcoming reservations</Text>
            <Text style={styles.sectionSubtitle}>Sorted by date and time</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{appointments.length}</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="small" color={workshopColors.teal} />
          </View>
        ) : sortedAppointments.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="calendar-blank-outline" size={29} color={workshopColors.teal} />
            <Text style={styles.emptyTitle}>No upcoming appointments</Text>
            <Text style={styles.emptyText}>New reservations will appear here once a customer books a time.</Text>
          </View>
        ) : (
          <View style={styles.appointmentList}>
            {sortedAppointments.map(appointment => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                isBusy={processingAppointmentId === appointment.id}
                onCheckIn={() => void handleAppointmentAction(appointment.id, 'checkIn')}
                onCancel={() => confirmCancelAppointment(appointment)}
              />
            ))}
          </View>
        )}
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

interface TimeFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  editable: boolean;
}

const TimeField: React.FC<TimeFieldProps> = ({ label, value, onChangeText, editable }) => (
  <View style={styles.timeField}>
    <Text style={styles.timeLabel}>{label}</Text>
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      editable={editable}
      placeholder="09:00"
      placeholderTextColor="#9AA5AD"
      style={[styles.timeInput, !editable && styles.disabledInput]}
      keyboardType="numbers-and-punctuation"
      maxLength={5}
      autoCorrect={false}
    />
  </View>
);

interface AppointmentCardProps {
  appointment: WorkshopAppointment;
  isBusy: boolean;
  onCheckIn: () => void;
  onCancel: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({
  appointment,
  isBusy,
  onCheckIn,
  onCancel,
}) => (
  <View style={styles.appointmentCard}>
    <View style={styles.appointmentTime}>
      <Text style={styles.appointmentHour}>{appointment.timeSlot}</Text>
      <Text style={styles.appointmentDate}>{formatDate(appointment.appointmentDate)}</Text>
    </View>
    <View style={styles.appointmentDivider} />
    <View style={styles.appointmentDetails}>
      <Text style={styles.vehicleName} numberOfLines={1}>{appointment.vehicleName}</Text>
      <Text style={styles.appointmentMeta}>{appointment.licensePlate} · {appointment.customerName}</Text>
      <Text style={styles.appointmentService}>{formatEnumLabel(appointment.serviceType)}</Text>
      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>{formatEnumLabel(appointment.status)}</Text>
      </View>
      {appointment.notes ? <Text style={styles.appointmentNotes}>{appointment.notes}</Text> : null}
      <View style={styles.appointmentActions}>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={isBusy}
          style={[styles.checkInButton, isBusy && styles.actionButtonDisabled]}
          onPress={onCheckIn}
        >
          {isBusy ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <MaterialCommunityIcons name="check-circle-outline" size={16} color="#FFFFFF" />
          )}
          <Text style={styles.checkInButtonText}>Check in</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={isBusy}
          style={[styles.cancelButton, isBusy && styles.actionButtonDisabled]}
          onPress={onCancel}
        >
          <MaterialCommunityIcons name="close" size={16} color={workshopColors.red} />
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    .format(new Date(`${value}T12:00:00`));

const formatEnumLabel = (value: string): string =>
  value.replace(/([a-z])([A-Z])/g, '$1 $2');

const isSlotWithinHours = (slot: string, openingTime: string, closingTime: string): boolean => {
  const toMinutes = (value: string): number => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  };
  return /^\d{2}:\d{2}$/.test(slot)
    && toMinutes(slot) >= toMinutes(openingTime)
    && toMinutes(slot) + 60 <= toMinutes(closingTime);
};

const styles = StyleSheet.create({
  heading: { marginTop: 12, marginBottom: 20 },
  eyebrow: { color: workshopColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  sectionToggle: {
    flexDirection: 'row', backgroundColor: '#E8EFEC', borderRadius: 13, padding: 4, marginBottom: 16,
  },
  sectionToggleButton: {
    flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10,
  },
  sectionToggleButtonSelected: {
    backgroundColor: workshopColors.surface,
  },
  sectionToggleText: { color: workshopColors.muted, fontSize: 13, fontWeight: '700' },
  sectionToggleTextSelected: { color: workshopColors.teal },
  card: { backgroundColor: workshopColors.surface, borderRadius: 20, borderWidth: 1, borderColor: workshopColors.border, padding: 17 },
  cardHeading: { flexDirection: 'row', alignItems: 'center', marginBottom: 17 },
  headingIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#E8F1EE', alignItems: 'center', justifyContent: 'center' },
  headingCopy: { flex: 1, marginLeft: 11 },
  cardTitle: { color: workshopColors.ink, fontSize: 16, fontWeight: '800' },
  cardSubtitle: { color: workshopColors.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  dayCard: { backgroundColor: '#FAFCFB', borderColor: workshopColors.border, borderWidth: 1, borderRadius: 15, padding: 13, marginTop: 10 },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dayLabel: { color: workshopColors.ink, fontSize: 14, fontWeight: '800' },
  dayStatus: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayStatusText: { color: workshopColors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  dayStatusOpen: { color: workshopColors.green },
  timeRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  timeField: { flex: 1 },
  timeLabel: { color: workshopColors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7 },
  timeInput: { minHeight: 48, backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, color: workshopColors.ink, fontSize: 15, fontWeight: '700' },
  disabledInput: { backgroundColor: '#F0F3F2', color: workshopColors.muted },
  slotsTitle: { color: workshopColors.ink, fontSize: 11, fontWeight: '700', marginTop: 12, marginBottom: 8 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  slotButton: { width: '22%', minHeight: 36, borderWidth: 1, borderColor: workshopColors.border, borderRadius: 10, backgroundColor: workshopColors.surface, alignItems: 'center', justifyContent: 'center' },
  slotButtonSelected: { backgroundColor: workshopColors.teal, borderColor: workshopColors.teal },
  slotButtonDisabled: { backgroundColor: '#F0F3F2', borderColor: '#E8ECEA' },
  slotButtonText: { color: workshopColors.ink, fontSize: 11, fontWeight: '700' },
  slotButtonTextSelected: { color: '#FFFFFF' },
  slotButtonTextDisabled: { color: '#ABB5B1' },
  dayHint: { color: workshopColors.muted, fontSize: 10, marginTop: 8 },
  timeZoneNote: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 },
  timeZoneText: { color: workshopColors.muted, fontSize: 11, flex: 1 },
  primaryButton: { minHeight: 50, backgroundColor: workshopColors.teal, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 17 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  disabledButton: { opacity: 0.6 },
  errorText: { color: workshopColors.red, fontSize: 12, marginTop: 11 },
  successText: { color: workshopColors.green, fontSize: 12, fontWeight: '700', marginTop: 11 },
  appointmentsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 25, marginBottom: 12 },
  sectionTitle: { color: workshopColors.ink, fontSize: 18, fontWeight: '800' },
  sectionSubtitle: { color: workshopColors.muted, fontSize: 12, marginTop: 3 },
  countBadge: { minWidth: 30, height: 30, paddingHorizontal: 8, borderRadius: 11, backgroundColor: '#E5EFEB', justifyContent: 'center', alignItems: 'center' },
  countText: { color: workshopColors.teal, fontSize: 13, fontWeight: '800' },
  loading: { alignItems: 'center', padding: 25 },
  emptyState: { alignItems: 'center', backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderRadius: 18, borderWidth: 1, padding: 24 },
  emptyTitle: { color: workshopColors.ink, fontSize: 15, fontWeight: '800', marginTop: 12 },
  emptyText: { color: workshopColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  appointmentList: { gap: 10, paddingBottom: 8 },
  appointmentActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  checkInButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    minHeight: 38, paddingHorizontal: 8, borderRadius: 10, backgroundColor: workshopColors.teal,
  },
  checkInButtonText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  cancelButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    minHeight: 38, paddingHorizontal: 8, borderRadius: 10,
    borderWidth: 1, borderColor: '#F1D4D2', backgroundColor: '#FFF8F7',
  },
  cancelButtonText: { color: workshopColors.red, fontSize: 11, fontWeight: '800' },
  actionButtonDisabled: { opacity: 0.6 },
  appointmentCard: { flexDirection: 'row', backgroundColor: workshopColors.surface, borderColor: workshopColors.border, borderWidth: 1, borderRadius: 17, padding: 14 },
  appointmentTime: { width: 78, alignItems: 'center', justifyContent: 'center' },
  appointmentHour: { color: workshopColors.teal, fontSize: 17, fontWeight: '800' },
  appointmentDate: { color: workshopColors.muted, fontSize: 10, marginTop: 5, textAlign: 'center' },
  appointmentDivider: { width: 1, backgroundColor: workshopColors.border, marginHorizontal: 13 },
  appointmentDetails: { flex: 1 },
  vehicleName: { color: workshopColors.ink, fontSize: 14, fontWeight: '800' },
  appointmentMeta: { color: workshopColors.muted, fontSize: 11, marginTop: 4 },
  appointmentService: { color: workshopColors.teal, fontSize: 12, fontWeight: '700', marginTop: 9 },
  statusBadge: { alignSelf: 'flex-start', backgroundColor: '#E8F1EE', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginTop: 7 },
  statusText: { color: workshopColors.teal, fontSize: 9, fontWeight: '800' },
  appointmentNotes: { color: workshopColors.muted, fontSize: 11, lineHeight: 16, marginTop: 7 },
});

export default AppointmentsScreen;
