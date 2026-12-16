import gsap from "gsap";
import { ArrowDownRight, ArrowUpRight, Command } from "lucide-react";
import { asset } from "../content.js";

export default function Hero({ busgoApp, shadeApp, foodgoApp, onWork }) {
  function moveScene(event) {
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const scene = event.currentTarget;
    const rect = scene.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    scene.querySelectorAll("[data-depth]").forEach((element) => {
      const depth = Number(element.dataset.depth);
      gsap.to(element, { x: x * depth, y: y * depth, duration: .85, ease: "power3.out", overwrite: true });
    });
  }

  function resetScene(event) {
    event.currentTarget.querySelectorAll("[data-depth]").forEach((element) => {
      gsap.to(element, { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1,.6)" });
    });
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-illumination" aria-hidden="true" />
      <div className="hero-ruled" aria-hidden="true" />
      <div className="hero-content">
        <div className="hero-copy">
          <div className="hero-intro"><span className="status-pulse" /> Estudiante de teleco. Desarrollador iOS.</div>
          <h1 id="hero-title">
            <span className="hero-name-line"><span>Javier</span></span>
            <span className="hero-name-line"><span>Barbero<span className="hero-period">.</span></span></span>
          </h1>
          <p className="hero-description">Entre clase y clase diseño y publico apps para iPhone.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={onWork}>Ver proyectos <ArrowDownRight size={19} strokeWidth={1.7} /></button>
            <a className="text-button" href="mailto:minijbs07@gmail.com">Escríbeme <ArrowUpRight size={16} strokeWidth={1.7} /></a>
          </div>
          <div className="hero-app-note">
            <div className="app-icon-stack">
              {busgoApp?.custom?.appIcon && <img src={asset(busgoApp.custom.appIcon)} alt="" />}
              {shadeApp?.custom?.appIcon && <img src={asset(shadeApp.custom.appIcon)} alt="" />}
              {foodgoApp?.custom?.appIcon && <img src={asset(foodgoApp.custom.appIcon)} alt="" />}
            </div>
            <span>3 apps publicadas <small>en el App Store</small></span>
          </div>
        </div>
        <div className="hero-scene" onPointerMove={moveScene} onPointerLeave={resetScene} aria-label="Vista de proyectos de Javier">
          <div className="scene-light" aria-hidden="true" />
          <div className="scene-axis axis-x" aria-hidden="true" />
          <div className="scene-axis axis-y" aria-hidden="true" />
          <div className="hero-phone" data-depth="22">
            <div className="phone-bezel">
              <div className="phone-island" />
              <div className="phone-screen">
                <img src={asset("images/busgo-nearby.jpg")} alt="BUSGo! muestra paradas y autobuses cercanos en Santander" />
              </div>
            </div>
          </div>
          <div className="hero-float float-busgo" data-depth="48">
            <div className="float-icon">{busgoApp?.custom?.appIcon && <img src={asset(busgoApp.custom.appIcon)} alt="" />}</div>
            <div><strong>BUSGo!</strong><span>Santander en tu bolsillo</span></div>
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </div>
          <div className="hero-float float-shade" data-depth="65">
            <div className="float-icon">{shadeApp?.custom?.appIcon && <img src={asset(shadeApp.custom.appIcon)} alt="" />}</div>
            <div><strong>SHADE</strong><span>Vístete mejor</span></div>
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </div>
          <div className="hero-float float-foodgo" data-depth="36">
            <div className="float-icon">{foodgoApp?.custom?.appIcon && <img src={asset(foodgoApp.custom.appIcon)} alt="" />}</div>
            <div><strong>FoodGo!</strong><span>Nutrición a tu ritmo</span></div>
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </div>
          <div className="scene-chip" data-depth="40"><Command size={13} strokeWidth={1.6} /> Hecho para iPhone</div>
          <div className="scene-reflection" aria-hidden="true" />
        </div>
      </div>
      <div className="hero-bottom-line"><span>Santander, España</span><span>Desliza para explorar <ArrowDownRight size={15} /></span></div>
    </section>
  );
}
