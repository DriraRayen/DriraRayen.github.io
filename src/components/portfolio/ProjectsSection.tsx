import { useRef, useState, type KeyboardEvent } from "react";
import {
   ArrowDown, Brain, CalendarDays, CircuitBoard, Film, Filter, HeartPulse, Lock,
   MessageSquare, Network, ShoppingCart,
} from "lucide-react";
import FeaturedProject from "./FeaturedProject";
import { projectItems } from "@/lib/content";
import { soundEffects, SOUND_EFFECTS_ENABLED } from "@/lib/soundEffects";

const projectIcons = {
   Brain, CalendarDays, CircuitBoard, Film, Filter, HeartPulse, Lock,
   MessageSquare, Network, ShoppingCart,
};
const getIcon = (icon: string) => projectIcons[icon as keyof typeof projectIcons] ?? Network;

const ProjectsSection = () => {
   const [selection, setSelection] = useState<number | null>(null);
   const showcase = useRef<HTMLDivElement>(null);
   const inventory = useRef<HTMLUListElement>(null);
   const selectedProject = selection ?? 0;
   const project = projectItems[selectedProject];

   const selectProject = (index: number, action: "pointer" | "keyboard" | "browse") => {
      if (index !== selection) {
         if (action === "browse" || !SOUND_EFFECTS_ENABLED) soundEffects.playProjectSelect();
         setSelection(index);
      }
      if (action !== "browse" && showcase.current && showcase.current.getBoundingClientRect().top < 64) {
         showcase.current.scrollIntoView({
            block: "start",
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
         });
      }
      if (action === "keyboard") {
         requestAnimationFrame(() => {
            const preview = showcase.current?.querySelector<HTMLElement>("button, a") ??
               showcase.current?.querySelector<HTMLElement>("h3");
            preview?.focus({ preventScroll: true });
         });
      }
   };

   const moveInventoryFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (!event.key.startsWith("Arrow") || event.altKey || event.ctrlKey || event.metaKey || !inventory.current) return;

      const columns = getComputedStyle(inventory.current).gridTemplateColumns.trim().split(/\s+/).length;
      const rowStart = index - (index % columns);
      const lastIndex = projectItems.length - 1;
      const rowEnd = Math.min(rowStart + columns - 1, lastIndex);
      const destination = {
         ArrowLeft: Math.max(index - 1, rowStart),
         ArrowRight: Math.min(index + 1, rowEnd),
         ArrowUp: rowStart === 0 ? index : index - columns,
         ArrowDown: rowStart + columns > lastIndex ? index : Math.min(index + columns, lastIndex),
      }[event.key];
      if (destination === undefined) return;

      event.preventDefault();
      if (destination === index) return;
      selectProject(destination, "browse");
      const tile = inventory.current.querySelectorAll("button")[destination];
      if (!tile) return;
      tile.focus({ preventScroll: true });
      const bounds = tile.getBoundingClientRect();
      if (bounds.top < 80 || bounds.bottom > window.innerHeight) {
         tile.scrollIntoView({ block: "center", behavior: "instant" });
      }
   };

   if (!project) return null;

   return (
      <section id="projects" className="section-surface relative px-4 py-20 md:px-8 lg:px-16">
         <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-elden-gold/25 pb-5 sm:mb-10">
               <h2 className="font-cinzel text-4xl font-bold tracking-wide text-gold md:text-5xl">Projects</h2>
               {projectItems.length > 1 && (
                  <a className="inline-flex min-h-11 items-center gap-2 font-garamond text-base text-gold-light hover:text-gold" href="#project-inventory">
                     Select a project <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
               )}
            </div>

            <div data-section-reveal ref={showcase} id="project-showcase" className="scroll-mt-24">
               <p className="sr-only" role="status">{project.title} selected</p>
               <FeaturedProject key={project.title} project={project} icon={getIcon(project.icon)} highlightSelection={selection !== null} />
            </div>

            {projectItems.length > 1 && (
               <div id="project-inventory" className="mt-10 scroll-mt-24">
                  <h3 className="mb-4 font-cinzel text-lg font-bold tracking-wide text-gold">Project inventory</h3>
                  <p id="project-inventory-controls" className="sr-only">Use the arrow keys to select a project. Press Enter to go to its preview.</p>
                  <ul ref={inventory} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                     {projectItems.map((item, index) => {
                        const Icon = getIcon(item.icon);
                        const cover = item.screenshots?.[0];
                        return (
                           <li data-section-reveal key={item.title} className="min-w-0">
                              <button
                                 type="button"
                                 className="project-inventory-item"
                                 aria-pressed={index === selectedProject}
                                 aria-controls="project-showcase"
                                 aria-describedby="project-inventory-controls"
                                 tabIndex={index === selectedProject ? 0 : -1}
                                 onKeyDown={(event) => moveInventoryFocus(event, index)}
                                 onClick={(event) => selectProject(index, event.detail === 0 ? "keyboard" : "pointer")}
                              >
                                 {cover ? <img src={cover.src} alt="" loading="lazy" /> : <span className="project-inventory-placeholder"><Icon aria-hidden="true" /></span>}
                                 <span className="project-inventory-name"><Icon aria-hidden="true" />{item.title}</span>
                              </button>
                           </li>
                        );
                     })}
                  </ul>
               </div>
            )}
         </div>
      </section>
   );
};

export default ProjectsSection;
