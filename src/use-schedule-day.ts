import { useEffect, useState } from 'react';
import { scheduleDay } from './featured-collection.mjs';

export function useScheduleDay(renderedDay: string | undefined, timeZone: string) {
  // Hydrate the server's snapshot first, then correct it even on a long-lived tab.
  const [today, setToday] = useState(() => renderedDay ?? scheduleDay(new Date(), timeZone));
  useEffect(() => {
    let timer: number;
    const update = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setToday(scheduleDay(now, timeZone));
      // Align with the minute boundary, including Brisbane midnight.
      timer = window.setTimeout(update, 60_000 - (now.getTime() % 60_000));
    };
    update();
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pageshow', update);
    };
  }, [timeZone]);
  return today;
}
