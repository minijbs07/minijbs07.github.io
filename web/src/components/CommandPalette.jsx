import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Command, Moon, Search, Settings2, UserRound, X } from "lucide-react";
import { nameOf } from "../content.js";

export default function CommandPalette({ projects, onClose, onProject, onSection, onTheme, onEdit }) {
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const items = useMemo(() => [
    ...projects.filter((project) => project.widget === "standard" && project.url).map((project) => ({
      name: nameOf(project), type: "Proyecto", icon: ArrowUpRight,
      run: () => onProject(project)
    })),
    { name: "Proyectos", type: "Sección", icon: Command, run: () => onSection("work") },
    { name: "Sobre mí", type: "Sección", icon: UserRound, run: () => onSection("about") },
    { name: "Contacto", type: "Sección", icon: ArrowUpRight, run: () => onSection("contact") },
    { name: "Cambiar tema", type: "Acción", icon: Moon, run: onTheme },
    { name: "Editar contenido", type: "Acción", icon: Settings2, run: onEdit }
  ], [projects, onProject, onSection, onTheme, onEdit]);
  const filtered = items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase().trim()));

  useEffect(() => { inputRef.current?.focus(); }, []);

  function run(item) {
    onClose();
    item.run();
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown") { event.preventDefault(); setSelected((index) => Math.min(index + 1, filtered.length - 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setSelected((index) => Math.max(index - 1, 0)); }
    if (event.key === "Enter" && filtered[selected]) { event.preventDefault(); run(filtered[selected]); }
  }

  return <div className="palette-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="palette" role="dialog" aria-modal="true" aria-label="Buscar">
      <div className="palette-input"><Search size={21} strokeWidth={1.8} /><input ref={inputRef} type="search" placeholder="Busca un proyecto o una acción" value={query} onChange={(event) => { setQuery(event.target.value); setSelected(0); }} onKeyDown={onKeyDown} /><button onClick={onClose} aria-label="Cerrar búsqueda"><X size={18} strokeWidth={1.8} /></button></div>
      <div className="palette-list">
        {filtered.length ? filtered.map((item, index) => {
          const Icon = item.icon;
          return <button key={item.type + item.name} className={selected === index ? "selected" : ""} onMouseEnter={() => setSelected(index)} onClick={() => run(item)}>
            <span className="palette-icon"><Icon size={18} strokeWidth={1.7} /></span><strong>{item.name}</strong><small>{item.type}</small><ArrowUpRight className="palette-arrow" size={16} strokeWidth={1.7} />
          </button>;
        }) : <p className="palette-empty">Sin resultados.</p>}
      </div>
      <div className="palette-foot"><span>↑↓ Navegar</span><span>↵ Abrir</span><span>esc Cerrar</span></div>
    </div>
  </div>;
}
