import { ArrowUpRight, Headphones, MapPin } from "lucide-react";
import { asset } from "../content.js";

export default function About({ about, music }) {
  return (
    <section className="about-section" id="about">
      <div className="about-grid">
        <div className="about-main" data-reveal>
          <h2>Sobre mí.</h2>
          <p>{about.bio}</p>
          <div className="about-person">
            <img src={asset(about.photo || "ft.jpeg")} width="64" height="64" alt="Javier Barbero" />
            <div><strong>Javier Barbero</strong><span><MapPin size={14} strokeWidth={1.7} /> Santander, España</span></div>
          </div>
        </div>
        <div className="about-details">
          <div className="about-detail" data-reveal>
            <h3>Ahora</h3>
            <div className="education-list">
              {(about.education || []).map((entry) => (
                <div className="education-entry" key={entry.title}>
                  <div><strong>{entry.title}</strong><span>{entry.place}</span></div><small>{entry.year}</small>
                </div>
              ))}
            </div>
          </div>
          <div className="about-detail" data-reveal>
            <h3>Trabajo con</h3>
            <div className="skills-list">{(about.skills || []).map((skill) => <span key={skill}>{skill}</span>)}</div>
          </div>
          {music && <a className="listening-card" href={music.custom?.spotifyUrl} target="_blank" rel="noreferrer" data-reveal>
            <img src={asset(music.custom?.coverUrl)} alt="Portada de DATA" />
            <div><span><Headphones size={14} strokeWidth={1.7} /> En mis auriculares</span><strong>{music.custom?.songTitle} · {music.custom?.artist}</strong></div>
            <ArrowUpRight size={18} strokeWidth={1.6} />
          </a>}
        </div>
      </div>
    </section>
  );
}
