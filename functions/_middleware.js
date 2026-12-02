// Cloudflare Pages Functions：把 17 个苹果CMS 采集接口合成一个标准 CMS 接口
// 文件名必须是 functions/_middleware.js，拦截所有路径

const SOURCES = [
  ["红牛", "https://www.hongniuzy2.com/api.php/provide/vod"],
  ["非凡", "http://ffzy.tv/api.php/provide/vod/"],
  ["非凡2", "http://ffzy5.tv/api.php/provide/vod"],
  ["非凡3", "http://api.ffzyapi.com/api.php/provide/vod"],
  ["百度云", "https://api.apibdzy.com/api.php/provide/vod"],
  ["天堂", "https://api.dyttcj.com/api.php/provide/vod"],
  ["量子", "https://lzizy1.com/api.php/provide/vod/"],
  ["豪华", "https://hhzyapi.com/api.php/provide/vod/"],
  ["360", "https://360zy.com/api.php/provide/vod"],
  ["创享", "https://ys.cxkjg.cn/api/provide/vod"],
  ["速播", "https://subocj.com/api.php/provide/vod"],
  ["猫眼", "https://api.maoyanapi.top/api.php/provide/vod"],
  ["最大", "https://api.zuidapi.com/api.php/provide/vod/json"],
  ["金鹰", "https://jyzyapi.com/provide/vod"],
  ["极速", "https://www.jisuzy.com/api.php/provide/vod"],
  ["无尽", "https://api.wujinapi.com/api.php/provide/vod"],
  ["天堂1", "http://39.105.18.5:5565/api.php/provide/vod"],
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Content-Type": "application/json; charset=utf-8",
};

async function fetchJson(base, qs, ms) {
  const url = base + (base.includes("?") ? "&" : "?") + qs;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms || 7000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": UA } });
    if (!r.ok) return null;
    const j = JSON.parse(await r.text());
    if (!j || j.code !== 1 || !Array.isArray(j.list)) return null;
    return j.list;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function uniq(list) {
  const seen = new Set();
  const out = [];
  for (const v of list) {
    if (!v || typeof v !== "object") continue;
    const k = String(v.vod_id ?? "") + "|" + String(v.vod_name ?? "") + "|" + String(v.vod_play_from ?? "");
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(v);
  }
  return out;
}

async function handle(request) {
  const u = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { headers: CORS });

  const ac = (u.searchParams.get("ac") || "videolist").toLowerCase();
  const wd = u.searchParams.get("wd") || "";
  const ids = u.searchParams.get("ids") || "";
  const pg = u.searchParams.get("pg") || "1";

  let lists;
  if (ac === "detail" && ids) {
    const qs = "ac=detail&ids=" + encodeURIComponent(ids);
    lists = await Promise.all(SOURCES.map((s) => fetchJson(s[1], qs)));
  } else if (wd) {
    const qs = "ac=videolist&wd=" + encodeURIComponent(wd) + "&pg=" + encodeURIComponent(pg);
    lists = await Promise.all(SOURCES.map((s) => fetchJson(s[1], qs)));
  } else {
    const qs = "ac=videolist&pg=" + encodeURIComponent(pg);
    lists = await Promise.all(SOURCES.map((s) => fetchJson(s[1], qs)));
  }

  const okCount = lists.filter((x) => x && x.length).length;
  const merged = uniq([].concat(...lists.filter(Boolean)));
  const capped = merged.slice(0, 300);

  const body = {
    code: 1,
    msg: "数据列表",
    page: Number(pg) || 1,
    pagecount: 1,
    limit: String(capped.length),
    total: merged.length,
    list: capped,
  };
  return new Response(JSON.stringify(body), {
    headers: Object.assign({}, CORS, { "X-Sources-OK": String(okCount) }),
  });
}

export async function onRequest(context) {
  return handle(context.request);
}
