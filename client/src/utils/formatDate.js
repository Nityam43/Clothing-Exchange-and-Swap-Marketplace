import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

/**
 * Format a date to a readable string.
 * - Today: "Today, 8:42 PM"
 * - Yesterday: "Yesterday, 3:15 PM"
 * - This year: "5 Oct, 8:42 PM"
 * - Older: "5 Oct 2025"
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);

  if (isToday(date)) {
    return `Today, ${format(date, 'h:mm a')}`;
  }
  if (isYesterday(date)) {
    return `Yesterday, ${format(date, 'h:mm a')}`;
  }
  const currentYear = new Date().getFullYear();
  if (date.getFullYear() === currentYear) {
    return format(date, 'd MMM, h:mm a');
  }
  return format(date, 'd MMM yyyy');
};

/**
 * Relative time: "2 hours ago", "3 days ago"
 */
export const timeAgo = (dateString) => {
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
};
