import original from "./data.json";

export const source = original;

export function asset(path) {
  if (!path) return "";
  const mapped = path.replace(/^assets\//, "images/");
  return /^(https?:\/\/|\/|\.\/)/.test(mapped) ? mapped : "./" + mapped;
}

export function nameOf(project) {
  if (project.widget === "spotify") return project.custom?.songTitle || "Música";
  if (project.widget === "appstore") return project.custom?.appName || project.title || "App";
  return project.title || "Proyecto";
}

export function relatedApp(project, allProjects) {
  return allProjects.find((entry) =>
    entry.widget === "appstore" &&
    entry.custom?.appName?.toLowerCase() === nameOf(project).toLowerCase()
  );
}

export function descriptionOf(project, allProjects) {
  return project.desc || relatedApp(project, allProjects)?.custom?.appDesc || "";
}

export function loadContent() {
  try {
    const storedVersion = localStorage.getItem("portfolio_lastUpdated");
    if (storedVersion && new Date(storedVersion) >= new Date(source.lastUpdated)) {
      const projects = JSON.parse(localStorage.getItem("portfolio_v14"));
      const quienSoy = JSON.parse(localStorage.getItem("portfolio_quiensoy"));
      if (Array.isArray(projects) && quienSoy && typeof quienSoy === "object") {
        return { projects: projects.filter((project) => project.id !== 1772296960013), quienSoy };
      }
    }
  } catch {
    // Source content remains the fallback when browser storage is unavailable.
  }
  return { projects: source.projects, quienSoy: source.quienSoy };
}

export function saveContent(content) {
  try {
    localStorage.setItem("portfolio_v14", JSON.stringify(content.projects));
    localStorage.setItem("portfolio_quiensoy", JSON.stringify(content.quienSoy));
    localStorage.setItem("portfolio_lastUpdated", source.lastUpdated);
  } catch {
    // The editor still works for this session when storage is disabled.
  }
}

export function downloadContent(content) {
  const data = { lastUpdated: new Date().toISOString(), ...content };
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "data.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
