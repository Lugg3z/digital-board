import "./globals.css"
import {Share_Tech} from "next/font/google"
import {ThemeProvider} from "@/components/themeprovider"
import {ReactNode} from "react";

const shareTech = Share_Tech({
    weight: "400",
    subsets: ["latin"],
    display: "swap",
})

export default function RootLayout({children}: { children: ReactNode }) {
    return (
        <html lang="en" className={shareTech.className} suppressHydrationWarning>
        <body>
        <ThemeProvider attribute="class" defaultTheme="light">
            {children}
        </ThemeProvider>
        </body>
        </html>
    )
}