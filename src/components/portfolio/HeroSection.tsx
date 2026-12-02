import { ArrowDown, Download, Github, Linkedin } from "lucide-react";
import { cvDownload } from "@/lib/content";
import FloatingRunes from "./FloatingRunes";
import heroBackground from "@/assets/hero-background.jpg";
import profilePhoto from "@/assets/profile-web.webp";
import tarnishedArtwork from "@/assets/tarnished-wanderer-web.webp";

interface HeroSectionProps {
   isTarnished: boolean;
   onToggleTarnished: () => void;
   onCvDownload: () => void;
}

const socialLinks = [
   { label: "LinkedIn", href: "https://linkedin.com/in/DriraRayen", icon: Linkedin },
   { label: "GitHub", href: "https://github.com/DriraRayen", icon: Github },
];

const iconLinkClassName = "group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-elden-gold/50 bg-black/30 text-gold transition-colors hover:border-gold hover:bg-elden-gold/15 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-elden-dark";

const HeroSection = ({ isTarnished, onToggleTarnished, onCvDownload }: HeroSectionProps) => {

   const scrollToAbout = () => {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
   };

   return (
      <section
         id="hero"
         className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
         style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.75)), url(${heroBackground})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
         }}
      >
         {/* Overlay gradient */}
         <div className="absolute inset-0 bg-gradient-to-b from-elden-dark/60 via-transparent to-elden-dark" />
         <div className="hero-erdtree-glow pointer-events-none absolute inset-0" aria-hidden="true" />
         <FloatingRunes />
         <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <span className="gold-mote gold-mote-one" />
            <span className="gold-mote gold-mote-two" />
            <span className="gold-mote gold-mote-three" />
            <span className="gold-mote gold-mote-four" />
            <span className="gold-mote gold-mote-five" />
         </div>

         <div className="relative z-10 px-6 md:px-8 max-w-7xl mx-auto w-full">
            <div className="grid md:grid-cols-[1fr_1.2fr] gap-16 lg:gap-20 items-center">
               {/* Left side - Profile Image */}
               <div data-section-reveal className="flex justify-center md:justify-end order-2 md:order-1">
                  <div className="relative group w-full max-w-sm">
                     {/* Enhanced glow effect */}
                     <div className="absolute -inset-4 bg-elden-gold/10 rounded-2xl blur-3xl group-hover:bg-elden-gold/20 transition-all duration-700" />

                     {/* Subtle pulsing ring */}
                     <div
                        className="absolute inset-0 border border-elden-gold/20 rounded-xl animate-pulse"
                        style={{ animationDuration: "3s" }}
                     />

                     {/* Image container with enhanced border */}
                     <div className={`portrait-frame relative aspect-[4/5] w-full rounded-xl overflow-hidden border-2 border-elden-gold/50 shadow-2xl ${isTarnished ? "is-tarnished" : ""}`}>
                        {/* Profile Photo */}
                        <img
                           src={profilePhoto}
                           alt="Rayen Drira - Electronic Communication Systems Engineering Student"
                           className="portrait-photo absolute inset-0 h-full w-full object-cover object-center"
                           loading="eager"
                           fetchPriority="high"
                           onError={(e) => {
                              console.error("Failed to load profile image");
                              e.currentTarget.style.display = "none";
                           }}
                        />

                        {/* Supplied Tarnished artwork, revealed on click */}
                        <img
                           src={tarnishedArtwork}
                           alt=""
                           aria-hidden="true"
                           fetchPriority="low"
                           className="portrait-tarnished absolute inset-0 h-full w-full object-cover object-center"
                        />
                        <div className="portrait-awakening pointer-events-none absolute inset-0" aria-hidden="true" />

                        <button
                           type="button"
                           className="absolute inset-0 z-10 cursor-pointer bg-transparent"
                           onClick={onToggleTarnished}
                           aria-pressed={isTarnished}
                           aria-label={isTarnished ? "Return to profile portrait" : "Profile portrait"}
                        >
                           <span className="sr-only">{isTarnished ? "Return to profile portrait" : "Profile portrait"}</span>
                        </button>

                        {/* Enhanced corner accents */}
                        <div className="absolute top-3 left-3 w-10 h-10 border-t-2 border-l-2 border-elden-gold/70" />
                        <div className="absolute top-3 right-3 w-10 h-10 border-t-2 border-r-2 border-elden-gold/70" />
                        <div className="absolute bottom-3 left-3 w-10 h-10 border-b-2 border-l-2 border-elden-gold/70" />
                        <div className="absolute bottom-3 right-3 w-10 h-10 border-b-2 border-r-2 border-elden-gold/70" />

                        {/* Inner accent lines */}
                        <div className="absolute top-3 left-3 w-3 h-px bg-elden-gold/50" />
                        <div className="absolute top-3 left-3 w-px h-3 bg-elden-gold/50" />
                        <div className="absolute top-3 right-3 w-3 h-px bg-elden-gold/50" />
                        <div className="absolute top-3 right-3 w-px h-3 bg-elden-gold/50" />
                        <div className="absolute bottom-3 left-3 w-3 h-px bg-elden-gold/50" />
                        <div className="absolute bottom-3 left-3 w-px h-3 bg-elden-gold/50" />
                        <div className="absolute bottom-3 right-3 w-3 h-px bg-elden-gold/50" />
                        <div className="absolute bottom-3 right-3 w-px h-3 bg-elden-gold/50" />
                     </div>

                     {/* Refined floating particles */}
                     <div className="absolute -left-6 top-1/4 w-2 h-2 bg-elden-gold/30 rounded-full animate-float opacity-60" />
                     <div
                        className="absolute -right-6 top-2/3 w-1.5 h-1.5 bg-elden-gold-light/30 rounded-full animate-float opacity-60"
                        style={{ animationDelay: "1.5s" }}
                     />
                     <div
                        className="absolute -left-4 bottom-1/4 w-1 h-1 bg-elden-gold/30 rounded-full animate-float opacity-60"
                        style={{ animationDelay: "2.5s" }}
                     />
                  </div>
               </div>

               {/* Right side - Information */}
               <div
                  className="order-1 min-w-0 text-left md:order-2"
               >
                  {/* Name with enhanced styling */}
                  <h1 tabIndex={-1} className="font-cinzel text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gold tracking-wide leading-tight focus:outline-none">
                     <span className="whitespace-nowrap">RAYEN DRIRA</span>
                  </h1>

                  {/* Elegant divider */}
                  <div className="hero-divider flex items-center gap-4 mb-6">
                     <div className="h-px w-20 bg-gradient-to-r from-elden-gold/70 via-elden-gold/40 to-transparent" />
                     <div className="w-2 h-2 bg-elden-gold rounded-full shadow-lg shadow-elden-gold/50" />
                     <div className="h-px w-8 bg-elden-gold/20" />
                  </div>

                  {/* Professional title with better hierarchy */}
                  <p data-section-reveal className="mb-4 max-w-[32ch] font-garamond text-2xl font-semibold leading-snug text-gold-light md:text-3xl">
                     Electronic Communication Systems Engineering Student
                  </p>

                  {/* Subtitle */}
                  <p data-section-reveal className="mb-8 font-sans text-sm font-medium text-muted-foreground">
                     Hardware • Software • Innovation
                  </p>

                  {/* Description with better typography */}
                  <p data-section-reveal className="mb-10 max-w-[48ch] font-garamond text-xl leading-relaxed text-foreground">
                     Rising through every challenge, mastering every path I
                     take. GitGud!
                  </p>

                  {/* Enhanced CTA Button */}
                  <div data-section-reveal className="flex items-center gap-2 max-[359px]:gap-1 sm:gap-3">
                     <button
                        onClick={scrollToAbout}
                        className="group relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-sm border border-elden-gold/70 bg-black/30 px-4 py-4 font-cinzel shadow-[0_0_22px_rgba(218,165,32,0.12)] transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:bg-elden-gold/10 hover:shadow-[0_0_32px_rgba(218,165,32,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-elden-dark active:translate-y-0 max-[359px]:gap-1.5 max-[359px]:px-2 sm:gap-4 sm:px-10"
                        aria-label="Explore my portfolio"
                     >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent -translate-x-full transition-transform duration-1000 group-hover:translate-x-full" />
                        <span className="relative whitespace-nowrap text-xs font-semibold uppercase tracking-widest text-gold transition-colors group-hover:text-gold-light max-[359px]:tracking-wide sm:text-sm sm:tracking-[0.3em]">
                           Game Start
                        </span>
                        <ArrowDown className="relative h-5 w-5 text-gold transition-all duration-300 group-hover:translate-y-1 group-hover:text-gold-light max-[359px]:h-4 max-[359px]:w-4" />
                     </button>
                     {socialLinks.map(({ label, href, icon: Icon }) => (
                        <a
                           key={label}
                           href={href}
                           target="_blank"
                           rel="noopener noreferrer"
                           aria-label={label}
                           title={label}
                           className={iconLinkClassName}
                        >
                           <Icon className="h-5 w-5" aria-hidden="true" />
                        </a>
                     ))}
                     <a
                        {...cvDownload}
                        onClick={onCvDownload}
                        aria-label="Download my CV"
                        title="Download my CV"
                        className={iconLinkClassName}
                     >
                        <Download className="h-5 w-5 group-hover:animate-glow" aria-hidden="true" />
                     </a>
                  </div>
               </div>
            </div>
         </div>
      </section>
   );
};

export default HeroSection;
