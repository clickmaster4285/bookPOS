import { addToStorage, generateId, STORAGE_KEYS } from "./storage";

export function logActivity(
   action,
   module,
   details,
   userName = "System",
   userId
) {
   const log = {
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
