import { EnqueueSnackbar } from "notistack";

/**
 * Function that returns the current age of an member
 *
 * @param dateOfBirth - The birth date of the member. Must be a Date instance
 * @returns The age as a number
 */
export function getCompAge(dateOfBirth: Date): number {
  const yearOfBirth = dateOfBirth.getFullYear();
  const now = new Date();

  let currentAge = now.getFullYear() - yearOfBirth;

  // If birthday hasn't occurred yet this year, subtract 1
  if (
    now.getMonth() < dateOfBirth.getMonth() ||
    (now.getMonth() === dateOfBirth.getMonth() &&
      now.getDate() < dateOfBirth.getDate())
  ) {
    currentAge -= 1;
  }

  return currentAge;
}

/**
 * Checks if a value is an integer
 * @param {*} value - The value to check
 * @returns {boolean}
 */
export function isInteger(value: any): boolean {
  const num = Number(value);
  return !Number.isNaN(num) && Number.isInteger(num);
}

/**
 * Checks if a value is a float (real number with decimals)
 * @param {*} value - The value to check
 * @returns {boolean}
 */
export function isFloat(value: any): boolean {
  const num = Number(value);
  return !Number.isNaN(num) && Number.isFinite(num) && !Number.isInteger(num);
}

export function formatTimeDifference(
  isoString: string,
  locale: string = "pt-PT",
): string {
  const now = new Date();
  const past = new Date(isoString);
  const diffMs = now.getTime() - past.getTime();

  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  const relativeTime = new Intl.RelativeTimeFormat(locale, {
    numeric: "auto",
  });

  if (seconds < 60) return relativeTime.format(0, "second");
  if (minutes < 60) return relativeTime.format(-minutes, "minute");
  if (hours < 24) return relativeTime.format(-hours, "hour");
  return relativeTime.format(-days, "day");
}

export function formatDateTime(
  isoString: string,
  type: "day" | "hour" | "both",
  locale: string = "pt-PT",
): string {
  const date = new Date(isoString);

  if (type === "day") {
    // Returns something like "2025-11-01"
    return date.toISOString().split("T")[0];
  }

  if (type === "hour") {
    // Returns something like "14:43"
    return date.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // remove AM/PM
    });
  }

  if (type === "both") {
    const formattedDate = date.toISOString().split("T")[0];
    const formattedHour = date.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false, // remove AM/PM
    });
    return locale.startsWith("en")
      ? `${formattedHour} on ${formattedDate}`
      : `${formattedHour} de ${formattedDate}`;
  }

  throw new Error("Invalid type. Use 'day', 'hour' or 'both'.");
}

export function computeExpirationDate(year: number): string {
  const expiration = new Date(year, 11, 31);

  return expiration.toISOString().split("T")[0]; // "YYYY-MM-DD" format
}

export const callNotiStack = (
  enqueueSnackbar: EnqueueSnackbar,
  message: string,
  variant: "default" | "error" | "success" | "warning" | "info" | undefined,
  autoHideDuration: number = 5000,
  preventDuplicate: boolean = true,
) => {
  enqueueSnackbar(message, {
    variant: variant,
    anchorOrigin: { vertical: "top", horizontal: "center" },
    autoHideDuration: autoHideDuration,
    preventDuplicate: preventDuplicate,
  });
};

const today = new Date();
export const getFullDate = () => {
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };
