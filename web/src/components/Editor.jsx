import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Download, Plus, Trash2, Upload, X } from "lucide-react";
import { downloadContent, nameOf } from "../content.js";

const fields = {
  standard: [["appStoreLink", "Enlace App Store"]],
  spotify: [["songTitle", "Canción"], ["artist", "Artista"], ["coverUrl", "Portada"], ["spotifyUrl", "Enlace Spotify"]],
  linktree: [["links", "Enlaces (Nombre|URL, Nombre|URL)"]],
  appstore: [["appIcon", "Icono"], ["appName", "Nombre"], ["appDesc", "Descripción"], ["appPrice", "Precio"], ["appUrl", "Enlace App Store"]],
  map: [["locationName", "Lugar"], ["mapImageUrl", "Imagen"], ["mapsLink", "Enlace"]],
  gear: [["gearList", "Equipo"]],
  instagram: [["instaImages", "Imágenes"], ["profileUrl", "Perfil"]],
  color: [["colorHex", "Color"], ["colorName", "Nombre"]],
  weather: [["city", "Ciudad"], ["temp", "Temperatura"], ["condition", "Estado"], ["bgGradient", "Gradiente"]],
  skills: [["skills", "Habilidades"]],
  fitness: [["move", "Movimiento"], ["exercise", "Ejercicio"], ["stand", "De pie"]],
  clock: [["timezone", "Zona horaria"], ["city", "Ciudad"]],
  code: [["code", "Código"], ["language", "Lenguaje"]],
  status: [["statusText", "Estado"], ["statusColor", "Color"]],
  cv: [["fileUrl", "URL del CV"], ["btnText", "Texto del botón"]],
  experience: [["exp", "Experiencia"]],
  education: [["edu", "Formación"]],
  palette: [["colors", "Colores"]],
  contacts: [["contacts", "Contactos"]]
};

