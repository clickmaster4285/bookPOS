import { addToStorage, generateId, STORAGE_KEYS } from "./storage";
import type { ActivityLog } from "./seedData";

export function logActivity(
  action: string,
  module: ActivityLog["module"],
  details: string,
  userName: string = "System",
  userId?: number
): void {
  const log: ActivityLog = {
    id: generateId(),
    userId,
    userName,
    action,
    module,
    details,
    timestamp: new Date().toISOString(),
  };
  addToStorage(STORAGE_KEYS.ACTIVITY_LOG, log);
}
