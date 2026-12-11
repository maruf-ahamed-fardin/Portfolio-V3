import type { Metadata, Viewport } from "next";
import "@/styles/footer.css";
import "@/styles/room-shared.css";
import "@/styles/type.css";

// link previews need absolute image URLs
export const metadata: Metadata = { metadataBase: new URL("https://ashekrabbani.vercel.app"), twitter: { card: "summary_large_image" } };

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#E8E4E0" };

// inside the home page's doors the room runs embedded; and it follows the saved light/dark choice
const early = `if(/[?&]embed(=|&|$)/.test(location.search))document.documentElement.classList.add('embed');try{if(localStorage.getItem('ashek-mode')==='dark')document.documentElement.dataset.mode='dark'}catch(e){}`;

export default function RoomLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <link rel="preload" href="/fonts/onest-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
