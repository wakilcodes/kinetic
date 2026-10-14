// Timezone and market session utilities for KineTic

export const TIMEZONES = [
  { id: 'Asia/Kolkata', label: 'Asia/Kolkata (IST +05:30)', offset: '+05:30' },
  { id: 'UTC', label: 'UTC (GMT +00:00)', offset: '+00:00' },
  { id: 'America/New_York', label: 'New York (EDT/EST -04:00)', offset: '-04:00' },
  { id: 'Europe/London', label: 'London (BST/GMT +01:00)', offset: '+01:00' },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST +09:00)', offset: '+09:00' },
  { id: 'Australia/Sydney', label: 'Sydney (AEST +10:00)', offset: '+10:00' },
  { id: 'Asia/Singapore', label: 'Singapore (SGT +08:00)', offset: '+08:00' },
  { id: 'Asia/Dubai', label: 'Dubai (GST +04:00)', offset: '+04:00' },
];

/**
 * Format a timestamp to the given timezone
 */
export function formatInTimezone(dateInput, timeZone = 'Asia/Kolkata', formatType = 'time') {
  if (!dateInput) return '--:--';
  const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '--:--';

  try {
    if (formatType === 'time') {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(date);
    }
    if (formatType === 'short-time') {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date);
    }
    if (formatType === 'date') {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }).format(date);
    }
    if (formatType === 'full-date') {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(date);
    }
    if (formatType === 'datetime') {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date);
    }
  } catch (err) {
    return date.toLocaleTimeString();
  }
}

/**
 * Calculate countdown string e.g. "01h 24m 10s" or "Released"
 */
export function getCountdown(targetDateInput) {
  if (!targetDateInput) return null;
  const target = new Date(targetDateInput).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { isPast: true, text: 'Released' };
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const text = `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
  return { isPast: false, text, diff };
}

/**
 * Market Sessions Status (Sydney, Tokyo, Mumbai, London, New York)
 * Times are calculated using UTC hours to handle global alignment
 */
export function getMarketSessions() {
  const now = new Date();
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
  const day = now.getUTCDay(); // 0 is Sunday, 6 is Saturday
  const isWeekend = day === 0 || (day === 6 && utcHours >= 22) || (day === 5 && utcHours >= 22);

  // UTC Standard Operating Windows
  // Sydney: 22:00 UTC to 07:00 UTC
  // Tokyo: 00:00 UTC to 09:00 UTC
  // Mumbai: 03:45 UTC to 10:00 UTC (09:15 to 15:30 IST)
  // London: 08:00 UTC to 16:30 UTC
  // New York: 13:30 UTC to 20:00 UTC

  const checkOpen = (start, end) => {
    if (isWeekend) return false;
    if (start < end) {
      return utcHours >= start && utcHours < end;
    } else {
      // wraps around midnight
      return utcHours >= start || utcHours < end;
    }
  };

  return [
    {
      id: 'sydney',
      city: 'Sydney',
      currency: 'AUD',
      timeZone: 'Australia/Sydney',
      isOpen: checkOpen(22, 7),
      hoursUtc: '22:00 - 07:00 UTC'
    },
    {
      id: 'tokyo',
      city: 'Tokyo',
      currency: 'JPY',
      timeZone: 'Asia/Tokyo',
      isOpen: checkOpen(0, 9),
      hoursUtc: '00:00 - 09:00 UTC'
    },
    {
      id: 'mumbai',
      city: 'Mumbai (NSE/BSE)',
      currency: 'INR',
      timeZone: 'Asia/Kolkata',
      isOpen: checkOpen(3.75, 10.0),
      hoursUtc: '09:15 - 15:30 IST'
    },
    {
      id: 'london',
      city: 'London',
      currency: 'GBP',
      timeZone: 'Europe/London',
      isOpen: checkOpen(8, 16.5),
      hoursUtc: '08:00 - 16:30 UTC'
    },
    {
      id: 'newyork',
      city: 'New York',
      currency: 'USD',
      timeZone: 'America/New_York',
      isOpen: checkOpen(13.5, 20),
      hoursUtc: '13:30 - 20:00 UTC'
    }
  ];
}
