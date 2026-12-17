import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "TokenTrim — cut your LLM bill",
  description: "Free LLM cost optimizer by Meterline. Describe your workload, see what you'd save with cheaper models, caching, batch and routing.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
