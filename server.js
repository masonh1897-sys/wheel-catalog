// Serves the files in site/ only to visitors who have entered the shared password.
// The password comes from the SITE_PASSWORD environment variable. Never write it in this repository.
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");

const PASSWORD = process.env.SITE_PASSWORD || "";
if (PASSWORD.length < 10) {
  console.error("Set the SITE_PASSWORD environment variable to a password of at least 10 characters.");
  process.exit(1);
}
const DAYS = 7, COOKIE = "session", SECURE = process.env.RENDER || process.env.NODE_ENV === "production" ? "; Secure" : "";
const key = crypto.scryptSync(PASSWORD, "wheel-catalog-session", 32); // a new password signs everyone out
const mac = s => crypto.createHmac("sha256", key).update(s).digest();
const same = (a, b) => crypto.timingSafeEqual(mac(a), mac(b));

const TYPES = {".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp"};
const ROOT = path.join(__dirname, "site"), files = new Map();
for (const f of fs.readdirSync(ROOT, {recursive:true})) {
  const full = path.join(ROOT, f), type = TYPES[path.extname(f).toLowerCase()];
  if (type && fs.statSync(full).isFile()) files.set("/" + f.split(path.sep).join("/"), {type, body:fs.readFileSync(full)});
}
files.set("/", files.get("/index.html"));

const newSession = () => { const exp = String(Date.now() + DAYS * 864e5); return `${exp}.${mac("session:" + exp).toString("hex")}` };
function signedIn(req) {
  const c = (req.headers.cookie || "").split(/;\s*/).find(x => x.startsWith(COOKIE + "="));
  const [exp, sig, extra] = (c || "").slice(COOKIE.length + 1).split(".");
  return !!sig && extra === undefined && /^\d+$/.test(exp) && +exp > Date.now() && same(sig, mac("session:" + exp).toString("hex"));
}

// At most 30 wrong passwords a minute across all visitors
let wrong = 0, minute = 0;
const blocked = () => { const m = Math.floor(Date.now() / 6e4); if (m !== minute) { minute = m; wrong = 0 } return wrong >= 30 };

const loginPage = msg => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Log in</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:#cf2318;color:#1a1716;font:16px/1.5 Saira,system-ui,sans-serif}
main{background:#fff;border-radius:6px;padding:32px;width:100%;max-width:380px}h1{margin:0 0 6px;font-size:32px;line-height:1.05}p{margin:0 0 20px}label{display:block;font-weight:600}
input,button{width:100%;min-height:46px;font:inherit;border-radius:4px;margin-top:6px}input{border:1px solid #8d8580;padding:0 12px;background:#fff;color:inherit}
button{margin-top:16px;border:0;background:#1a1716;color:#fff;font-weight:600;cursor:pointer}:focus-visible{outline:3px solid #cf2318;outline-offset:2px}.err{color:#a5170e;font-weight:600;margin:14px 0 0}
</style></head><body><main><h1>Wheel catalog</h1><p>Enter the password to see the site.</p><form method="post" action="/login"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus>${msg ? `<p class="err" role="alert">${msg}</p>` : ""}<button>Log in</button></form></main></body></html>`;

const server = http.createServer((req, res) => {
  const send = (code, body = "", h = {}) => {
    res.writeHead(code, {"Cache-Control":"no-store", "X-Content-Type-Options":"nosniff", "X-Frame-Options":"DENY", "Referrer-Policy":"same-origin", "X-Robots-Tag":"noindex", ...h});
    res.end(req.method === "HEAD" ? undefined : body);
  };
  const html = (code, msg) => send(code, loginPage(msg), {"Content-Type":TYPES[".html"]});
  const go = (to, cookie) => send(303, "", {Location:to, ...(cookie && {"Set-Cookie":cookie})});
  const url = req.url.split("?")[0], get = req.method === "GET" || req.method === "HEAD";

  if (url === "/healthz" && get) return send(200, "ok");
  if (url === "/login" && req.method === "POST") {
    let body = "", big = false;
    req.on("data", d => { if (big) return; body += d; if (body.length > 4096) { big = true; send(413, "Too large", {Connection:"close"}) } });
    req.on("end", () => {
      if (big) return;
      if (blocked()) return html(429, "Too many wrong passwords. Wait a minute and try again.");
      if (!same(new URLSearchParams(body).get("password") || "", PASSWORD)) { wrong++; return html(401, "That password is not right. Try again.") }
      go("/", `${COOKIE}=${newSession()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DAYS * 86400}${SECURE}`);
    });
    return;
  }
  if (!get) return send(405, "Method not allowed");
  if (url === "/logout") return go("/login", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${SECURE}`);
  const ok = signedIn(req);
  if (url === "/login") return ok ? go("/") : html(200);
  if (!ok) return go("/login");
  const f = files.get(url);
  return f ? send(200, f.body, {"Content-Type":f.type}) : send(404, "Page not found", {"Content-Type":"text/plain"});
});
server.listen(process.env.PORT || 3000, "0.0.0.0", () => console.log("Listening on port " + server.address().port));
