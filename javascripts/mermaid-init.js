/*
 * Рендер Mermaid-схем для сайта.
 *
 * Material for MkDocs умеет Mermaid «из коробки», но с текущей версией
 * рантайма схемы очищались без отрисовки. Поэтому используем свой класс
 * (.mermaid-diagram), свой загрузчик и явный вызов mermaid.render().
 *
 * Схемы приходят из markdown как <pre class="mermaid-diagram"><code>…</code></pre>.
 * Mermaid не умеет рисовать прямо в <pre>, поэтому после рендера заменяем
 * элемент на <div> с готовым SVG.
 */
(function () {
  "use strict";

  var mermaidPromise = null;
  var counter = 0;

  function loadMermaid() {
    if (window.mermaid) return Promise.resolve(window.mermaid);
    if (!mermaidPromise) {
      mermaidPromise = import(
        "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs"
      ).then(function (mod) {
        var mermaid = mod.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "default",
          flowchart: { htmlLabels: true, curve: "basis" },
        });
        return mermaid;
      });
    }
    return mermaidPromise;
  }

  function showSource(node, source, error) {
    console.error("Mermaid render error:", error);
    node.textContent = source;
    node.classList.add("mermaid-error");
  }

  function renderAll() {
    var nodes = Array.prototype.slice.call(
      document.querySelectorAll(".mermaid-diagram")
    );
    if (!nodes.length) return;

    loadMermaid()
      .then(function (mermaid) {
        nodes.forEach(function (node) {
          if (node.dataset.rendered === "1") return;

          var source = (node.dataset.src || node.textContent || "").trim();
          if (!source) return;
          node.dataset.src = source;
          node.dataset.rendered = "1";

          var id = "mermaid-svg-" + ++counter;
          mermaid
            .render(id, source)
            .then(function (result) {
              var box = document.createElement("div");
              box.className = "mermaid-diagram mermaid-rendered";
              box.dataset.rendered = "1";
              box.dataset.src = source;
              box.innerHTML = result.svg;
              if (typeof result.bindFunctions === "function") {
                result.bindFunctions(box);
              }
              node.replaceWith(box);
            })
            .catch(function (error) {
              showSource(node, source, error);
            });
        });
      })
      .catch(function (error) {
        console.error("Mermaid load error:", error);
      });
  }

  // Material обновляет страницы через instant loading — подписываемся на него.
  if (window.document$) {
    window.document$.subscribe(renderAll);
  }
  document.addEventListener("DOMContentLoaded", renderAll);
  renderAll();
})();
