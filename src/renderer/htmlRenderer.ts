import type { ProjectDocument, ProjectElement } from "../core/model/project";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderElement(element: ProjectElement): string {
  const content = escapeHtml(element.content);
  switch (element.kind) {
    case "heading":
      return `<h1 class="element element-heading">${content}</h1>`;
    case "text":
      return `<p class="element element-text">${content}</p>`;
    case "button":
      return `<button class="element element-button" type="button">${content}</button>`;
    case "image":
      return `<div class="element element-image" role="img" aria-label="${content}"><span aria-hidden="true">▧</span><span>${content}</span></div>`;
    case "container":
      return `<section class="element element-container">${content}</section>`;
  }
}

export function renderProjectHtml(project: ProjectDocument): string {
  const title = escapeHtml(project.name);
  const body = project.elements.map(renderElement).join("\n      ");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
      * { box-sizing: border-box; }
      body { margin: 0; padding: 64px 7vw; color: #20212b; background: #fff; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
      main { width: min(100%, 900px); margin: 0 auto; display: flex; flex-direction: column; align-items: flex-start; gap: 18px; }
      .element { max-width: 100%; margin: 0; }
      .element-heading { font-size: clamp(2rem, 5vw, 3.5rem); line-height: 1.1; letter-spacing: -.04em; }
      .element-text { color: #626575; font-size: 1rem; line-height: 1.7; white-space: pre-wrap; }
      .element-button { border: 0; border-radius: 7px; padding: 12px 20px; color: white; background: #7256c9; font: inherit; font-weight: 600; }
      .element-image { min-width: 180px; min-height: 110px; padding: 20px; display: flex; align-items: center; justify-content: center; gap: 10px; border: 1px dashed #b6b8c5; border-radius: 6px; color: #777e8e; }
      .element-image span:first-child { font-size: 1.5rem; }
      .element-container { min-width: 240px; min-height: 90px; padding: 20px; border: 1px solid #e1e2e8; border-radius: 8px; background: #f7f7fa; }
    </style>
  </head>
  <body>
    <main>
      ${body}
    </main>
  </body>
</html>`;
}
