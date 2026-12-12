export const TASK_COLORS = [
  { name: "Mint", value: "#BBF7D0" },
  { name: "Orchid", value: "#D58BDC" },
  { name: "Peach", value: "#FED7C3" },
  { name: "Cyan", value: "#CFFAFE" },
  { name: "Yellow", value: "#FAFF83" },
  { name: "Lime", value: "#55E632" },
  { name: "Turquoise", value: "#5CF0D1" },
  { name: "Blue", value: "#7394F4" },
  { name: "Lavender", value: "#A78BFA" },
  { name: "Magenta", value: "#D946EF" },
  { name: "Rose", value: "#D78B9F" },
  { name: "Red", value: "#FF2929" },
  { name: "Gray", value: "#EEEEEE" },
];

export const TASK_STATUSES = [
  { label: "Pending", value: "pending" },
  { label: "In progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
];

export const RECURRENCE_FREQUENCIES = [
  { label: "Never", value: "none" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

export const RECURRENCE_WEEKDAYS = [
  { label: "Mon", fullLabel: "Monday", value: 1 },
  { label: "Tue", fullLabel: "Tuesday", value: 2 },
  { label: "Wed", fullLabel: "Wednesday", value: 3 },
  { label: "Thu", fullLabel: "Thursday", value: 4 },
  { label: "Fri", fullLabel: "Friday", value: 5 },
  { label: "Sat", fullLabel: "Saturday", value: 6 },
  { label: "Sun", fullLabel: "Sunday", value: 7 },
];

export const RECURRENCE_UNITS = {
  daily: {
    singular: "day",
    plural: "days",
  },
  weekly: {
    singular: "week",
    plural: "weeks",
  },
  monthly: {
    singular: "month",
    plural: "months",
  },
};

export const RECURRENCE_LIMITS = {
  MIN_INTERVAL: 1,
  MAX_INTERVAL: 365,
};

export const INITIAL_RECURRENCE_VALUES = {
  frequency: "none",
  interval: 1,
  weekdays: [],
  startDate: "",
  startTime: "",
  endDate: "",
};

export const INITIAL_TASK_VALUES = {
  title: "",
  description: "",
  status: "pending",
  color: "#BBF7D0",
  dueDate: null,
  recurrence: null,
};