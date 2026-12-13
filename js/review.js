// The teammates' chat bar. Open the deck with ?review=<key> and a bar appears: type (or say)
// what should change on the beat you're looking at, and it's sent to Claude Code, which edits the
// deck and republishes it. Without ?review the audience never sees any of this.
import { REVIEW } from "./config.js";

const MAX_CHARS = 1200;
const CLOSE_AFTER_SENT_MS = 2200;
const params = new URLSearchParams(location.search);
const KEY = params.get("review") ?? "";

let here = { index: 0, beat: null };

const $ = (sel) => document.querySelector(sel);

function panelHtml() {
  return `
  <button type="button" class="rv-open" aria-expanded="false">Edit with Claude</button>
  <form class="rv-panel" hidden>
    <p class="rv-where"></p>
    <p class="rv-line"></p>
    <textarea class="rv-text" rows="3" maxlength="${MAX_CHARS}" placeholder="What should change on this beat?"></textarea>
    <div class="rv-row">
      <button type="button" class="rv-mic" aria-label="Dictate">Speak</button>
      <p class="rv-status" role="status"></p>
      <button type="submit" class="rv-send">Send</button>
    </div>
  </form>`;
}

function setStatus(text, tone = "") {
  const el = $(".rv-status");
  el.textContent = text;
  el.dataset.tone = tone;
}

function paintWhere() {
  if (!here.beat) return;
  $(".rv-where").textContent = `Beat ${here.index + 1} · ${here.beat.id}`;
  $(".rv-line").textContent = here.beat.vo ? `“${here.beat.vo}”` : "";
}

function setOpen(open) {
  $(".rv-panel").hidden = !open;
  $(".rv-open").setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("reviewing-open", open);
  if (open) { paintWhere(); $(".rv-text").focus(); }
}

async function send(text) {
  if (!REVIEW.endpoint) throw new Error("The chat bar isn't connected yet. Ask Matthew to finish the setup.");
  let response;
  try {
    response = await fetch(REVIEW.endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        key: KEY,
        beat: here.index + 1,
        beatId: here.beat?.id,
        script: here.beat?.vo ?? "",
        page: location.href.split("?")[0],
        text,
      }),
    });
  } catch {
    throw new Error("Couldn't reach Claude. Check the connection and try again.");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Something went wrong. Try again.");
  return body;
}

function wireDictation() {
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  const mic = $(".rv-mic");
  if (!Recognition) { mic.hidden = true; return; }
  let live = null;
  mic.addEventListener("click", () => {
    if (live) { live.stop(); return; }
    live = new Recognition();
    live.lang = "en-US";
    live.interimResults = false;
    live.continuous = true;
    live.onresult = (e) => {
      const said = [...e.results].slice(e.resultIndex).map((r) => r[0].transcript).join(" ").trim();
      const box = $(".rv-text");
      box.value = `${box.value} ${said}`.trim();
    };
    live.onend = () => { live = null; mic.textContent = "Speak"; };
    live.onerror = () => setStatus("The mic didn't work. Type instead.", "bad");
    live.start();
    mic.textContent = "Stop";
  });
}

export function startReview() {
  if (!KEY) return;
  document.body.classList.add("reviewing");
  const host = document.createElement("div");
  host.className = "review";
  host.innerHTML = panelHtml();
  document.body.append(host);

  document.addEventListener("beatchange", (e) => { here = e.detail; paintWhere(); });
  $(".rv-open").addEventListener("click", () => setOpen($(".rv-panel").hidden));
  host.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape") setOpen(false);
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) $(".rv-panel").requestSubmit();
  });
  wireDictation();

  $(".rv-panel").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $(".rv-text").value.trim();
    if (!text) return;
    setStatus("Sending…");
    $(".rv-send").disabled = true;
    try {
      const result = await send(text);
      $(".rv-text").value = "";
      setStatus(result.message ?? "Sent. Claude is on it; the deck updates in a few minutes.", "good");
      setTimeout(() => setOpen(false), CLOSE_AFTER_SENT_MS);
    } catch (error) {
      setStatus(error.message, "bad");
    } finally {
      $(".rv-send").disabled = false;
    }
  });
}
