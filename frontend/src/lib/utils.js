import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
   return twMerge(clsx(inputs));
}

// Image URL helper - gets full URL for uploaded images
export const getImageUrl = (path) => {
  if (!path) return null;
  // If it's already a full URL, return as is
  if (path.startsWith('http')) return path;
  // Otherwise, prepend API URL
  const API_URL = import.meta.env.VITE_BACKEND_URL;
  return `${API_URL}/${path}`;
};
