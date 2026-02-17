import { RecurringTransaction } from "@/lib/types";

export function getNextOccurrence(recurring: RecurringTransaction): string {
  const today = new Date();
  const startDate = new Date(recurring.startDate);

  let nextDate = new Date(startDate);

  // If start date is in the past, calculate the next occurrence
  if (nextDate < today) {
    switch (recurring.frequency) {
      case "daily":
        nextDate = new Date(today);
        nextDate.setDate(nextDate.getDate() + 1);
        break;

      case "weekly": {
        const targetDay = recurring.dayOfWeek || 0;
        nextDate = new Date(today);
        let daysAhead = targetDay - nextDate.getDay();
        if (daysAhead <= 0) daysAhead += 7;
        nextDate.setDate(nextDate.getDate() + daysAhead);
        break;
      }

      case "biweekly": {
        const diff = Math.floor(
          (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const daysUntilNext = 14 - (diff % 14);
        nextDate = new Date(today);
        nextDate.setDate(nextDate.getDate() + daysUntilNext);
        break;
      }

      case "monthly": {
        const dayOfMonth = recurring.dayOfMonth || 1;
        nextDate = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
        if (nextDate <= today) {
          nextDate = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            dayOfMonth
          );
        }
        break;
      }

      case "quarterly": {
        const dayOfMonth = recurring.dayOfMonth || 1;
        nextDate = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
        while (nextDate <= today) {
          nextDate.setMonth(nextDate.getMonth() + 3);
        }
        break;
      }

      case "yearly": {
        const month = startDate.getMonth();
        const dayOfMonth = recurring.dayOfMonth || startDate.getDate();
        nextDate = new Date(today.getFullYear(), month, dayOfMonth);
        if (nextDate <= today) {
          nextDate = new Date(today.getFullYear() + 1, month, dayOfMonth);
        }
        break;
      }
    }
  }

  // Check if end date has been reached
  if (recurring.endDate) {
    const endDate = new Date(recurring.endDate);
    if (nextDate > endDate) {
      return "Terminé";
    }
  }

  // Format date as "dd/mm/yyyy"
  const day = String(nextDate.getDate()).padStart(2, "0");
  const month = String(nextDate.getMonth() + 1).padStart(2, "0");
  const year = nextDate.getFullYear();

  return `${day}/${month}/${year}`;
}

export function getFrequencyLabel(
  frequency: RecurringTransaction["frequency"]
): string {
  const labels: Record<RecurringTransaction["frequency"], string> = {
    daily: "Quotidien",
    weekly: "Hebdomadaire",
    biweekly: "Bi-mensuel",
    monthly: "Mensuel",
    quarterly: "Trimestriel",
    yearly: "Annuel",
  };
  return labels[frequency];
}

export function getDayOfWeekName(dayOfWeek: number): string {
  const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  return days[dayOfWeek] || "Dim";
}
