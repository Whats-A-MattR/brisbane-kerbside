type DateRange = { startsOn: string; endsOn?: string; putOutFrom?: string };

export function scheduleDay(now?: Date, timeZone?: string): string;
export function featuredCollection<T extends DateRange>(collections: readonly T[], today: string): T | undefined;
export function featuredSummary(
  collections: readonly (DateRange & { areas: readonly { name: string }[] })[],
  today: string,
): { startsOn: string; endsOn?: string; areas: string[] } | null;
