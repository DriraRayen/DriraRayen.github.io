import {
   Calendar,
   Briefcase,
   GraduationCap,
   Trophy,
   Users,
   Palette,
   Flag,
   ChevronLeft,
   ChevronRight,
   Shield,
   Brain,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import {
   loadGalleryImages,
   filterImagesByEvent,
   type GalleryImage,
} from "@/lib/galleryLoader";
import { timelineEvents as contentTimelineEvents } from "@/lib/content";
import TimelinePhotoViewer from "./TimelinePhotoViewer";

const timelineIcons = { Calendar, Briefcase, GraduationCap, Trophy, Users, Palette, Flag };
const topicLabels = { security: "Security", ai: "AI" };
const timelineTabs = [
   { id: "all", label: "All Events", icon: Calendar },
   { id: "security", label: topicLabels.security, icon: Shield },
   { id: "ai", label: topicLabels.ai, icon: Brain },
   { id: "ieee", label: "IEEE Events", icon: Trophy },
] as const;
const eventDateFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });

const TimelineSection = () => {
   const [activeTab, setActiveTab] = useState("all");
   const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
   const [activeImageIndexes, setActiveImageIndexes] = useState<Record<string, number>>({});
   const eventList = useRef<HTMLDivElement>(null);
   useEffect(() => {
      const loadImages = async () => {
         try {
            const images = await loadGalleryImages();
            setGalleryImages(images);
         } catch (error) {
            console.error("Failed to load gallery images:", error);
         }
      };
      loadImages();
   }, []);

   useEffect(() => {
      const list = eventList.current;
      if (!list || !("IntersectionObserver" in window)) return;

      const observer = new IntersectionObserver((entries) => {
         const entering = entries.filter((entry) => entry.intersectionRatio >= 0.15);
         entering.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

         entering.forEach(({ target }, index) => {
            (target as HTMLElement).style.setProperty("--timeline-entry-delay", `${Math.min(index, 3) * 170}ms`);
            target.classList.add("timeline-entry-visible");
            observer.unobserve(target);
         });
      }, { threshold: 0.15 });

      list.querySelectorAll(".timeline-entry").forEach((entry) => observer.observe(entry));
      return () => observer.disconnect();
   }, [activeTab]);

   // Map event keys to timeline events
   const timelineEvents = contentTimelineEvents.map((event) => ({
      ...event,
      icon: timelineIcons[event.icon as keyof typeof timelineIcons] ?? Calendar,
      category: event.category ?? (/ieee/i.test(event.title) || event.details.some((detail) => /ieee/i.test(detail)) ? "ieee" : "other"),
   }));
   const visibleTimelineEvents = timelineEvents.filter((event) =>
      activeTab === "all" || event.category === activeTab || event.topics?.some((topic) => topic === activeTab)
   );

   return (
      <section
         id="timeline"
         className="relative py-32 px-6 md:px-8 lg:px-16"
      >
         <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="relative z-10 mx-auto max-w-7xl">
            {/* Section title */}
            <div className="text-center mb-20 animate-fadeIn">
               <h2 className="font-cinzel text-4xl md:text-5xl font-bold text-gold mb-6 tracking-wide">
                  Events Timeline
               </h2>
               <div className="grace-divider flex items-center justify-center gap-4 mb-4">
                  <div className="h-px w-20 bg-gradient-to-r from-transparent via-elden-gold/70 to-elden-gold/40" />
                  <div className="w-2 h-2 bg-elden-gold rounded-full shadow-lg shadow-elden-gold/50" />
                  <div className="h-px w-20 bg-gradient-to-l from-transparent via-elden-gold/70 to-elden-gold/40" />
               </div>
               <p className="section-intro">
                  Competitions, conferences, and workshops
               </p>
            </div>

            <div className="flex justify-center mb-12">
               <Tabs.List
                  className="grid grid-cols-2 gap-1 rounded-xl border-2 border-elden-gold/30 bg-elden-dark-light/60 p-2 shadow-lg shadow-elden-gold/10 sm:inline-flex sm:gap-2"
                  aria-label="Filter events timeline"
               >
                  {timelineTabs.map((tab) => {
                     const Icon = tab.icon;
                     const isActive = activeTab === tab.id;
                     return (
                        <Tabs.Trigger
                           key={tab.id}
                           type="button"
                           value={tab.id}
                           className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border px-2 py-2 font-cinzel text-xs tracking-wide transition-colors focus-visible:outline-gold sm:px-5 sm:py-3 sm:text-base ${
                              isActive
                                 ? "border-gold bg-elden-gold/20 text-gold shadow-lg shadow-elden-gold/30"
                                 : "border-transparent text-muted-foreground hover:border-elden-gold/40 hover:text-gold-light"
                           }`}
                        >
                           <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />
                           {tab.label}
                        </Tabs.Trigger>
                     );
                  })}
               </Tabs.List>
            </div>

            {/* Timeline - Vertical Design */}
            <Tabs.Content value={activeTab} className="relative mr-auto max-w-7xl">
               {/* Vertical line on left */}
               <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-elden-gold/40 via-elden-gold/60 to-elden-gold/40 md:left-1/2" />

               {/* Timeline events */}
               <div ref={eventList} key={activeTab} className="space-y-8 md:space-y-12">
                  {visibleTimelineEvents.length === 0 && (
                     <p className="pl-6 text-center text-lg text-muted-foreground">No events in this category yet.</p>
                  )}
                  {visibleTimelineEvents.map((event) => {
                     const Icon = event.icon;
                     const isSecurityEvent = event.topics?.includes("security");
                     // Dynamically filter images for this event
                     const eventImages = filterImagesByEvent(
                        galleryImages,
                        event.eventKey
                     );
                     const activeImageIndex =
                        (activeImageIndexes[event.eventKey] ?? 0) % Math.max(eventImages.length, 1);
                     const visibleImages = eventImages.slice(0, 2).map((_, offset) =>
                        eventImages[(activeImageIndex + offset) % eventImages.length]
                     );
                     return (
                        <div
                           key={event.eventKey}
                           className="timeline-entry group relative pl-8 sm:pl-12 md:grid md:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] md:gap-6 md:pl-0"
                        >
                           {/* Timeline dot */}
                           <div className="absolute left-0 top-6 -translate-x-1/2 sm:top-8 md:left-1/2">
                              <div className="relative">
                                 {/* Pulsing ring */}
                                 <div className="timeline-entry-ring absolute inset-0 rounded-full bg-elden-gold/40 opacity-0" />
                                 {/* Solid dot */}
                                 <div className="relative w-4 h-4 sm:w-6 sm:h-6 bg-elden-gold rounded-full border-2 sm:border-4 border-elden-dark shadow-lg shadow-elden-gold/50" />
                              </div>
                           </div>

                           {/* Photo scroll */}
                           {eventImages.length > 0 && (
                              <div className="timeline-entry-photos relative hidden md:col-start-3 md:row-start-1 md:block">
                                 <div className={`grid gap-2 ${visibleImages.length === 2 ? "grid-cols-2" : "max-w-sm"}`}>
                                 {visibleImages.map((image, imageIndex) => (
                                    <figure key={`${event.eventKey}-${imageIndex}`} className="border border-elden-gold/40 bg-elden-dark p-1 shadow-[0_0_16px_rgba(218,165,32,0.16)]">
                                       <img
                                          src={image.src}
                                          alt={image.isLogo ? `${event.title} logo` : `${event.title} - Photo ${imageIndex + 1}`}
                                          loading="lazy"
                                          decoding="async"
                                          className={`aspect-[4/3] w-full ${image.isLogo ? "object-contain p-3" : "object-cover"}`}
                                       />
                                    </figure>
                                 ))}
                                 </div>
                                 {eventImages.length > 2 && (
                                    <>
                                       <button
                                          type="button"
                                          aria-label={`Previous ${event.title} photo`}
                                          onClick={() =>
                                             setActiveImageIndexes((indexes) => ({
                                                ...indexes,
                                                [event.eventKey]:
                                                   (activeImageIndex - 1 + eventImages.length) %
                                                   eventImages.length,
                                             }))
                                          }
                                          className="absolute -left-3 top-1/2 z-10 flex h-5 w-5 -translate-y-1/2 items-center justify-center border border-elden-gold/60 bg-elden-dark text-elden-gold transition-colors hover:bg-elden-gold hover:text-elden-dark"
                                       >
                                          <ChevronLeft className="h-3 w-3" />
                                       </button>
                                       <button
                                          type="button"
                                          aria-label={`Next ${event.title} photo`}
                                          onClick={() =>
                                             setActiveImageIndexes((indexes) => ({
                                                ...indexes,
                                                [event.eventKey]:
                                                   (activeImageIndex + 1) % eventImages.length,
                                             }))
                                          }
                                          className="absolute -right-3 top-1/2 z-10 flex h-5 w-5 -translate-y-1/2 items-center justify-center border border-elden-gold/60 bg-elden-dark text-elden-gold transition-colors hover:bg-elden-gold hover:text-elden-dark"
                                       >
                                          <ChevronRight className="h-3 w-3" />
                                       </button>
                                    </>
                                 )}
                              </div>
                           )}

                           {/* Event card */}
                           <div className="relative group md:col-start-1 md:row-start-1">
                              {/* Glow effect */}
                              <div className="absolute -inset-2 bg-elden-gold/5 rounded-xl blur-xl group-hover:bg-elden-gold/10 transition-all duration-500" />

                              <div className="timeline-entry-card relative border border-elden-gold/40 bg-elden-dark-light/60 p-4 transition-all duration-300 hover:border-elden-gold/60 sm:p-6 md:p-8">
                                 {/* Corner accents */}
                                 <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-elden-gold/50" />
                                 <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-elden-gold/50" />

                                 {/* Header with icon and year */}
                                 <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
                                    <div className="flex items-start gap-3 sm:gap-4 flex-1">
                                       <div className="flex-shrink-0 p-2 sm:p-3 bg-elden-dark rounded-lg border-2 border-gold/60 group-hover:border-gold group-hover:shadow-lg group-hover:shadow-gold/30 transition-all duration-300">
                                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gold" />
                                       </div>
                                       <div className="flex-1 min-w-0">
                                          {(event.category === "ieee" || isSecurityEvent) && (
                                             <div className="mb-1 flex flex-wrap items-center gap-2 font-garamond text-xs uppercase tracking-[0.2em] text-elden-gold/70">
                                                {event.category === "ieee" && <span>IEEE event</span>}
                                                {isSecurityEvent && (
                                                   <span className="rounded border border-gold/40 bg-elden-gold/15 px-2 py-0.5 font-semibold text-gold-light">
                                                      {topicLabels.security}
                                                   </span>
                                                )}
                                             </div>
                                          )}
                                          <h3 className="font-cinzel text-xl sm:text-2xl md:text-3xl font-bold text-gold mb-1 group-hover:text-gold-light transition-colors">
                                             {event.title}
                                          </h3>
                                          {event.team && (
                                             <p className="font-garamond text-xs sm:text-sm text-gold/70 mb-2 italic">
                                                {event.team}
                                             </p>
                                          )}
                                          {event.result && <p className="mb-1 font-garamond text-lg font-semibold text-gold-light">{event.result}</p>}
                                          <p className="font-garamond text-lg leading-snug text-muted-foreground">
                                             {event.description}
                                          </p>
                                       </div>
                                    </div>
                                    <div className="flex-shrink-0 self-start">
                                       <span className="inline-block border border-elden-gold/50 px-3 py-1.5 font-cinzel text-sm font-bold text-gold sm:py-2">
                                          {event.date ? <time dateTime={event.date}>{eventDateFormat.format(new Date(event.date))}</time> : event.year}
                                       </span>
                                    </div>
                                 </div>

                                 {/* Event details */}
                                 <div className="mt-4 flex flex-col flex-wrap items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                       {event.details.map((detail, i) => (
                                          <span
                                             key={i}
                                             className="rounded-md border border-elden-gold/30 bg-elden-dark/60 px-2.5 py-1 font-sans text-xs text-gold-light hover:border-elden-gold/60 sm:px-3 sm:py-1.5"
                                          >
                                             {detail}
                                          </span>
                                       ))}
                                    </div>

                                 </div>
                              </div>
                           </div>
                           {eventImages.length > 0 && <TimelinePhotoViewer title={event.title} photos={eventImages} />}
                        </div>
                     );
                  })}
               </div>
            </Tabs.Content>
         </Tabs.Root>
      </section>
   );
};

export default TimelineSection;
