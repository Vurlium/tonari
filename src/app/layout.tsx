import {
  Inter,
  Jost,
  Zen_Kaku_Gothic_New as ZenKaku,
  Zen_Old_Mincho as ZenMincho,
} from "next/font/google";
import "@/styles/globals.css";
import { AppProvider } from "@/providers/app-provider";
import { APP_NAME, DEFAULT_SKIN } from "@/lib/config";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-en",
  display: "swap",
});

/**
 * Brand voice: a Futura-lineage geometric sans, the Latin face Japanese
 * graphic design reaches for. Used only for the wordmark and tracked caps,
 * never body copy — geometric sans is beautiful in short bursts and tiring
 * in paragraphs, which is what Inter stays for.
 */
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-brand",
  display: "swap",
});

const zenKaku = ZenKaku({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ja",
  display: "swap",
});

const zenMincho = ZenMincho({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  title: APP_NAME,
  description: "通じる英語から、自然な英語へ。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ja"
      suppressHydrationWarning
      data-skin={DEFAULT_SKIN}
      className={`${inter.variable} ${jost.variable} ${zenKaku.variable} ${zenMincho.variable}`}
    >
      <body className="font-sans">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}