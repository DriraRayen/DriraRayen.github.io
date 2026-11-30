import { useRef, useState } from "react";
import {
   ArrowDown, Brain, CalendarDays, CircuitBoard, Film, Filter, HeartPulse, Lock,
   MessageSquare, Network, ShoppingCart,
} from "lucide-react";
import FeaturedProject from "./FeaturedProject";
import { projectItems } from "@/lib/content";

const projectIcons = {
   Brain, CalendarDays, CircuitBoard, Film, Filter, HeartPulse, Lock,
   MessageSquare, Network, ShoppingCart,
};
const getIcon = (icon: string) => projectIcons[icon as keyof typeof projectIcons] ?? Network;

const ProjectsSection = () => {
   const [selectedProject, setSelectedProject] = useState(0);
   const showcase = useRef<HTMLDivElement>(null);
   const project = projectItems[selectedProject];

   const selectProject = (index: number) => {
      setSelectedProject(index);
      if (showcase.current && showcase.current.getBoundingClientRect().top < 64) {
         showcase.current.scrollIntoView({
            block: "start",
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
         });
      }
   };

   if (!project) return null;

   return (
      <section id="projects" className="relative bg-elden-dark-light/30 px-4 py-20 md:px-8 lg:px-16">
         <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-elden-gold/25 pb-5 sm:mb-10">
               <h2 className="font-cinzel text-4xl font-bold tracking-wide text-gold md:text-5xl">Projects</h2>
               {projectItems.length > 1 && (
                  <a className="inline-flex min-h-11 items-center gap-2 font-garamond text-base text-gold-light hover:text-gold" href="#project-inventory">
                     Select a project <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </a>
               )}
            </div>

            <div ref={showcase} id="project-showcase" className="scroll-mt-24">
               <p className="sr-only" role="status">{project.title} selected</p>
               <FeaturedProject key={project.title} project={project} icon={getIcon(project.icon)} />
            </div>

            {projectItems.length > 1 && (
               <div id="project-inventory" className="mt-10 scroll-mt-24">
                  <h3 className="mb-4 font-cinzel text-lg font-bold tracking-wide text-gold">Project inventory</h3>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                     {projectItems.map((item, index) => {
                        const Icon = getIcon(item.icon);
                        const cover = item.screenshots?.[0];
                        return (
                           <li key={item.title} className="min-w-0">
                              <button
                                 type="button"
                                 className="project-inventory-item"
                                 aria-pressed={index === selectedProject}
                                 aria-controls="project-showcase"
                                 onClick={() => selectProject(index)}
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
