import { ArrowUpRight, Github, type LucideIcon } from "lucide-react";
import type { projectItems } from "@/lib/content";
import ProjectScreenshot from "./ProjectScreenshot";
import "./featured-project.css";

type Props = { project: (typeof projectItems)[number]; icon: LucideIcon };

export default function FeaturedProject({ project, icon: Icon }: Props) {
   const screenshots = project.screenshots ?? [];
   const screens = screenshots.slice(0, 3);
   const frames = screens.length === 3 ? ["desktop", "tablet", "phone"] : screens.length === 2 ? ["device-left", "device-right"] : ["main"];

   return (
      <article className="project-feature" aria-labelledby="featured-project-title">
         <div className={`project-feature-stage project-feature-stage--${screens.length}`}>
            <span className="project-feature-label">Project showcase</span>
            <div className="project-feature-orbit" aria-hidden="true" />
            {(screens.length === 1 || screens.length === 3) && <div className="project-feature-stand" aria-hidden="true" />}
            {screens.length === 0 && <Icon className="project-feature-placeholder" aria-hidden="true" />}
            {screens.map(({ src, alt }, index) => (
               <ProjectScreenshot
                  key={src}
                  title={project.title}
                  src={src}
                  alt={alt}
                  className={`project-feature-screen project-feature-screen--${frames[index]}`}
                  showExpandIcon
               />
            ))}
         </div>
         <div className="project-feature-details">
            <div className="project-feature-icon" aria-hidden="true"><Icon /></div>
            <p className="project-feature-category">{project.category} <span>·</span> {project.year}</p>
            <h3 id="featured-project-title">{project.title}</h3>
            <p className="project-feature-description">{project.description}</p>
            <ul className="project-feature-stack" aria-label="Technologies">
               {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
            <div className="project-feature-actions">
               {project.liveLink && (
                  <a className="project-feature-link" href={project.liveLink} target="_blank" rel="noopener noreferrer">
                     Open live demo <ArrowUpRight aria-hidden="true" />
                  </a>
               )}
               {project.githubLink && (
                  <a className="project-feature-link project-feature-link--source" href={project.githubLink} target="_blank" rel="noopener noreferrer">
                     GitHub <Github aria-hidden="true" />
                  </a>
               )}
            </div>
            {screenshots.length > 3 && (
               <div className="mt-4 flex flex-wrap gap-2">
                  {screenshots.slice(3).map(({ src, alt }) => (
                     <ProjectScreenshot key={src} title={project.title} src={src} alt={alt} className="w-20 border border-gold/40" />
                  ))}
               </div>
            )}
         </div>
      </article>
   );
}
