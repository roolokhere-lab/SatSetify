import { useEffect, useRef } from "react";

interface AdSenseSlotProps {
  slotId: string;
  format?: "auto" | "fluid" | "rectangle";
  className?: string;
}

/**
 * Komponen untuk menampilkan iklan Google AdSense.
 * Dilengkapi pengecekan width elemen dan ResizeObserver untuk mencegah
 * error 'adsbygoogle.push() error: No slot size for availableWidth=0'.
 */
export default function AdSenseSlot({ slotId, format = "auto", className = "" }: AdSenseSlotProps) {
  const publisherId = import.meta.env.VITE_ADSENSE_PUBLISHER_ID;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!publisherId) return;
    if (pushedRef.current) return;

    const tryPushAd = () => {
      if (pushedRef.current) return true;
      if (!containerRef.current || !insRef.current) return false;

      // Cek apakah lebar kontainer sudah terhitung (> 0) oleh browser
      const width = containerRef.current.clientWidth || containerRef.current.offsetWidth;
      if (width <= 0) {
        return false;
      }

      // Cek apakah slot iklan ini sudah pernah diproses oleh Google AdSense
      if (insRef.current.getAttribute("data-adsbygoogle-status")) {
        pushedRef.current = true;
        return true;
      }

      try {
        if (typeof window !== "undefined") {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          pushedRef.current = true;
          return true;
        }
      } catch (e: any) {
        // Redam error availableWidth=0 dan error adblocker agar tidak mencemari console
        const errMsg = e?.message || String(e);
        if (!errMsg.includes("availableWidth=0") && !errMsg.includes("already have ads")) {
          console.warn("Notice: AdSense could not initialize:", e);
        }
      }
      return false;
    };

    // Percobaan inisialisasi awal
    if (tryPushAd()) return;

    // Pantau perubahan ukuran kontainer dengan ResizeObserver jika lebar awal masih 0
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            if (tryPushAd() && resizeObserver) {
              resizeObserver.disconnect();
            }
          }
        }
      });
      resizeObserver.observe(containerRef.current);
    }

    // Fallback timer jika ResizeObserver tertunda
    const timer = setTimeout(() => {
      tryPushAd();
    }, 1200);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      clearTimeout(timer);
    };
  }, [publisherId, slotId]);

  if (!publisherId) {
    return (
      <div className="p-4 bg-slate-900/40 border border-dashed border-slate-700 rounded-xl text-center">
        <p className="text-[10px] text-slate-500 font-mono italic">
          Iklan akan muncul di sini setelah Publisher ID dikonfigurasi.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`w-full min-w-[280px] overflow-hidden flex justify-center ${className}`}>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block", minWidth: "250px" }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
