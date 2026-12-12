import {
  INITIAL_RECURRENCE_VALUES,
  RECURRENCE_FREQUENCIES,
  RECURRENCE_WEEKDAYS,
  RECURRENCE_UNITS,
  RECURRENCE_LIMITS,
} from "../constants/task.constants";

export function getLocalTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatLocalTime(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function getLocalWeekday(date = new Date()) {
  return date.getDay() === 0 ? 7 : date.getDay();
}

export function getZonedDateTime(
  value,
  timezone = getLocalTimezone()
) {
  if (!value) {
    return { date: "", time: "" };
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: "", time: "" };
  }

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value])
  );

  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}

export function createInitialRecurrence(existing = null) {
  const now = new Date();

  if (!existing) {
    return {
      ...INITIAL_RECURRENCE_VALUES,
      startDate: formatLocalDate(now),
      startTime: formatLocalTime(now),
      weekdays: [getLocalWeekday(now)],
      timezone: getLocalTimezone(),
    };
  }

  const timezone =
    existing.timezone || getLocalTimezone();

  const start = getZonedDateTime(
    existing.startDate,
    timezone
  );

  const end = getZonedDateTime(
    existing.endDate,
    timezone
  );

  return {
    frequency: existing.frequency,
    interval: existing.interval ?? 1,
    weekdays: [...(existing.weekdays ?? [])],
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    timezone,
  };
}

export function combineLocalDateTime(date, time) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date || "") ||
    !/^\d{2}:\d{2}$/.test(time || "")
  ) {
    return null;
  }

  const result = new Date(`${date}T${time}:00`);

  if (Number.isNaN(result.getTime())) {
    return null;
  }

  if (
    formatLocalDate(result) !== date ||
    formatLocalTime(result) !== time
  ) {
    return null;
  }

  return result.toISOString();
}

export function combineZonedDateTime(
  date,
  time,
  timezone = getLocalTimezone()
) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date || "") ||
    !/^\d{2}:\d{2}$/.test(time || "")
  ) {
    return null;
  }

  const target = Date.parse(`${date}T${time}:00Z`);

  if (!Number.isFinite(target)) {
    return null;
  }

  try {
    const candidates = new Set();

    for (const hours of [-36, -12, 0, 12, 36]) {
      const sample = target + hours * 3600000;

      const local = getZonedDateTime(
        new Date(sample),
        timezone
      );

      const localTimestamp = Date.parse(
        `${local.date}T${local.time}:00Z`
      );

      const offset = localTimestamp - sample;
      const candidate = target - offset;

      const result = getZonedDateTime(
        new Date(candidate),
        timezone
      );

      if (
        result.date === date &&
        result.time === time
      ) {
        candidates.add(candidate);
      }
    }

    if (candidates.size === 0) {
      return null;
    }

    return new Date(
      Math.min(...candidates)
    ).toISOString();
  } catch {
    return null;
  }
}

export function validateRecurrence(values) {
  const errors = {};

  if (!values || values.frequency === "none") {
    return errors;
  }

  const timezone =
    values.timezone || getLocalTimezone();

  const validFrequency = RECURRENCE_FREQUENCIES.some(
    (item) =>
      item.value !== "none" &&
      item.value === values.frequency
  );

  if (!validFrequency) {
    errors["recurrence.frequency"] =
      "Select a valid repeat frequency";
  }

  const interval = Number(values.interval);

  if (
    !Number.isInteger(interval) ||
    interval < RECURRENCE_LIMITS.MIN_INTERVAL ||
    interval > RECURRENCE_LIMITS.MAX_INTERVAL
  ) {
    errors["recurrence.interval"] =
      `Enter an interval between ${RECURRENCE_LIMITS.MIN_INTERVAL} and ${RECURRENCE_LIMITS.MAX_INTERVAL}`;
  }

  if (values.frequency === "weekly") {
    const weekdays = values.weekdays;

    if (!Array.isArray(weekdays) || weekdays.length === 0) {
      errors["recurrence.weekdays"] =
        "Select at least one weekday";
    } else if (
      weekdays.some(
        (day) => !Number.isInteger(day) || day < 1 || day > 7
      ) ||
      new Set(weekdays).size !== weekdays.length
    ) {
      errors["recurrence.weekdays"] =
        "Select valid weekdays";
    }
  }

  if (!values.startDate) {
    errors["recurrence.startDate"] =
      "Select a start date";
  }

  if (!values.startTime) {
    errors["recurrence.startTime"] =
      "Select a scheduled time";
  }

  const startDateTime = combineZonedDateTime(
    values.startDate,
    values.startTime,
    timezone
  );

  if (
    values.startDate &&
    values.startTime &&
    !startDateTime
  ) {
    errors["recurrence.startDate"] =
      "Select a valid start date and time";
  }

  if (values.endDate) {
    const endDateTime = combineZonedDateTime(
      values.endDate,
      "23:59",
      timezone
    );

    if (!endDateTime) {
      errors["recurrence.endDate"] =
        "Select a valid end date";
    } else if (
      startDateTime &&
      new Date(endDateTime) < new Date(startDateTime)
    ) {
      errors["recurrence.endDate"] =
        "End date cannot be before the start date";
    }
  }

  return errors;
}

export function buildRecurrencePayload(values) {
  if (!values || values.frequency === "none") {
    return null;
  }

  const errors = validateRecurrence(values);

  if (Object.keys(errors).length > 0) {
    throw new Error("Invalid recurrence configuration");
  }

  const timezone =
    values.timezone || getLocalTimezone();

  return {
    frequency: values.frequency,
    interval: Number(values.interval),
    weekdays:
      values.frequency === "weekly"
        ? [...values.weekdays].sort((a, b) => a - b)
        : [],
    startDate: combineZonedDateTime(
      values.startDate,
      values.startTime,
      timezone
    ),
    endDate: values.endDate
      ? combineZonedDateTime(
          values.endDate,
          "23:59",
          timezone
        )
      : null,
    timezone,
  };
}

export function getRecurrenceSummary(values) {
  if (!values || values.frequency === "none") {
    return "This task will not repeat";
  }

  const units = RECURRENCE_UNITS[values.frequency];

  if (!units) {
    return "Invalid repeat frequency";
  }

  const interval = Number(values.interval);

  if (
    !Number.isInteger(interval) ||
    interval < RECURRENCE_LIMITS.MIN_INTERVAL ||
    interval > RECURRENCE_LIMITS.MAX_INTERVAL
  ) {
    return "Enter a valid repeat interval";
  }

  let summary =
    interval === 1
      ? `Repeats every ${units.singular}`
      : `Repeats every ${interval} ${units.plural}`;

  if (values.frequency === "weekly") {
    const weekdays = RECURRENCE_WEEKDAYS.filter(
      (day) => values.weekdays?.includes(day.value)
    ).map((day) => day.label);

    if (weekdays.length > 0) {
      summary += ` on ${weekdays.join(", ")}`;
    }
  }

  return summary;
}

export function formatScheduledDate(
  date,
  timezone = getLocalTimezone()
) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(parsedDate);
}