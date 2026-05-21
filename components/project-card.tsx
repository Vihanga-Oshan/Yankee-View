import type { Project } from "@/src/data/projects";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";

type ProjectCardProps = {
  project: Project;
  href: string;
};

export function ProjectCard({ project, href }: ProjectCardProps) {
  const thumbnail = project.posterPath ?? project.coverImage;

  return (
    <CardContainer containerClassName="py-1" className="w-full">
      <CardBody className="group/card h-auto w-full rounded-[0.5rem] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-soft)]">
        <CardItem translateZ={26} className="w-full overflow-hidden rounded-[0.5rem]">
          <a className="project-card__thumbnail" href={href} aria-label={`Open ${project.title} model`}>
            <img
              src={thumbnail}
              alt={`${project.title} model thumbnail`}
              loading="lazy"
            />
            <span>Open 3D Model</span>
          </a>
        </CardItem>
        <CardItem
          as="div"
          translateZ={30}
          className="mt-5 flex items-center justify-between gap-3 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-[var(--text-soft)]"
        >
          <span>{project.category}</span>
          <span>{project.location}</span>
        </CardItem>
        <CardItem
          translateZ={38}
          as="h3"
          className="mt-4 text-[1.42rem] font-extrabold leading-tight tracking-[-0.035em] text-[var(--text)]"
        >
          {project.title}
        </CardItem>
        <CardItem
          as="p"
          translateZ={34}
          className="mt-4 text-[0.95rem] leading-6 text-[var(--text-soft)]"
        >
          {project.summary}
        </CardItem>
        <CardItem
          as="div"
          translateZ={24}
          className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-5 text-sm font-semibold text-[var(--text-soft)]"
        >
          <span>{project.year}</span>
          <a href={href} className="text-[var(--primary)]">
            View Model
          </a>
        </CardItem>
      </CardBody>
    </CardContainer>
  );
}
