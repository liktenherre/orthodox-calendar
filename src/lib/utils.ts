import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { fetch as expoFetch, FetchRequestInit } from "expo/fetch";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const customFetch = (url: string | URL, options?: FetchRequestInit) => {
  console.log({ url, options });
  const urlString = url instanceof URL ? url.toString() : url;
  return expoFetch(urlString, options);
};
