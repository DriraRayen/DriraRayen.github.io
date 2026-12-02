import { useEffect, useState } from "react";
import loadingArtwork from "@/assets/loading-elden-ring-1600.webp";
import loadingArtworkDesktop from "@/assets/loading-elden-ring-1600.avif";
import loadingArtworkWide from "@/assets/loading-elden-ring-2400.avif";
import loadingArtworkMobile from "@/assets/loading-elden-ring-mobile.avif";

const LoadingScreen = () => {
   const [isExiting, setIsExiting] = useState(false);
   const [isVisible, setIsVisible] = useState(true);

   useEffect(() => {
      const exitTimer = window.setTimeout(() => setIsExiting(true), 250);
      const removeTimer = window.setTimeout(() => setIsVisible(false), 600);

      return () => {
         window.clearTimeout(exitTimer);
         window.clearTimeout(removeTimer);
      };
   }, []);

   if (!isVisible) return null;

   return (
      <div
         aria-hidden="true"
         className={`pointer-events-none fixed inset-0 z-[9999] overflow-hidden bg-[#050908] transition-opacity duration-300 motion-reduce:hidden ${
            isExiting ? "opacity-0" : "opacity-100"
         }`}
      >
         {/* Official Elden Ring gallery screenshot. https://www.eldenring.jp/resources/images/movieandimages/screenshot/4k/65.jpg */}
         <picture>
            <source media="(max-width: 639px) and (orientation: portrait)" type="image/avif" srcSet={loadingArtworkMobile} />
            <source type="image/avif" srcSet={`${loadingArtworkDesktop} 1600w, ${loadingArtworkWide} 2400w`} sizes="100vw" />
            <img
               src={loadingArtwork}
               alt=""
               fetchPriority="high"
               className="absolute inset-0 h-full w-full object-cover object-[53%_center] sm:object-center"
            />
         </picture>
         <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_42%,rgba(5,7,4,0.15)_61%,rgba(5,7,4,0.94)_100%)]" />
         <div
            className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(218,165,32,0.48),rgba(218,165,32,0.12)_24%,transparent_68%)] transition-opacity duration-700 ${
               isExiting ? "opacity-100" : "opacity-0"
            }`}
         />

         <div className="relative flex min-h-full items-end justify-center px-6 pb-16 sm:pb-20">
            <div
               className={`w-full max-w-xl text-center transition-all duration-700 ${
                  isExiting ? "translate-y-8 opacity-0" : "translate-y-0 opacity-100"
               }`}
            >
               <p className="mb-3 font-cinzel text-[10px] uppercase tracking-[0.45em] text-elden-gold/75 sm:text-xs">
                  The Tarnished&apos;s Chronicle
               </p>
               <p className="font-cinzel text-2xl font-bold uppercase tracking-[0.18em] text-gold drop-shadow-[0_0_18px_rgba(218,165,32,0.65)] sm:text-4xl">
                  Lands Between
               </p>
            </div>
         </div>

         <div
            className={`pointer-events-none absolute inset-0 border-[0.5rem] border-elden-gold/0 transition-all duration-1000 ${
               isExiting ? "border-elden-gold/30 scale-105 opacity-0" : "opacity-100"
            }`}
         />
      </div>
   );
};

export default LoadingScreen;
