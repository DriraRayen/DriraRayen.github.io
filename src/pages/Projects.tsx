import ProjectsSection from '@/components/portfolio/ProjectsSection';
import RuneNavigation from '@/components/portfolio/RuneNavigation';

const Projects = () => {
  return (
    <div className="relative min-h-screen bg-elden-dark">
      <RuneNavigation />
      <main className="pb-16 md:pb-0 md:pr-14">
        <ProjectsSection />
      </main>
    </div>
  );
};

export default Projects;
