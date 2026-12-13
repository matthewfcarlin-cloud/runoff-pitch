// Receives a teammate's request from the deck's chat bar and files it as a GitHub issue
// labelled "deck-edit". A GitHub Action (../.github/workflows/deck-edit.yml) then has Claude Code
// make the change and push it, and GitHub Pages republishes the deck.
//
// Secrets (wrangler secret put …): REVIEW_KEY, GITHUB_TOKEN (fine-grained, Issues: write on REPO).
// Vars (wrangler.toml): REPO ("owner/name"), ALLOWED_ORIGIN (the Pages site origin).

const MAX_TEXT = 1200;
const MAX_FIELD = 300;

const json = (body, status, origin) =>
  new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type",
    },
  });

function sameKey(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const clip = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");

function validate(body) {
  const text = clip(body?.text, MAX_TEXT + 1).trim();
  if (!text) return { error: "Write what should change first." };
  if (text.length > MAX_TEXT) return { error: `Keep it under ${MAX_TEXT} characters.` };
  const beat = Number.parseInt(body.beat, 10);
  if (!Number.isInteger(beat) || beat < 1 || beat > 200) return { error: "Unknown beat." };
  return { text, beat, beatId: clip(body.beatId, 60), script: clip(body.script, MAX_FIELD) };
}

async function fileIssue(env, req) {
  const title = `Deck edit · beat ${req.beat} (${req.beatId}): ${req.text.slice(0, 60)}`;
  const body = [
    `**Beat:** ${req.beat} (\`${req.beatId}\`)`,
    req.script ? `**Spoken on this beat:** ${req.script}` : "",
    "",
    "**Request:**",
    "",
    req.text.split("\n").map((l) => `> ${l}`).join("\n"),
  ].join("\n");
  const res = await fetch(`https://api.github.com/repos/${env.REPO}/issues`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "runoff-deck-feedback",
    },
    body: JSON.stringify({ title, body, labels: ["deck-edit"] }),
  });
  if (!res.ok) {
    console.error("GitHub issue failed", res.status, await res.text());
    throw new Error("github");
  }
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN;
    if (request.method === "OPTIONS") return json({}, 204, origin);
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/feedback") return json({ error: "Not found." }, 404, origin);

    const body = await request.json().catch(() => null);
    if (!sameKey(body?.key, env.REVIEW_KEY)) return json({ error: "This review link isn't valid." }, 403, origin);
    const req = validate(body);
    if (req.error) return json({ error: req.error }, 400, origin);

    try {
      await fileIssue(env, req);
    } catch {
      return json({ error: "Couldn't hand it to Claude. Try again in a minute." }, 502, origin);
    }
    return json({ message: "Sent. Claude is on it; the deck updates in a few minutes." }, 200, origin);
  },
};
