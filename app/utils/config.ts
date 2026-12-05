// app/utils/config.ts
import axios from "axios";

export const baseurl =
  process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL;

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

export function getWsBase() {
  const url = new URL(WS_URL);
  if (process.env.NODE_ENV === "production") {
    url.protocol = "wss:";
  }

  return url.origin;
}

export const mapApiKey = process.env.NEXT_PUBLIC_MAP_API_KEY;

export const api = axios.create({
  baseURL: baseurl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const convertToEnglishDigits = (input: string | number): string => {
  if (input === null || input === undefined) return "";

  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  return (
    input
      .toString()
      // جایگزینی اعداد فارسی با معادل انگلیسی
      .replace(/[۰-۹]/g, (d) => persianDigits.indexOf(d).toString())
      // جایگزینی اعداد عربی با معادل انگلیسی
      .replace(/[٠-٩]/g, (d) => arabicDigits.indexOf(d).toString())
  );
};

export const authHeaders = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});
