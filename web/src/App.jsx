import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import { asset, loadContent, saveContent } from "./content.js";
import Hero from "./components/Hero.jsx";
import Work from "./components/Work.jsx";
import About from "./components/About.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import Editor from "./components/Editor.jsx";

gsap.registerPlugin(ScrollTrigger);
const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  const appRef = useRef(null);
  const [content, setContent] = useState(loadContent);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("portfolio_theme") || "dark"; }
    catch { return "dark"; }
  });
  const [filter, setFilter] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("work");
  const [scrollProgress, setScrollProgress] = useState(0);

  const featured = useMemo(
    () => content.projects.filter((project) => project.widget === "standard"),
    [content.projects]
  );
  const busgoApp = content.projects.find((project) => project.widget === "appstore" && project.custom?.appName === "BUSGo!");
  const shadeApp = content.projects.find((project) => project.widget === "appstore" && project.custom?.appName === "SHADE");
  const foodgoApp = content.projects.find((project) => project.widget === "appstore" && project.custom?.appName === "FoodGo!");

  function updateContent(next) {
    setContent(next);
    saveContent(next);
  }

  function openProject(project) {
    setSearchOpen(false);
    setMenuOpen(false);
    if (project.url) window.open(project.url, "_blank", "noopener,noreferrer");
  }

  function toggleTheme(event) {
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => {
      flushSync(() => setTheme(next));
      try { localStorage.setItem("portfolio_theme", next); } catch {}
    };
    if (document.startViewTransition && !prefersLessMotion()) {
      const x = event?.clientX ?? innerWidth - 50;
      const y = event?.clientY ?? 40;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(apply);
      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
          { duration: 680, easing: "cubic-bezier(.19,1,.22,1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
    } else apply();
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#080b12" : "#f5f6f8");
  }, [theme]);

  useEffect(() => {
    function onKey(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setEditorOpen(false);
        setMenuOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("locked", Boolean(searchOpen || editorOpen || menuOpen));
    return () => document.body.classList.remove("locked");
  }, [searchOpen, editorOpen, menuOpen]);

  useEffect(() => {
    if (prefersLessMotion()) return undefined;
    const lenis = new Lenis({ autoRaf: true, duration: 1.15, smoothWheel: true, wheelMultiplier: .9 });
    lenis.on("scroll", ScrollTrigger.update);
    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setScrollProgress(max > 0 ? scrollY / max : 0);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      }),
      { rootMargin: "-30% 0px -55% 0px" }
    );
    ["work", "about", "contact"].forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (prefersLessMotion()) return undefined;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power4.out" } });
      timeline
        .from(".topbar", { y: -80, opacity: 0, duration: .95 })
        .from(".hero-name-line span", { yPercent: 115, duration: 1.22, stagger: .12 }, "-=.55")
        .from(".hero-description, .hero-actions", { opacity: 0, y: 26, duration: .85, stagger: .1 }, "-=.52")
        .from(".hero-phone, .hero-float", { opacity: 0, y: 85, rotate: 12, scale: .8, duration: 1.2, stagger: .12, ease: "expo.out" }, "-=.95");
      gsap.to(".hero-scene", {
        yPercent: 16,
        rotate: -5,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 }
      });
      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.from(element, {
          opacity: 0, y: 48, duration: .9, ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 89%", once: true }
        });
      });
    }, appRef);
    return () => context.revert();
  }, []);

  function goTo(id) {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: prefersLessMotion() ? "instant" : "smooth" });
  }

  return (
    <div ref={appRef} className="site-shell">
      <a className="skip-link" href="#work">Saltar a proyectos</a>
      <div className="scroll-progress" style={{ transform: "scaleX(" + scrollProgress + ")" }} />
      <header className="topbar">
        <a className="identity" href="#top" onClick={(event) => { event.preventDefault(); scrollTo({ top: 0, behavior: "instant" }); }}>
          <span className="identity-mark">jb.</span>
          <span className="identity-full">Javier Barbero</span>
        </a>
        <nav className="nav-pill" aria-label="Principal">
          {["work", "about", "contact"].map((id) => (
            <button key={id} className={activeSection === id ? "is-active" : ""} onClick={() => goTo(id)}>
              {id === "work" ? "Proyectos" : id === "about" ? "Sobre mí" : "Contacto"}
            </button>
          ))}
          <span className="nav-light" />
        </nav>
        <div className="nav-actions">
          <button className="icon-control" onClick={() => setSearchOpen(true)} aria-label="Buscar" title="Buscar · ⌘K"><Search size={18} strokeWidth={1.9} /></button>
          <button className="icon-control" onClick={toggleTheme} aria-label={theme === "dark" ? "Activar tema claro" : "Activar tema oscuro"} title="Cambiar tema">
            {theme === "dark" ? <Sun size={18} strokeWidth={1.9} /> : <Moon size={18} strokeWidth={1.9} />}
          </button>
          <a className="contact-control" href="mailto:minijbs07@gmail.com">Hablemos <ArrowUpRight size={16} strokeWidth={1.8} /></a>
          <button className="mobile-menu-button icon-control" onClick={() => setMenuOpen(true)} aria-label="Abrir menú"><Menu size={22} strokeWidth={1.8} /></button>
        </div>
      </header>

      <main id="top">
        <Hero busgoApp={busgoApp} shadeApp={shadeApp} foodgoApp={foodgoApp} onWork={() => goTo("work")} />
        <Work projects={featured} allProjects={content.projects} filter={filter} onFilter={setFilter} />
        <About about={content.quienSoy} music={content.projects.find((project) => project.widget === "spotify")} />
        <section className="contact-section" id="contact">
          <div className="contact-inner">
            <div className="contact-profile" data-reveal>
              <img src={asset("ft.jpeg")} alt="Javier Barbero" width="68" height="68" />
              <span>Javier Barbero<br /><small>Santander, España</small></span>
            </div>
            <h2 data-reveal>Hablemos<span className="contact-period">.</span></h2>
            <a className="email-link" href="mailto:minijbs07@gmail.com" data-reveal>
              minijbs07@gmail.com <ArrowUpRight strokeWidth={1.2} />
            </a>
            <div className="contact-links" data-reveal>
              <a href="https://github.com/minijbs07" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
              <a href="https://www.instagram.com/minijbs07/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={15} /></a>
              <a href="https://x.com/minijbs07" target="_blank" rel="noreferrer">X <ArrowUpRight size={15} /></a>
              <a href="./contact.vcf" download>Guardar contacto <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <span>© {new Date().getFullYear()} Javier Barbero</span>
        <span>Hecho en Santander.</span>
        <button onClick={() => setEditorOpen(true)}>Editar contenido</button>
        <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>Volver arriba ↑</button>
      </footer>

      {menuOpen && <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menú">
        <div className="mobile-menu-head"><span className="identity-mark">jb.</span><button className="icon-control" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú"><X /></button></div>
        {["work", "about", "contact"].map((id) => <button key={id} onClick={() => goTo(id)}>{id === "work" ? "Proyectos" : id === "about" ? "Sobre mí" : "Contacto"} <ArrowUpRight /></button>)}
        <button className="menu-search" onClick={() => { setMenuOpen(false); setSearchOpen(true); }}><Search /> Buscar</button>
      </div>}
      {searchOpen && <CommandPalette projects={content.projects} onClose={() => setSearchOpen(false)} onProject={openProject} onSection={goTo} onTheme={toggleTheme} onEdit={() => { setSearchOpen(false); setEditorOpen(true); }} />}
      {editorOpen && <Editor content={content} onChange={updateContent} onClose={() => setEditorOpen(false)} />}
    </div>
  );
}
