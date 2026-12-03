import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";

const dana = localFont({
  src: [
    {
      path: "../public/font/DanaFaNum-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/font/DanaFaNum-DemiBold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-dana",
  display: "swap",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa-ir" dir="rtl" className={dana.className}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" richColors theme="light" />
      </body>
    </html>
  );
}
