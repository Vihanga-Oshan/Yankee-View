import { HeroSection } from "@/components/hero-section";
import { ProjectCard } from "@/components/project-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavbar } from "@/components/site-navbar";
import { featuredProject, projects, type Project } from "@/src/data/projects";
import { lazy, Suspense } from "react";
import {
  IconArrowRight,
  IconClock,
  IconCode,
  IconMap,
  IconMail,
  IconRocket,
  IconRoute,
  IconSearch,
  IconTrendingUp
} from "@tabler/icons-react";

const buildViewerUrl = (project: Pick<Project, "slug">) =>
  `/viewer/${encodeURIComponent(project.slug)}/`;

const getProjectLaunchUrl = (project: Project) => project.embedUrl ?? buildViewerUrl(project);
const isExternalViewer = (project: Project) => Boolean(project.embedUrl);
const FeaturedGuidedPreview = lazy(() =>
  import("@/components/featured-guided-preview").then((module) => ({
    default: module.FeaturedGuidedPreview
  }))
);

const processItems = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understand the space, goals, constraints, and how viewers should move through the model.",
    icon: IconSearch
  },
  {
    number: "02",
    title: "Plan",
    description:
      "Map the capture route, key viewpoints, lighting needs, and delivery requirements before scanning.",
    icon: IconMap
  },
  {
    number: "03",
    title: "Build",
    description:
      "Process the Gaussian splat, tune performance, generate thumbnails, and prepare viewer settings.",
    icon: IconCode
  },
  {
    number: "04",
    title: "Launch",
    description:
      "Publish the model inside a self-hosted Berl View page with clean links and WASD navigation.",
    icon: IconRocket
  },
  {
    number: "05",
    title: "Improve",
    description:
      "Refine camera starts, model presentation, and project details as the portfolio grows.",
    icon: IconTrendingUp
  }
];

export default function App() {
  return (
    <div className="page-shell" id="top">
      <SiteNavbar viewerHref={getProjectLaunchUrl(featuredProject)} />
      <HeroSection
        viewerHref={getProjectLaunchUrl(featuredProject)}
        projectCount={projects.length}
      />

      <main>
        <section className="section section--featured" id="featured">
          <div className="section__intro">
            <div>
              <p className="eyebrow eyebrow--light">Featured Capture</p>
              <h2>Clean presentation for places that deserve more than screenshots.</h2>
            </div>
            <p>
              Each project is structured like a premium listing: strong visual
              first impression, concise context, and a direct path into the viewer.
            </p>
          </div>

          <article className="featured-panel">
            <div className="featured-panel__image">
              <Suspense
                fallback={
                  <a
                    className="featured-panel__thumbnail"
                    href={getProjectLaunchUrl(featuredProject)}
                    target={isExternalViewer(featuredProject) ? "_blank" : undefined}
                    rel={isExternalViewer(featuredProject) ? "noreferrer" : undefined}
                    aria-label={`Open ${featuredProject.title} model`}
                  >
                    <img
                      src={featuredProject.posterPath ?? featuredProject.coverImage}
                      alt={`${featuredProject.title} model thumbnail`}
                    />
                    <span>Loading guided preview</span>
                  </a>
                }
              >
                <FeaturedGuidedPreview project={featuredProject} />
              </Suspense>
            </div>
            <div className="featured-panel__content">
              <p className="eyebrow eyebrow--teal">{featuredProject.category}</p>
              <h3>{featuredProject.title}</h3>
              <p>{featuredProject.summary}</p>
              <dl className="featured-panel__stats">
                <div>
                  <dt>Location</dt>
                  <dd>{featuredProject.location}</dd>
                </div>
                <div>
                  <dt>Viewer</dt>
                  <dd>{featuredProject.embedUrl ? "Embedded viewer" : "Self-hosted Spark viewer"}</dd>
                </div>
                <div>
                  <dt>Preview</dt>
                  <dd>Guided camera sequence</dd>
                </div>
              </dl>
              <div className="featured-panel__actions">
                <a
                  className="button button--solid"
                  href={getProjectLaunchUrl(featuredProject)}
                  target={isExternalViewer(featuredProject) ? "_blank" : undefined}
                  rel={isExternalViewer(featuredProject) ? "noreferrer" : undefined}
                >
                  Open Scene
                </a>
                <a className="button button--outline" href="#projects">
                  See All Projects
                </a>
              </div>
            </div>
          </article>
        </section>

        <section className="section" id="projects">
          <div className="section__intro">
            <div>
              <p className="eyebrow eyebrow--light">Selected Projects</p>
              <h2>Explore the work.</h2>
            </div>
            <p>
              A reusable viewer powers every scene, making each project easy to
              launch, inspect, and share while keeping the portfolio visually consistent.
            </p>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                href={getProjectLaunchUrl(project)}
              />
            ))}
          </div>
        </section>

        <section className="section section--muted" id="process">
          <div className="process-heading">
            <p className="eyebrow eyebrow--light">How Berl View works</p>
            <h2>
              Calm process. <span>Sharp</span> execution.
            </h2>
          </div>

          <div className="process-timeline">
            {processItems.map((item) => {
              const Icon = item.icon;

              return (
                <article className="process-step" key={item.number}>
                  <span className="process-step__number">{item.number}</span>
                  <div className="process-step__icon">
                    <Icon size={32} stroke={1.7} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="contact-section__content">
            <p className="eyebrow eyebrow--light">Get in touch</p>
            <h2>Let's create your next 3D model.</h2>
            <p>
              Tell us about the space you want captured. We typically respond
              within one business day.
            </p>

            <div className="contact-section__methods">
              <a href="mailto:hello@berl.dev?subject=Berl%20View%20Inquiry">
                <span><IconMail size={18} /></span>
                hello@berl.dev
              </a>
              <div>
                <span><IconClock size={18} /></span>
                Replies within 1 business day
              </div>
            </div>

            <div className="contact-section__deliverables">
              <p>What we deliver</p>
              {[
                "Gaussian splat capture planning",
                "Self-hosted model viewer setup",
                "Portfolio-ready thumbnails and links"
              ].map((item) => (
                <span key={item}>
                  <IconArrowRight size={16} />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <form
            className="contact-form"
            action="mailto:hello@berl.dev"
            method="post"
            encType="text/plain"
          >
            <div className="contact-form__row">
              <label>
                Name
                <input name="name" type="text" placeholder="Your name" required />
              </label>
              <label>
                Company
                <input name="company" type="text" placeholder="Company (optional)" />
              </label>
            </div>
            <label>
              Email
              <input name="email" type="email" placeholder="you@company.com" required />
            </label>
            <label>
              Subject
              <input name="subject" type="text" placeholder="What space are you capturing?" />
            </label>
            <label>
              Message
              <textarea
                name="message"
                rows={5}
                placeholder="Tell us about your location, timeline, model needs, and where it will be used..."
              />
            </label>
            <button type="submit">Send message</button>
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
