import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";

/**
 * AdSenseManager
 * Memuat script Google AdSense secara dinamis hanya jika user sudah login.
 * Menghindari beban loading script untuk pengunjung yang belum terautentikasi.
 */
export default function AdSenseManager() {
  const publisherId = import.meta.env.VITE_ADSENSE_PUBLISHER_ID;

  useEffect(() => {
    if (!publisherId) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User login, cek apakah script sudah ada
        const scriptId = "adsense-dynamic-script";
        if (!document.getElementById(scriptId)) {
          console.log("[AdSense] User authenticated, initializing dynamic script...");
          
          const script = document.createElement("script");
          script.id = scriptId;
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`;
          script.async = true;
          script.crossOrigin = "anonymous";
          
          document.head.appendChild(script);
        }
      }
    });

    return () => unsubscribe();
  }, [publisherId]);

  return null; // Komponen ini tidak me-render UI
}
