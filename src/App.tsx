import { useState } from "react";

type ElementKind = "heading" | "text" | "button" | "image" | "container";

type ProjectElement = {
  id: string;
  kind: ElementKind;
  name: string;
  content: string;
};

const initialElements: ProjectElement[] = [
  { id: "welcome-title", kind: "heading", name: "Heading", content: "Build something great." },
  { id: "welcome-text", kind: "text", name: "Text", content: "Your next web project starts here." },
  { id: "welcome-button", kind: "button", name: "Button", content: "Get started" },
];

const elementLabels: Record<ElementKind, string> = {
  heading: "Heading",
  text: "Text",
  button: "Button",
  image: "Image",
  container: "Container",
};

function App() {
  const [elements, setElements] = useState(initialElements);
  const [selectedId, setSelectedId] = useState<string | null>("welcome-title");
  const [projectName, setProjectName] = useState("Untitled project");
  const [activeView, setActiveView] = useState<"editor" | "preview">("editor");

  const selected = elements.find((element) => element.id === selectedId) ?? null;

  function addElement(kind: ElementKind) {
    const id = `${kind}-${Date.now()}`;
    const newElement: ProjectElement = {
      id,
      kind,
      name: elementLabels[kind],
      content:
        kind === "heading" ? "New heading" :
        kind === "text" ? "Write something..." :
        kind === "button" ? "Button" :
        kind === "image" ? "Image placeholder" : "Container",
    };
    setElements((current) => [...current, newElement]);
    setSelectedId(id);
    setActiveView("editor");
  }

  function updateSelectedContent(content: string) {
    if (!selectedId) return;
    setElements((current) =>
      current.map((element) => element.id === selectedId ? { ...element, content } : element),
    );
  }

  function removeSelected() {
    if (!selectedId) return;
    setElements((current) => current.filter((element) => element.id !== selectedId));
    setSelectedId(null);
  }

  return (
    <main className="studio-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">A</div>
          <div className="brand-name">aiblok<span>studio</span></div>
        </div>
        <div className="project-title">
          <input
            aria-label="Project name"
            value={projectName}
            onChange={(event) => setProjectName(event.target.value)}
          />
          <span className="save-state"><i /> Local workspace</span>
        </div>
        <div className="top-actions">
          <button className="quiet-button" type="button" onClick={() => setActiveView("editor")}>Editor</button>
          <button className="primary-button" type="button" onClick={() => setActiveView("preview")}>Preview <span>↗</span></button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-panel panel">
          <div className="panel-heading">
            <span>ELEMENTS</span>
            <span className="panel-count">{elements.length}</span>
          </div>
          <div className="element-grid">
            <button type="button" onClick={() => addElement("heading")}><b>H</b><span>Heading</span></button>
            <button type="button" onClick={() => addElement("text")}><b>¶</b><span>Text</span></button>
            <button type="button" onClick={() => addElement("button")}><b>▰</b><span>Button</span></button>
            <button type="button" onClick={() => addElement("image")}><b>▧</b><span>Image</span></button>
            <button type="button" onClick={() => addElement("container")}><b>□</b><span>Container</span></button>
          </div>

          <div className="panel-heading hierarchy-heading">
            <span>HIERARCHY</span>
            <span className="muted-icon">⌘</span>
          </div>
          <div className="hierarchy-list">
            <div className="tree-root"><span>⌄</span> Page</div>
            {elements.map((element) => (
              <button
                className={`tree-item ${selectedId === element.id ? "selected" : ""}`}
                key={element.id}
                type="button"
                onClick={() => { setSelectedId(element.id); setActiveView("editor"); }}
              >
                <span className="tree-symbol">{element.kind === "heading" ? "H" : element.kind === "text" ? "¶" : element.kind === "button" ? "▰" : element.kind === "image" ? "▧" : "□"}</span>
                <span>{element.name}</span>
              </button>
            ))}
            {elements.length === 0 && <p className="empty-hint">Add an element to begin.</p>}
          </div>
          <div className="left-panel-footer"><span className="status-dot" /> All changes are local</div>
        </aside>

        <section className="center-panel">
          <div className="canvas-toolbar">
            <div className="view-tabs">
              <button className={activeView === "editor" ? "active" : ""} onClick={() => setActiveView("editor")} type="button">Design</button>
              <button className={activeView === "preview" ? "active" : ""} onClick={() => setActiveView("preview")} type="button">Preview</button>
            </div>
            <div className="viewport-control"><span>▣</span> Desktop <span className="chevron">⌄</span></div>
            <div className="zoom-control">− <span>100%</span> +</div>
          </div>

          <div className="canvas-stage">
            <div className={`page-canvas ${activeView === "preview" ? "preview-mode" : ""}`}>
              <div className="canvas-page-label">HOME PAGE <span>·</span> 1440 PX</div>
              <div className="page-content">
                {elements.map((element) => {
                  const common = {
                    className: `canvas-element ${selectedId === element.id && activeView === "editor" ? "is-selected" : ""}`,
                    onClick: () => { if (activeView === "editor") setSelectedId(element.id); },
                    key: element.id,
                  };
                  if (element.kind === "heading") return <h1 {...common}>{element.content}</h1>;
                  if (element.kind === "text") return <p {...common}>{element.content}</p>;
                  if (element.kind === "button") return <button {...common} type="button">{element.content}</button>;
                  if (element.kind === "image") return <div {...common} className={`${common.className} image-placeholder`}><span>▧</span>{element.content}</div>;
                  return <div {...common} className={`${common.className} container-placeholder`}>{element.content}</div>;
                })}
                {elements.length === 0 && <div className="canvas-empty">Your page is empty.<br /><span>Add an element from the left panel.</span></div>}
              </div>
            </div>
          </div>
          <div className="canvas-footer"><span>●</span> {activeView === "preview" ? "Preview mode" : "Design mode"} <span className="footer-divider">/</span> {elements.length} elements</div>
        </section>

        <aside className="right-panel panel">
          <div className="panel-heading"><span>INSPECTOR</span><span className="muted-icon">☷</span></div>
          {selected ? (
            <div className="inspector-content">
              <div className="selected-type"><span className="type-icon">{selected.kind === "heading" ? "H" : selected.kind === "text" ? "¶" : selected.kind === "button" ? "▰" : selected.kind === "image" ? "▧" : "□"}</span><div><strong>{selected.name}</strong><small>{selected.kind} element</small></div></div>
              <label className="field-label" htmlFor="element-name">Layer name</label>
              <input id="element-name" className="text-field" value={selected.name} onChange={(event) => setElements((current) => current.map((element) => element.id === selected.id ? { ...element, name: event.target.value } : element))} />
              <label className="field-label" htmlFor="element-content">Content</label>
              <textarea id="element-content" className="text-field content-field" value={selected.content} onChange={(event) => updateSelectedContent(event.target.value)} />
              <div className="inspector-section"><span>LAYOUT</span><small>Coming in the next milestone</small></div>
              <div className="inspector-section"><span>APPEARANCE</span><small>Coming in the next milestone</small></div>
              <button className="danger-button" type="button" onClick={removeSelected}>Delete element</button>
            </div>
          ) : (
            <div className="inspector-empty"><div>◇</div><strong>Nothing selected</strong><span>Select an element on the canvas or in the hierarchy.</span></div>
          )}
        </aside>
      </div>
      <footer className="statusbar"><span>AIBLOK STUDIO <b>0.1.0</b></span><span>Visual workspace prototype</span><span>Ready</span></footer>
    </main>
  );
}

export default App;