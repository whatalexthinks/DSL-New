/**
 * Forwards pointer position to parent (custom cursor) and immersive state.
 * Re-reads frameElement each event — it can be null briefly during load.
 */
(function () {
  var lastInside = null;

  function post(data) {
    try {
      if (!window.parent || window.parent === window) return;
      // Use * so localhost vs 127.0.0.1 still delivers; parent validates payload.
      window.parent.postMessage(Object.assign({ source: "alexbox" }, data), "*");
    } catch (e) {}
  }

  var pending = null;
  var rafId = null;
  function flushPointer() {
    rafId = null;
    if (!pending) return;
    var e = pending;
    pending = null;
    var fe = window.frameElement;
    if (!fe) return;
    var r = fe.getBoundingClientRect();
    post({
      type: "cursor",
      x: r.left + e.clientX,
      y: r.top + e.clientY,
    });
  }

  function forwardPointer(e) {
    pending = e;
    if (rafId != null) return;
    rafId = requestAnimationFrame(flushPointer);
  }

  // Capture on window + document + documentElement (PlayCanvas often targets canvas only)
  var opts = { passive: true, capture: true };
  ["pointermove", "pointerrawupdate", "mousemove"].forEach(function (ev) {
    window.addEventListener(ev, forwardPointer, opts);
    document.addEventListener(ev, forwardPointer, opts);
    if (document.documentElement) {
      document.documentElement.addEventListener(ev, forwardPointer, opts);
    }
  });

  function checkImmersive() {
    var btn = document.querySelector(".mouse_exit");
    if (!btn) return;
    var inside = btn.classList.contains("view");
    if (inside === lastInside) return;
    lastInside = inside;
    post({ type: "immersive", active: inside });
  }

  var obs = new MutationObserver(checkImmersive);
  function attach() {
    var btn = document.querySelector(".mouse_exit");
    if (btn) {
      obs.observe(btn, { attributes: true, attributeFilter: ["class"] });
      checkImmersive();
      return true;
    }
    return false;
  }

  if (!attach()) {
    var tries = 0;
    var id = setInterval(function () {
      tries++;
      if (attach() || tries > 80) clearInterval(id);
    }, 120);
  }
})();
