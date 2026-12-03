import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import LoadingScreen from "@/components/portfolio/LoadingScreen";
import { soundEffects, SOUND_EFFECTS_ENABLED } from "@/lib/soundEffects";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const legacyPageLinks = {
   "/menu": "/",
   "/about": "/#about",
   "/projects": "/#projects",
   "/skills": "/#skills",
   "/gallery": "/#timeline",
   "/certificates": "/#certificates",
   "/timeline": "/#timeline",
   "/contact": "/#contact",
   "/internships": "/#internships",
   "/ieee-gallery": "/#ieee-gallery",
};

const RouteScroll = () => {
   const { pathname, hash } = useLocation();

   useEffect(() => {
      const target = hash && document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
   }, [pathname, hash]);

   return null;
};

const App = () => {
   useEffect(() => {
      if (!SOUND_EFFECTS_ENABLED) return;

      const handleGlobalClick = (event: MouseEvent) => {
         const target = event.target as HTMLElement | null;
         if (!target) return;
         const interactive = target.closest(
            'button, a, input[type="submit"], input[type="button"], [role="button"], [role="tab"], summary'
         );
         if (interactive) {
            soundEffects.playClick();
         }
      };

      document.addEventListener("click", handleGlobalClick, { capture: true });
      return () => {
         document.removeEventListener("click", handleGlobalClick, { capture: true });
      };
   }, []);

   return (
      <QueryClientProvider client={queryClient}>
         <TooltipProvider>
            <LoadingScreen />
            <Toaster />
            <Sonner />
            <BrowserRouter>
               <RouteScroll />
               <Routes>
                  <Route path="/" element={<Index />} />
                  {Object.entries(legacyPageLinks).map(([path, destination]) => (
                     <Route key={path} path={path} element={<Navigate to={destination} replace />} />
                  ))}
                  <Route path="*" element={<NotFound />} />
               </Routes>
            </BrowserRouter>
         </TooltipProvider>
      </QueryClientProvider>
   );
};

export default App;
