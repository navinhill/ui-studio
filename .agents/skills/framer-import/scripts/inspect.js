(function () {
  var panel = document.createElement("div");
  panel.id = "fx-inspect";
  document.body.appendChild(panel);
  var current = null;
  function show(el) {
    if (current) current.classList.remove("fx-hl");
    current = el;
    if (!el) { panel.style.display = "none"; return; }
    el.classList.add("fx-hl");
    var id = el.getAttribute("data-id"), ty = el.getAttribute("data-type"), nm = el.getAttribute("data-framer-name"), ov = el.getAttribute("data-code-override"), cc = el.getAttribute("data-code-component");
    panel.innerHTML = "<b>" + (ty || "node") + "</b>" + (nm ? '  "' + nm + '"' : "") + "\nid: " + (id || "-") + (ov ? "\ncode override: " + ov : "") + (cc ? "\ncode component: " + cc : "") + '\n<span class="hint">Alt+click a node to inspect · Esc to clear</span>';
    panel.style.display = "block";
  }
  document.addEventListener("click", function (e) { if (!e.altKey) return; e.preventDefault(); e.stopPropagation(); show(e.target.closest("[data-id]")); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") show(null); });
  // lite YouTube facades: swap in the real iframe on click
  document.addEventListener("click", function (e) {
    var yt = e.target.closest && e.target.closest(".cc-ext-yt[data-yt]");
    if (!yt || e.altKey) return;
    var vid = yt.getAttribute("data-yt"); if (!vid) return;
    var mute = yt.getAttribute("data-yt-mute") === "1" ? "&mute=1" : "";
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + vid + "?autoplay=1" + mute + "&rel=0";
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    f.allowFullscreen = true;
    f.title = "YouTube video";
    yt.innerHTML = ""; yt.appendChild(f);
  });
})();
