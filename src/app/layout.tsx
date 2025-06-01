import "./globals.css"
import { Share_Tech } from "next/font/google"
import { ThemeProvider } from "@/components/themeprovider"

const shareTech = Share_Tech({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={shareTech.className} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}