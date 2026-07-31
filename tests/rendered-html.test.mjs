import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the playable campaign shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>余烬王冠｜霜河的黎明<\/title>/i);
  assert.match(html, /余烬王冠/);
  assert.match(html, /霜河的黎明/);
  assert.match(html, /击败瓦林/);
  assert.match(html, /败北条件：凯尔战败/);
  assert.match(html, /og:image/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Building your site/i);
});

test("removes disposable starter UI and keeps game metadata", async () => {
  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /forecastCombat/);
  assert.match(page, /resolveCombat/);
  assert.match(page, /simulateEnemyTurn/);
  assert.match(page, /weaponAdvantage/);
  assert.match(page, /performTalk/);
  assert.match(page, /seizeGate/);
  assert.match(page, /开始战斗/);
  assert.match(page, /dynamic = "force-static"/);
  assert.match(layout, /lang="zh-CN"/);
  assert.match(layout, /themeColor:\s*"#121a23"/);
  assert.match(layout, /openGraph/);
  assert.match(layout, /og\.png/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  await assert.rejects(access(new URL("app/_sites-preview", templateRoot)));
  await access(new URL("public/og.png", templateRoot));
});
