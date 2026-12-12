import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateFirstOccurrence,
  calculateNextOccurrence,
  getOccurrenceDate,
} from "../src/utils/recurrence.js";

const baseRecurrence = {
  frequency: "daily",
  interval: 1,
  weekdays: [],
  startDate: "2026-12-12T07:00:00+05:30",
  endDate: null,
  timezone: "Asia/Kolkata",
};

test("calculates the first daily occurrence", () => {
  const result = calculateFirstOccurrence(baseRecurrence);

  assert.equal(
    result.toISOString(),
    "2026-12-12T01:30:00.000Z"
  );
});

test("calculates the next daily occurrence", () => {
  const result = calculateNextOccurrence(
    baseRecurrence,
    new Date("2026-12-12T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2026-12-13T01:30:00.000Z"
  );
});

test("supports custom daily intervals", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      interval: 3,
    },
    new Date("2026-12-12T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2026-12-15T01:30:00.000Z"
  );
});

test("calculates the first selected weekday", () => {
  const result = calculateFirstOccurrence({
    ...baseRecurrence,
    frequency: "weekly",
    weekdays: [1, 3, 5],
  });

  assert.equal(
    result.toISOString(),
    "2026-12-14T01:30:00.000Z"
  );
});

test("supports multiple weekly occurrences", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      frequency: "weekly",
      weekdays: [1, 3, 5],
    },
    new Date("2026-12-14T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2026-12-16T01:30:00.000Z"
  );
});

test("supports alternate weeks", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      frequency: "weekly",
      interval: 2,
      weekdays: [1],
      startDate: "2026-12-14T07:00:00+05:30",
    },
    new Date("2026-12-14T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2026-12-28T01:30:00.000Z"
  );
});

test("handles shorter months", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      frequency: "monthly",
      startDate: "2027-01-31T07:00:00+05:30",
    },
    new Date("2027-01-31T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2027-02-28T01:30:00.000Z"
  );
});

test("preserves the original monthly anchor", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      frequency: "monthly",
      startDate: "2027-01-31T07:00:00+05:30",
    },
    new Date("2027-02-28T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2027-03-31T01:30:00.000Z"
  );
});

test("handles leap years", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      frequency: "monthly",
      startDate: "2028-01-31T07:00:00+05:30",
    },
    new Date("2028-01-31T01:30:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2028-02-29T01:30:00.000Z"
  );
});

test("stops recurrence after the end date", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      endDate: "2026-12-12T23:59:59+05:30",
    },
    new Date("2026-12-12T01:30:00.000Z")
  );

  assert.equal(result, null);
});

test("returns the correct local occurrence date", () => {
  const result = getOccurrenceDate(
    new Date("2026-12-12T19:30:00.000Z"),
    "Asia/Kolkata"
  );

  assert.equal(result, "2026-12-13");
});

test("preserves local time across daylight saving changes", () => {
  const result = calculateNextOccurrence(
    {
      ...baseRecurrence,
      startDate: "2027-03-13T09:00:00-05:00",
      timezone: "America/New_York",
    },
    new Date("2027-03-13T14:00:00.000Z")
  );

  assert.equal(
    result.toISOString(),
    "2027-03-14T13:00:00.000Z"
  );
});