import { DateTime } from "luxon";

function toLocalDateTime(value, timezone) {
  const date = value instanceof Date
    ? DateTime.fromJSDate(value, { zone: timezone })
    : DateTime.fromISO(value, { zone: timezone });

  if (!date.isValid) {
    throw new Error("Invalid recurrence date");
  }

  return date;
}

function applyScheduledTime(date, anchor) {
  return date.set({
    hour: anchor.hour,
    minute: anchor.minute,
    second: anchor.second,
    millisecond: anchor.millisecond,
  });
}

function calculateDaily(anchor, reference, interval) {
  const elapsedDays = Math.floor(
    reference.startOf("day")
      .diff(anchor.startOf("day"), "days").days
  );

  let cycle = Math.max(
    0,
    Math.floor(elapsedDays / interval)
  );

  let candidate = anchor.plus({
    days: cycle * interval,
  });

  if (candidate.toMillis() <= reference.toMillis()) {
    cycle += 1;

    candidate = anchor.plus({
      days: cycle * interval,
    });
  }

  return candidate;
}

function calculateWeekly(
  anchor,
  reference,
  interval,
  weekdays
) {
  const sortedWeekdays = [...new Set(weekdays)]
    .sort((a, b) => a - b);

  if (sortedWeekdays.length === 0) {
    throw new Error("Weekly recurrence requires weekdays");
  }

  const anchorWeek = anchor.startOf("week");

  const elapsedWeeks = Math.floor(
    reference.startOf("week")
      .diff(anchorWeek, "weeks").weeks
  );

  let cycle = Math.max(
    0,
    Math.floor(elapsedWeeks / interval)
  );

  for (let attempt = 0; attempt < 2; attempt++) {
    const weekStart = anchorWeek.plus({
      weeks: cycle * interval,
    });

    for (const weekday of sortedWeekdays) {
      const candidate = applyScheduledTime(
        weekStart.plus({ days: weekday - 1 }),
        anchor
      );

      if (
        candidate.toMillis() >= anchor.toMillis() &&
        candidate.toMillis() > reference.toMillis()
      ) {
        return candidate;
      }
    }

    cycle += 1;
  }

  throw new Error("Unable to calculate weekly recurrence");
}

function calculateMonthly(anchor, reference, interval) {
  const elapsedMonths =
    (reference.year - anchor.year) * 12 +
    reference.month -
    anchor.month;

  let cycle = Math.max(
    0,
    Math.floor(elapsedMonths / interval)
  );

  let candidate = anchor.plus({
    months: cycle * interval,
  });

  if (candidate.toMillis() <= reference.toMillis()) {
    cycle += 1;

    candidate = anchor.plus({
      months: cycle * interval,
    });
  }

  return candidate;
}

export function calculateNextOccurrence(
  recurrence,
  afterDate
) {
  const {
    frequency,
    interval = 1,
    weekdays = [],
    startDate,
    endDate,
    timezone,
  } = recurrence;

  if (!Number.isInteger(interval) || interval < 1) {
    throw new Error("Invalid recurrence interval");
  }

  const anchor = toLocalDateTime(startDate, timezone);
  const reference = toLocalDateTime(afterDate, timezone);

  let candidate;

  switch (frequency) {
    case "daily":
      candidate = calculateDaily(
        anchor,
        reference,
        interval
      );
      break;

    case "weekly":
      candidate = calculateWeekly(
        anchor,
        reference,
        interval,
        weekdays
      );
      break;

    case "monthly":
      candidate = calculateMonthly(
        anchor,
        reference,
        interval
      );
      break;

    default:
      throw new Error("Unsupported recurrence frequency");
  }

  if (endDate) {
    const end = toLocalDateTime(endDate, timezone);

    if (candidate.toMillis() > end.toMillis()) {
      return null;
    }
  }

  return candidate.toUTC().toJSDate();
}

export function calculateFirstOccurrence(recurrence) {
  const start = toLocalDateTime(
    recurrence.startDate,
    recurrence.timezone
  );

  return calculateNextOccurrence(
    recurrence,
    start.minus({ milliseconds: 1 }).toJSDate()
  );
}

export function getOccurrenceDate(date, timezone) {
  return toLocalDateTime(date, timezone).toISODate();
}