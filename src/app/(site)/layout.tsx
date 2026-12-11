import type { Metadata, Viewport } from "next";
import { person } from "@/data/site";
import "@/styles/site.css";
import "@/styles/footer.css";
import "@/styles/type.css";

export const metadata: Metadata = {
  // link previews need absolute image URLs
  metadataBase: new URL("https://ashekrabbani.vercel.app"),
  title: `${person.name} — Freelance Web & App Developer`,
  description: person.description,
  openGraph: { type: "profile", title: `${person.name} — Freelance Web & App Developer`, description: person.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#EEEAE6" };

// before the first paint: the saved light/dark choice, and a lighter build for modest devices
const early = `try{if(localStorage.getItem('ashek-mode')==='dark'){document.documentElement.dataset.mode='dark'}}catch(e){}
(function(){var n=navigator,d=document.documentElement,m=n.deviceMemory,c=n.hardwareConcurrency,cn=n.connection||{},et=cn.effectiveType||'',
slow=!!cn.saveData||/2g/.test(et)||et==='3g',coarse=!!(window.matchMedia&&matchMedia('(hover: none), (pointer: coarse)').matches),
weak=slow||(m!==undefined&&m<=4)||(c!==undefined&&c<=4);if(weak)d.classList.add('lite');window.__weak=weak;window.__modest=weak||coarse;window.__slowNet=slow;})();`;

// whatever happens to the scripts, the page is always shown after 10 seconds
const failsafe = `(function(){var shown=function(){try{document.body.classList.add('ready');var l=document.getElementById('loader');if(l)l.remove();}catch(e){}};
var net=function(){if(!document.body||!document.body.classList.contains('ready')){shown();try{dispatchEvent(new Event('intro:ready'));}catch(e){}}};
setTimeout(net,10000);addEventListener('error',function(){setTimeout(net,500);});})();`;

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: early }} />
        <link rel="preload" href="/fonts/onest-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: failsafe }} />
        {children}
      </body>
    </html>
  );
}
