const relativeTimeFormatter = new Intl.RelativeTimeFormat(
  "en",
  {
    numeric: "auto",
  }
);

export function formatNotificationTime(
  value,
  now = new Date()
) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const difference =
    (date.getTime() - now.getTime()) / 1000;

  const absoluteDifference = Math.abs(difference);

  if (absoluteDifference < 60) {
    return "Just now";
  }

  if (absoluteDifference < 3600) {
    return relativeTimeFormatter.format(
      Math.trunc(difference / 60),
      "minute"
    );
  }

  if (absoluteDifference < 86400) {
    return relativeTimeFormatter.format(
      Math.trunc(difference / 3600),
      "hour"
    );
  }

  if (absoluteDifference < 604800) {
    return relativeTimeFormatter.format(
      Math.trunc(difference / 86400),
      "day"
    );
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year:
      date.getFullYear() !== now.getFullYear()
        ? "numeric"
        : undefined,
  }).format(date);
}