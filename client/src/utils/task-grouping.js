import { formatLocalDate } from "./recurrence";

export function groupTasksByDate(
  tasks,
  now = new Date()
) {
  const today = formatLocalDate(now);

  const groups = {
    today: [],
    upcoming: [],
    previous: [],
  };

  for (const task of tasks) {
    if (!task.dueDate) {
      groups.today.push(task);
      continue;
    }

    const dueDate = new Date(task.dueDate);

    if (Number.isNaN(dueDate.getTime())) {
      groups.today.push(task);
      continue;
    }

    const scheduledDate = formatLocalDate(dueDate);

    if (scheduledDate === today) {
      groups.today.push(task);
    } else if (scheduledDate > today) {
      groups.upcoming.push(task);
    } else {
      groups.previous.push(task);
    }
  }

  groups.upcoming.sort(
    (first, second) =>
      new Date(first.dueDate).getTime() -
      new Date(second.dueDate).getTime()
  );

  groups.previous.sort(
    (first, second) =>
      new Date(second.dueDate).getTime() -
      new Date(first.dueDate).getTime()
  );

  return groups;
}