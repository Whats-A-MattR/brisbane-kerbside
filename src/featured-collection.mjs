// Schedule fields are local calendar dates, not timestamps.
export function scheduleDay(now = new Date(), timeZone = 'Australia/Brisbane') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const part = (type) => parts.find((item) => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function collectionEnd(collection) {
  if (collection.endsOn) return collection.endsOn;
  // An undated end in the Brisbane weekly feed means the collection week.
  const friday = new Date(`${collection.startsOn}T00:00:00Z`);
  friday.setUTCDate(friday.getUTCDate() + 4);
  return friday.toISOString().slice(0, 10);
}

export function featuredCollection(collections, today) {
  let active;
  let upcoming;

  for (const collection of collections) {
    const putOut = collection.putOutFrom ?? collection.startsOn;
    if (putOut <= today) {
      if (collectionEnd(collection) >= today && (!active || collection.startsOn > active.startsOn)) {
        active = collection;
      }
    } else if (!upcoming || collection.startsOn < upcoming.startsOn) {
      upcoming = collection;
    }
  }

  return active ?? upcoming;
}

export function featuredSummary(collections, today) {
  const next = featuredCollection(collections, today);
  return next ? {
    startsOn: next.startsOn,
    ...(next.endsOn ? { endsOn: next.endsOn } : {}),
    areas: next.areas.map((area) => area.name),
  } : null;
}
