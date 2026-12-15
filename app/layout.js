import Navbar from "@/components/Navbar";
import { FloatingAdminControl } from "@/components/admin/floating-admin-control";
import { hasAdminSession } from "@/lib/admin-session";
import { Bebas_Neue, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const bebas = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "CaseMind | Solve the Case",
  description:
    "An immersive murder mystery investigation. Examine evidence, interrogate suspects with AI, connect the clues, and uncover the truth.",
};

export const viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default async function RootLayout({ children }) {
  const adminAuthenticated = await hasAdminSession();

  return (
    <html
      lang="en"
      className={`${bebas.variable} ${inter.variable} ${plexMono.variable} h-full bg-background antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <noscript>
          <style>{`[data-reveal]{--reveal-p:1;opacity:1!important;translate:none!important;scale:1!important;transform:none!important;}`}</style>
        </noscript>
        <Navbar />
        {children}
        <FloatingAdminControl
          key={adminAuthenticated ? "admin-auth" : "admin-anon"}
          initialAuthenticated={adminAuthenticated}
        />
      </body>
    </html>
  );
}
