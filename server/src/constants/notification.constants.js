export const NOTIFICATION_TYPES = Object.freeze({
  TASK_DUE: "task_due",
  TASK_OVERDUE: "task_overdue",
  RECURRING_TASK_CREATED: "recurring_task_created",
});

export const NOTIFICATION_CONFIG = Object.freeze({
  REMINDER_MINUTES: 30,
  OVERDUE_MINUTES: 30,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
});