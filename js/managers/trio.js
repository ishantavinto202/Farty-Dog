/* ============================================================
   ===  TRIO EVENT BRIDGE — shared schema, do not rename  =====
   In the app, WKWebView listens on messageHandlers.trio.
   In prototyping, events land in the console.
   ============================================================ */
const SESSION_ID = "sess_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
function trioEmit(objective_id, progress_delta, extra) {
  const evt = Object.assign({
    game_id: "farty_dog_v1",
    level: LEVEL,
    objective_id: objective_id,
    progress_delta: progress_delta,
    session_id: SESSION_ID,
    ts: Date.now()
  }, extra || {});
  try {
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.trio) {
      window.webkit.messageHandlers.trio.postMessage(evt);
      return;
    }
  } catch (e) {}
  console.log("[TRIO_EVENT]", JSON.stringify(evt));
}

