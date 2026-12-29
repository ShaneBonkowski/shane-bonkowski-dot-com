// NOTE: to self, cannot make this "use client", since it will break metadata export.
// Do NOT use "use client"

import "@/src/styles/globals.css";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import CookieAgreement from "@/src/components/CookieAgreement";
import GameZoomLock from "@/src/components/GameZoomLock";
import PageVisitTracker from "@/src/components/PageVisitTracker";
import PointerInputProvider from "@/src/components/PointerInputProvider";
import Script from "next/script";
import Head from "next/head";

// NOTE: Need to keep metadata, since the <meta> tags are not supported with app router
export const metadata = {
  title: "Shanes Games",
  description: "Games, art, writing, and more by Shane Bonkowski.",
  openGraph: {
    title: "Shanes Games",
    description: "Games, art, writing, and more by Shane Bonkowski.",
    url: "https://shanebonkowski.com",
    images: [
      {
        // Open graph needs absolute url!
        url: "https://shanebonkowski.com/webps/mars-logo-large.webp",
        alt: "Shanes Games Logo",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@ShaneBonkowski",
    title: "Shanes Games",
    description: "Games, art, writing, and more by Shane Bonkowski.",
    image: `https://shanebonkowski.com/webps/mars-logo-large.webp`,
    imageAlt: "Shanes Games Logo",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Before React starts, the viewport script sets --app-vh and --app-vw
    // on <html> and adds the game-page-active class on game pages. These
    // changes cause the HTML to differ from what React expects during
    // hydration. Since this is intentional, suppress hydration warnings
    // on <html> only. Child elements are still checked for mismatches.
    <html
      lang="en"
      // Add the dark class to the html so we can toggle light and dark mode
      className="dark"
      data-touch-input=""
      suppressHydrationWarning
    >
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      {/* Add components to the body of the website */}
      <body className="flex flex-col min-h-screen" id="website-body">
        {/* Set --app-vh and --app-vw before React starts so the layout fits the
            visible screen. Update them when the phone rotates or the browser
            toolbar changes size. On game pages, apply the touch and scroll
            rules immediately so they work even while the game is loading. */}
        <Script
          id="viewport-height"
          strategy="beforeInteractive"
          // eslint-disable-next-line no-restricted-syntax -- This script contains only code we wrote. No user input is inserted.
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                if (window.location.pathname.startsWith('/games')) {
                  document.documentElement.classList.add('game-page-active');
                }

                const setViewportBounds = () => {
                  const visualViewport = window.visualViewport;
                  const viewportHeight =
                    visualViewport?.height ||
                    window.innerHeight ||
                    document.documentElement.clientHeight ||
                    0;
                  const viewportWidth =
                    visualViewport?.width ||
                    window.innerWidth ||
                    document.documentElement.clientWidth ||
                    0;

                  document.documentElement.style.setProperty(
                    '--app-vh',
                    viewportHeight + 'px'
                  );
                  document.documentElement.style.setProperty(
                    '--app-vw',
                    viewportWidth + 'px'
                  );
                };

                setViewportBounds();
                window.visualViewport?.addEventListener('resize', setViewportBounds, {
                  passive: true,
                });
                window.addEventListener('resize', setViewportBounds, { passive: true });
                window.addEventListener('orientationchange', setViewportBounds, {
                  passive: true,
                });
              })();
            `,
          }}
        />
        {/* Load Google Analytics and give it the current path so the first
            page view is attributed to the page the visitor opened. */}
        <Script
          strategy="beforeInteractive"
          src={`https://www.googletagmanager.com/gtag/js?id=G-ZM9N1BE5ET`}
        />
        <Script
          id="google-analytics"
          strategy="beforeInteractive"
          // eslint-disable-next-line no-restricted-syntax -- The browser passes the path to gtag as data. We never insert it into the script text.
          dangerouslySetInnerHTML={{
            __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', 'G-ZM9N1BE5ET', {
                    page_path: window.location.pathname,
                  });
                `,
          }}
        />
        <PointerInputProvider>
          <GameZoomLock />
          <PageVisitTracker />
          <Header />
          <main
            className="flex flex-col flex-grow relative"
            id="website-main-content"
          >
            {children}
          </main>
          <CookieAgreement />
          <Footer />
        </PointerInputProvider>
      </body>
    </html>
  );
}