function Field({ label, value, onChange, multiline = false, placeholder = "" }) {
  return <label className="editor-field"><span>{label}</span>{multiline
    ? <textarea value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    : <input value={value || ""} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>;
}

export default function Editor({ content, onChange, onClose }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("projects");
  const [draft, setDraft] = useState(null);
  const [profile, setProfile] = useState(() => structuredClone(content.quienSoy));
  const [notice, setNotice] = useState("");
  const fileRef = useRef(null);

  function notify(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3800);
  }

  function login(event) {
    event.preventDefault();
    if (pin === "9556") { setAuthenticated(true); setError(""); }
    else { setPin(""); setError("Contraseña incorrecta."); }
  }

  function changeDraft(key, value) { setDraft((current) => ({ ...current, [key]: value })); }
  function changeCustom(key, value) { setDraft((current) => ({ ...current, custom: { ...current.custom, [key]: value } })); }
  function addProject() {
    setDraft({ id: Date.now(), title: "", desc: "", category: "code", shape: "wide", widget: "standard", bgImage: "", url: "", isPortada: false, custom: {}, blocks: [] });
  }
  function saveProject() {
    if (!draft.title?.trim() && draft.widget === "standard") { notify("Añade un título."); return; }
    const cleaned = { ...draft, blocks: [] };
    const projects = content.projects.map((project) => cleaned.isPortada ? { ...project, isPortada: false } : project);
    const index = projects.findIndex((project) => project.id === cleaned.id);
    if (index >= 0) projects[index] = cleaned;
    else projects.push(cleaned);
    onChange({ ...content, projects });
    setDraft(null);
    notify("Proyecto guardado en este navegador.");
  }
  function moveProject(index, delta) {
    const next = [...content.projects];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ ...content, projects: next });
  }
  function deleteProject(id) {
    if (!confirm("¿Eliminar este proyecto?")) return;
    onChange({ ...content, projects: content.projects.filter((project) => project.id !== id) });
  }
  function saveProfile() {
    onChange({ ...content, quienSoy: profile });
    notify("Perfil guardado en este navegador.");
  }
  async function importFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.projects) || !parsed.quienSoy) throw Error();
      onChange({ projects: parsed.projects, quienSoy: parsed.quienSoy });
      setProfile(structuredClone(parsed.quienSoy));
      setDraft(null);
      notify("Datos importados.");
    } catch { notify("No se pudo leer ese archivo."); }
  }

  return <div className="editor-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="editor-window" role="dialog" aria-modal="true" aria-labelledby="editor-title">
      <div className="editor-top"><div><span className="editor-logo">jb.</span><span id="editor-title">Editor local</span></div><button onClick={onClose} aria-label="Cerrar editor"><X size={20} strokeWidth={1.7} /></button></div>
      {!authenticated ? <div className="editor-login">
        <h2>Editar contenido</h2>
        <p>Los cambios se guardan en este navegador. Exporta los datos para publicarlos en el repositorio.</p>
        <form onSubmit={login}><label>Contraseña<input type="password" autoComplete="current-password" value={pin} onChange={(event) => setPin(event.target.value)} autoFocus /></label><button className="editor-primary">Entrar</button></form>
        {error && <small className="editor-error">{error}</small>}
      </div> : <div className="editor-layout">
        <nav className="editor-sidebar" aria-label="Secciones del editor">
          <button className={tab === "projects" ? "current" : ""} onClick={() => { setTab("projects"); setDraft(null); }}>Proyectos</button>
          <button className={tab === "profile" ? "current" : ""} onClick={() => { setTab("profile"); setDraft(null); }}>Perfil</button>
          <button className={tab === "data" ? "current" : ""} onClick={() => { setTab("data"); setDraft(null); }}>Datos</button>
          <span>Solo en este dispositivo</span>
        </nav>
        <div className="editor-main">
          {tab === "projects" && !draft && <>
            <div className="editor-section-title"><div><h2>Proyectos</h2><p>Ordena, edita o añade contenido.</p></div><button className="editor-primary" onClick={addProject}><Plus size={16} /> Nuevo</button></div>
            <div className="editor-projects">
              {content.projects.map((project, index) => <div className="editor-project-row" key={project.id}>
                <div className="editor-project-letter">{nameOf(project).slice(0, 1)}</div>
                <div className="editor-project-name"><strong>{nameOf(project)}</strong><small>{project.widget}{project.isPortada ? " · Destacado" : ""}</small></div>
                <div className="editor-row-actions">
                  <button disabled={index === 0} onClick={() => moveProject(index, -1)} aria-label="Subir proyecto"><ArrowUp size={16} /></button>
                  <button disabled={index === content.projects.length - 1} onClick={() => moveProject(index, 1)} aria-label="Bajar proyecto"><ArrowDown size={16} /></button>
                  <button onClick={() => setDraft(structuredClone(project))}>Editar</button>
                  <button onClick={() => deleteProject(project.id)} aria-label={"Eliminar " + nameOf(project)}><Trash2 size={16} /></button>
                </div>
              </div>)}
            </div>
          </>}
          {tab === "projects" && draft && <div className="editor-form-view">
            <button className="editor-back" onClick={() => setDraft(null)}><ArrowLeft size={16} /> Proyectos</button>
            <h2>{draft.title || "Nuevo proyecto"}</h2>
            <div className="editor-form-grid">
              <Field label="Título" value={draft.title} onChange={(value) => changeDraft("title", value)} />
              <Field label="Descripción" value={draft.desc} onChange={(value) => changeDraft("desc", value)} />
              <label className="editor-field"><span>Categoría</span><select value={draft.category} onChange={(event) => changeDraft("category", event.target.value)}><option value="code">Código</option><option value="design">Diseño</option><option value="life">Personal</option></select></label>
              <label className="editor-field"><span>Tipo</span><select value={draft.widget} onChange={(event) => changeDraft("widget", event.target.value)}>{Object.keys(fields).map((key) => <option key={key} value={key}>{key}</option>)}</select></label>
              <Field label="Imagen de portada" value={draft.bgImage} onChange={(value) => changeDraft("bgImage", value)} />
              <Field label="Web del proyecto" value={draft.url} onChange={(value) => changeDraft("url", value)} />
              <label className="editor-toggle"><input type="checkbox" checked={Boolean(draft.isPortada)} onChange={(event) => changeDraft("isPortada", event.target.checked)} /> Proyecto destacado</label>
            </div>
            {(fields[draft.widget] || []).length > 0 && <div className="editor-extra"><h3>Detalles</h3><div className="editor-form-grid">{fields[draft.widget].map(([key, label]) => <Field key={key} label={label} value={draft.custom?.[key]} onChange={(value) => changeCustom(key, value)} />)}</div></div>}
            <div className="editor-form-footer"><button className="editor-primary" onClick={saveProject}>Guardar cambios</button><button onClick={() => setDraft(null)}>Cancelar</button></div>
          </div>}
          {tab === "profile" && <div className="editor-form-view">
            <h2>Perfil</h2><p>Tu presentación, formación e intereses.</p>
            <Field label="Biografía" value={profile.bio} onChange={(value) => setProfile({ ...profile, bio: value })} multiline />
            <Field label="Habilidades (separadas por comas)" value={(profile.skills || []).join(", ")} onChange={(value) => setProfile({ ...profile, skills: value.split(",").map((item) => item.trim()).filter(Boolean) })} />
            <Field label="Intereses (separados por comas)" value={(profile.interests || []).join(", ")} onChange={(value) => setProfile({ ...profile, interests: value.split(",").map((item) => item.trim()).filter(Boolean) })} />
            <h3>Formación</h3>
            {(profile.education || []).map((entry, index) => <div className="editor-education" key={index}>
              <Field label="Estudios" value={entry.title} onChange={(value) => setProfile({ ...profile, education: profile.education.map((item, i) => i === index ? { ...item, title: value } : item) })} />
              <Field label="Centro" value={entry.place} onChange={(value) => setProfile({ ...profile, education: profile.education.map((item, i) => i === index ? { ...item, place: value } : item) })} />
              <Field label="Años" value={entry.year} onChange={(value) => setProfile({ ...profile, education: profile.education.map((item, i) => i === index ? { ...item, year: value } : item) })} />
              <button onClick={() => setProfile({ ...profile, education: profile.education.filter((_, i) => i !== index) })} aria-label="Eliminar formación"><Trash2 size={16} /></button>
            </div>)}
            <button className="editor-outline" onClick={() => setProfile({ ...profile, education: [...profile.education, { title: "", place: "", year: "", active: false }] })}><Plus size={15} /> Añadir formación</button>
            <div className="editor-form-footer"><button className="editor-primary" onClick={saveProfile}>Guardar perfil</button></div>
          </div>}
          {tab === "data" && <div className="editor-data">
            <h2>Datos</h2>
            <p>Este portfolio se publica como página estática. Los cambios que hagas aquí viven en tu navegador. Para compartirlos, descarga <code>data.json</code>, reemplaza <code>web/src/data.json</code> y ejecuta <code>npm run build</code>.</p>
            <div className="editor-data-actions"><button className="editor-primary" onClick={() => downloadContent(content)}><Download size={17} /> Descargar datos</button><button className="editor-outline" onClick={() => fileRef.current?.click()}><Upload size={17} /> Importar datos</button><input hidden ref={fileRef} type="file" accept=".json,application/json" onChange={importFile} /></div>
          </div>}
        </div>
      </div>}
      {notice && <div className="editor-notice" role="status">{notice}</div>}
    </div>
  </div>;
}
