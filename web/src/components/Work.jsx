import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { asset, descriptionOf, nameOf, relatedApp } from "../content.js";

gsap.registerPlugin(ScrollTrigger);

function ProjectVisual({ project, slug, related }) {
  if (slug === "busgo") return (
    <div className="panel-visual panel-visual-busgo">
      <div className="visual-orbit" aria-hidden="true" />
      <div className="visual-phone busgo-back"><img src={asset("images/busgo-map.jpg")} alt="" loading="lazy" /></div>
      <div className="visual-phone busgo-front"><img src={asset(project.bgImage)} alt="Inicio de BUSGo!" loading="lazy" /></div>
      <div className="busgo-icon-float"><img src={asset(related?.custom?.appIcon)} alt="" /><span>BUSGo!</span></div>
      <div className="visual-coordinate" aria-hidden="true">43°27′N / 3°48′W</div>
    </div>
  );
  if (slug === "shade") return (
    <div className="panel-visual panel-visual-shade">
      <div className="visual-orbit" aria-hidden="true" />
      <div className="visual-phone shade-back"><img src={asset("images/shade-wardrobe.jpg")} alt="" loading="lazy" /></div>
      <div className="visual-phone shade-front"><img src={asset(project.bgImage)} alt="Inicio de SHADE" loading="lazy" /></div>
      <div className="shade-icon-float"><img src={asset(related?.custom?.appIcon)} alt="" /></div>
    </div>
  );
  if (slug === "foodgo") return (
    <div className="panel-visual panel-visual-foodgo">
      <div className="visual-orbit" aria-hidden="true" />
      <div className="foodgo-frame foodgo-frame-back"><img src={asset("images/foodgo-2.jpg")} alt="" loading="lazy" /></div>
      <div className="foodgo-frame foodgo-frame-front"><img src={asset(project.bgImage)} alt="FoodGo! registra comidas y macronutrientes" loading="lazy" /></div>
      <div className="foodgo-icon-float"><img src={asset(related?.custom?.appIcon)} alt="" /></div>
    </div>
  );
  return <div className="panel-visual panel-visual-generic">{project.bgImage && <img src={asset(project.bgImage)} alt={nameOf(project)} loading="lazy" />}</div>;
}

function ProjectPanel({ project, index, total, allProjects }) {
  const name = nameOf(project);
  const slug = name.toLowerCase().includes("busgo") ? "busgo" : name.toLowerCase().includes("shade") ? "shade" : name.toLowerCase().includes("foodgo") ? "foodgo" : "other";
  const related = relatedApp(project, allProjects);
  const appStoreUrl = project.custom?.appStoreLink || related?.custom?.appUrl;
  return (
    <article className={"project-panel panel-" + slug} data-slug={slug} style={{ zIndex: index + 1 }}>
      <div className="panel-chrome">
        <span>{String(index + 1).padStart(2, "0")} <span className="chrome-divider">/</span> {String(total).padStart(2, "0")}</span>
        <span>Disponible en iPhone</span>
      </div>
      <div className="panel-inner">
        <div className="panel-copy">
          <div className="panel-app-icon">
            {related?.custom?.appIcon
              ? <img src={asset(related.custom.appIcon)} alt="" />
              : <span>{name.slice(0, 1)}</span>}
          </div>
          <h3>{name}</h3>
          <p>{descriptionOf(project, allProjects)}</p>
          <div className="panel-links">
            {project.url && <a className="panel-project-link" href={project.url} target="_blank" rel="noopener noreferrer">Explorar Proyecto <ArrowUpRight size={18} strokeWidth={1.7} /></a>}
            {appStoreUrl && <a className="panel-store-link" href={appStoreUrl} target="_blank" rel="noopener noreferrer">App Store <ArrowUpRight size={16} strokeWidth={1.7} /></a>}
          </div>
        </div>
        <ProjectVisual project={project} slug={slug} related={related} />
      </div>
      <div className="panel-foot"><span>{slug === "busgo" ? "Movilidad" : slug === "shade" ? "Estilo" : "Nutrición"}</span><span>Diseño y desarrollo · iOS</span></div>
    </article>
  );
}

export default function Work({ projects, allProjects, filter, onFilter }) {
  const sectionRef = useRef(null);
  const visible = projects.filter((project) => filter === "all" || nameOf(project).toLowerCase().includes(filter));

  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 760px)").matches) return undefined;
    const context = gsap.context(() => {
      const cards = gsap.utils.toArray(".project-panel");
      cards.forEach((card, index) => {
        const next = cards[index + 1];
        if (next) gsap.to(card, {
          scale: .93,
          y: -25,
          filter: "brightness(.58)",
          ease: "none",
          scrollTrigger: { trigger: next, start: "top 88%", end: "top 14%", scrub: true }
        });
        gsap.from(card.querySelectorAll(".panel-copy > *"), {
          opacity: 0, y: 34, stagger: .08, duration: .85, ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 78%", once: true }
        });
        gsap.from(card.querySelector(".panel-visual"), {
          opacity: 0, x: 80, scale: .88, duration: 1.2, ease: "expo.out",
          scrollTrigger: { trigger: card, start: "top 75%", once: true }
        });
        gsap.from(card.querySelectorAll(".visual-phone, .foodgo-frame"), {
          opacity: 0, y: 120, scale: .82, duration: 1.4, stagger: .16, ease: "expo.out",
          scrollTrigger: { trigger: card, start: "top 74%", once: true }
        });
        gsap.to(card.querySelector(".panel-visual"), {
          yPercent: -9, ease: "none",
          scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: 1 }
        });
      });
    }, sectionRef);
    ScrollTrigger.refresh();
    return () => context.revert();
  }, [filter, projects]);

  return (
    <section className="work-section" id="work" ref={sectionRef}>
      <div className="work-intro" data-reveal>
        <div><h2>Hecho por mí<span>.</span></h2><p>Las tres están publicadas en el App Store.</p></div>
        <div className="segmented" role="group" aria-label="Filtrar proyectos">
          {[["all", "Todos"], ["busgo", "BUSGo!"], ["shade", "SHADE"], ["foodgo", "FoodGo!"]].map(([id, label]) => (
            <button key={id} aria-pressed={filter === id} className={filter === id ? "selected" : ""} onClick={() => onFilter(id)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="project-stack">
        {visible.map((project, index) => <ProjectPanel key={project.id} project={project} index={index} total={visible.length} allProjects={allProjects} />)}
      </div>
      {visible.length === 0 && <p className="empty-projects">Aún no hay proyectos en esta categoría.</p>}
    </section>
  );
}
