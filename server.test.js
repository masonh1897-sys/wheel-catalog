const test = require("node:test"), assert = require("node:assert"), {spawn, spawnSync} = require("node:child_process");
const PW = "test-password-123", env = {...process.env, PORT:"0", SITE_PASSWORD:PW};
let child, base;
test.before(async () => {
  child = spawn(process.execPath, ["server.js"], {cwd:__dirname, env});
  base = await new Promise(r => child.stdout.on("data", d => r("http://localhost:" + String(d).match(/\d+/)[0])));
});
test.after(() => child.kill());
const get = (p, cookie) => fetch(base + p, {redirect:"manual", headers:cookie ? {cookie} : {}});
const login = password => fetch(base + "/login", {method:"POST", redirect:"manual", body:new URLSearchParams({password})});

test("every site file needs a login", async () => {
  for (const p of ["/", "/index.html", "/wheels.js", "/app.js", "/styles.css", "/nope", "/?x=1", "//"]) {
    const r = await get(p); assert.equal(r.status, 303, p); assert.equal(r.headers.get("location"), "/login"); assert.equal(await r.text(), "");
  }
});
test("the right password opens the site, and log out clears it", async () => {
  const r = await login(PW); assert.equal(r.status, 303);
  const set = r.headers.get("set-cookie"), c = set.split(";")[0]; assert.match(set, /HttpOnly/);
  assert.match(await (await get("/", c)).text(), /Find wheels/);
  assert.equal((await get("/wheels.js", c)).status, 200);
  for (const p of ["/server.js", "/../server.js", "/%2e%2e/server.js"]) assert.equal((await get(p, c)).status, 404, p);
  assert.match((await get("/logout", c)).headers.get("set-cookie"), /Max-Age=0/);
  const [exp, sig] = c.slice(8).split(".");
  for (const bad of [`${+exp + 1}.${sig}`, `${exp}.`, `1.${sig}`, `${exp}.${sig}.x`, ""]) assert.equal((await get("/", "session=" + bad)).status, 303, bad);
});
test("health check is open", async () => assert.equal((await get("/healthz")).status, 200));
test("oversized requests are refused", async () => assert.equal((await login("x".repeat(9000))).status, 413));
test("wrong passwords are refused, then slowed", async () => {
  assert.equal((await login("wrong")).status, 401); assert.equal((await login("")).status, 401);
  const codes = []; for (let i = 0; i < 65; i++) codes.push((await login("bad" + i)).status);
  assert.ok(codes.includes(429)); assert.ok(!codes.includes(303));
});
test("will not start without a good password", () => {
  for (const p of ["", "short"]) assert.equal(spawnSync(process.execPath, ["server.js"], {cwd:__dirname, env:{...env, SITE_PASSWORD:p}, timeout:5000}).status, 1);
});
