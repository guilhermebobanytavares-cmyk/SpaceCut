import { Appointment, BlockedPeriod, ServiceItem, BarberTeamMember, OnlineBookingConfig } from './types';

// Converts "HH:MM" string to minutes from midnight
export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Converts minutes from midnight to "HH:MM" string
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// Default Working Hours for Barbershop (30-min increments)
export function getWorkingHoursForDate(dateStr: string): { start: string; end: string } | null {
  const dateObj = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  // Sunday = Closed
  if (dayOfWeek === 0) {
    return null;
  }
  // Saturday = 08:00 to 16:00
  if (dayOfWeek === 6) {
    return { start: '08:00', end: '16:00' };
  }
  // Monday to Friday = 09:00 to 19:00
  return { start: '09:00', end: '19:00' };
}

export interface AvailableSlot {
  time: string; // "09:00"
  availableBarberName: string;
  availableBarberId?: string;
}

/**
 * Calculates real available time slots for a specific date, service, and chosen barber.
 */
export function getAvailableSlots(params: {
  dateStr: string; // YYYY-MM-DD
  serviceDurationMin: number;
  selectedBarberName: string; // Name of chosen barber or "Qualquer profissional"
  allBarbers: BarberTeamMember[];
  appointments: Appointment[];
  blockedPeriods: BlockedPeriod[];
  config: OnlineBookingConfig;
}): AvailableSlot[] {
  const {
    dateStr,
    serviceDurationMin,
    selectedBarberName,
    allBarbers,
    appointments,
    blockedPeriods,
    config,
  } = params;

  // 1. Check working hours for date
  const workHours = getWorkingHoursForDate(dateStr);
  if (!workHours) {
    return []; // Closed day
  }

  const workStartMin = timeToMinutes(workHours.start);
  const workEndMin = timeToMinutes(workHours.end);

  // 2. Filter active barbers
  const activeBarbers = allBarbers.filter((b) => b.active);
  if (activeBarbers.length === 0) return [];

  // Determine candidate barbers
  let candidateBarbers = activeBarbers;
  if (selectedBarberName && selectedBarberName !== 'Qualquer profissional' && selectedBarberName !== 'Todos') {
    candidateBarbers = activeBarbers.filter((b) => b.name === selectedBarberName);
  }

  if (candidateBarbers.length === 0) return [];

  // 3. Filter active blocked periods for this date
  const activeBlocks = blockedPeriods.filter((bp) => {
    if (!bp.active) return false;
    return dateStr >= bp.startDate && dateStr <= bp.endDate;
  });

  // Check if ALL salon is blocked
  const isSalonBlocked = activeBlocks.some((bp) => bp.scope === 'ALL');
  if (isSalonBlocked) {
    return [];
  }

  // 4. Current date/time checks for past time filter
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const currentMinNow = now.getHours() * 60 + now.getMinutes();
  const isToday = dateStr === todayStr;

  // 5. Generate candidate time slots at 30-min intervals
  const slotStepMin = 30;
  const availableSlots: AvailableSlot[] = [];

  for (let slotMin = workStartMin; slotMin + serviceDurationMin <= workEndMin; slotMin += slotStepMin) {
    // If today, skip times earlier than (current time + min advance notice)
    if (isToday) {
      if (slotMin <= currentMinNow + (config.minAdvanceMin || 30)) {
        continue;
      }
    }

    const slotTimeStr = minutesToTime(slotMin);
    const slotEndMin = slotMin + serviceDurationMin;

    // Check availability for candidate barbers
    let foundBarber: BarberTeamMember | null = null;

    for (const barber of candidateBarbers) {
      // Check if barber is individually blocked
      const isBarberBlocked = activeBlocks.some((bp) => bp.scope === barber.name);
      if (isBarberBlocked) continue;

      // Check existing appointments for this barber on this date
      const barberApps = appointments.filter(
        (app) =>
          app.date === dateStr &&
          (app.barberName === barber.name || app.barberId === barber.id) &&
          app.status !== 'cancelado'
      );

      // Check overlap
      const hasConflict = barberApps.some((app) => {
        const appStartMin = timeToMinutes(app.time);
        const appEndMin = appStartMin + (app.durationMin || 30);
        // Overlap condition: slot overlaps [appStartMin, appEndMin)
        return slotMin < appEndMin && slotEndMin > appStartMin;
      });

      if (!hasConflict) {
        foundBarber = barber;
        break; // Found a free barber for this slot!
      }
    }

    if (foundBarber) {
      availableSlots.push({
        time: slotTimeStr,
        availableBarberName: foundBarber.name,
        availableBarberId: foundBarber.id,
      });
    }
  }

  return availableSlots;
}

/**
 * Validates a booking before final confirmation to prevent double booking.
 */
export function validateBookingAvailability(params: {
  dateStr: string;
  timeStr: string;
  serviceDurationMin: number;
  barberName: string;
  appointments: Appointment[];
  blockedPeriods: BlockedPeriod[];
}): { valid: boolean; reason?: string } {
  const { dateStr, timeStr, serviceDurationMin, barberName, appointments, blockedPeriods } = params;

  // Check blocked period
  const activeBlocks = blockedPeriods.filter(
    (bp) => bp.active && dateStr >= bp.startDate && dateStr <= bp.endDate
  );
  if (activeBlocks.some((bp) => bp.scope === 'ALL' || bp.scope === barberName)) {
    return { valid: false, reason: 'A agenda está bloqueada nesta data.' };
  }

  const slotStartMin = timeToMinutes(timeStr);
  const slotEndMin = slotStartMin + serviceDurationMin;

  const barberApps = appointments.filter(
    (app) =>
      app.date === dateStr &&
      app.barberName === barberName &&
      app.status !== 'cancelado'
  );

  const conflict = barberApps.find((app) => {
    const appStartMin = timeToMinutes(app.time);
    const appEndMin = appStartMin + (app.durationMin || 30);
    return slotStartMin < appEndMin && slotEndMin > appStartMin;
  });

  if (conflict) {
    return {
      valid: false,
      reason: 'Esse horário acabou de ser reservado. Por favor, escolha outro horário.',
    };
  }

  return { valid: true };
}
