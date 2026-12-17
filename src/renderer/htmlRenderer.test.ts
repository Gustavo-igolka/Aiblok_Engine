import { describe, expect, it } from "vitest";
import { createProject } from "../core/model/project";
import { renderProjectHtml } from "./htmlRenderer";

describe("renderProjectHtml", () => {
  it("creates a complete HTML document and renders supported elements", () => {
    const project = createProject("Demo site");
    const html = renderProjectHtml(project);

    expect(html).toContain("<!doctype html>");
    expect(html).toContain("<title>Demo site</title>");
    expect(html).toContain("<h1 class=\"element element-heading\">Build something great.</h1>");
    expect(html).toContain("<p class=\"element element-text\">Your next web project starts here.</p>");
    expect(html).toContain("<button class=\"element element-button\" type=\"button\">Get started</button>");
  });

  it("escapes user content and project titles", () => {
    const project = createProject("<script>alert('x')</script>");
    project.elements = [{
      id: "unsafe",
      kind: "text",
      name: "Text",
      content: "<img src=x onerror=alert(1)> & \"quoted\"",
    }];
    const html = renderProjectHtml(project);

    expect(html).toContain("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt; &amp; &quot;quoted&quot;");
    expect(html).not.toContain("<img src=x onerror");
  });

  it("renders image and container placeholders without injecting markup", () => {
    const project = createProject();
    project.elements = [
      { id: "image", kind: "image", name: "Image", content: "Cover image" },
      { id: "container", kind: "container", name: "Container", content: "Section content" },
    ];
    const html = renderProjectHtml(project);
    expect(html).toContain('role="img" aria-label="Cover image"');
    expect(html).toContain('<section class="element element-container">Section content</section>');
  });
});
