import skills from "@/content/skills.json";
import certificates from "@/content/certificates.json";
import projects from "@/content/projects.json";
import timeline from "@/content/timeline.json";
import education from "@/content/education.json";

export const cvDownload = { href: "/Cv_Rayen_Drira.pdf", download: "Rayen-Drira-CV.pdf" };
export const contactEmail = "rayen.drira@outlook.com";

export type SkillCategory = (typeof skills)[number];
export type Certificate = (typeof certificates)[number] & { imageUrl: string };
type ProjectScreenshot = { image: string; alt: string };
export type Project = {
  icon: string;
  title: string;
  description: string;
  technologies: string[];
  year: string;
  category: string;
  githubLink?: string;
  liveLink?: string;
  screenshots?: ProjectScreenshot[];
};
export type TimelineEvent = {
  year: string;
  date?: string;
  title: string;
  category?: "ieee" | "other";
  topics?: ("security" | "ai")[];
  team?: string;
  type: string;
  icon: string;
  description: string;
  result?: string;
  details: string[];
  eventKey: string;
};
export type Education = (typeof education)[number];

const certificateImages = import.meta.glob<{ default: string }>(
  "@/assets/certificates/*.{jpg,jpeg,png,webp}",
  { eager: true }
);

const projectImages = import.meta.glob<string>(
  "../assets/projects/*.{jpg,jpeg,png,webp}",
  { eager: true, import: "default" }
);
const projectContent: Project[] = projects;

export const skillCategories = skills;
export const projectItems = projectContent.map(({ screenshots, ...project }) => ({
  ...project,
  screenshots: screenshots?.map(({ image, alt }) => {
    const src = projectImages[`../assets/projects/${image}`];
    if (!src) {
      throw new Error(`Project screenshot not found: ${image}`);
    }
    return { src, alt };
  }),
}));
export const timelineEvents = (timeline as TimelineEvent[]).slice().sort((a, b) =>
  (b.date ?? b.year).localeCompare(a.date ?? a.year)
);
export const educationItems = education;

export const certificateItems: Certificate[] = certificates.map((certificate) => {
  const imagePath = Object.keys(certificateImages).find((path) =>
    path.endsWith(`/${certificate.image}`)
  );
  if (!imagePath) {
    throw new Error(`Certificate image not found: ${certificate.image}`);
  }
  return { ...certificate, imageUrl: certificateImages[imagePath].default };
});
