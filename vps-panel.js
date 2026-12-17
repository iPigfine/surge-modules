// Surge 6 DMIT-LAX VPS 监控面板
// 数据来自 LAX 机器上的 vps-panel agent (216.234.142.93:25775)，不经过 Komari
const ARG = {};
if (typeof $argument !== "undefined" && $argument) {
  if (typeof $argument === "string") {
    $argument.split("&").forEach((kv) => {
      const i = kv.indexOf("=");
      if (i > 0) ARG[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
    });
  } else {
    Object.assign(ARG, $argument);
  }
}
const URL = `http://216.234.142.93:25775/status?token=${ARG.TOKEN || ""}`;
const LIMIT_GB = parseFloat(ARG.TRAFFIC_LIMIT_GB || "0");

function fmt(b) {
  if (b >= 1099511627776) return (b / 1099511627776).toFixed(2) + "TB";
  if (b >= 1073741824) return (b / 1073741824).toFixed(1) + "GB";
  if (b >= 1048576) return Math.round(b / 1048576) + "MB";
  if (b >= 1024) return Math.round(b / 1024) + "KB";
  return b + "B";
}
function pct(u, t) { return t > 0 ? Math.round(u / t * 100) : 0; }
function fmtUptime(s) {
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d > 0 ? `${d}天${h}小时${m}分` : `${h}小时${m}分`;
}

$httpClient.get({ url: URL, timeout: 10 }, (err, resp, data) => {
  if (err || !data) {
    return $done({ title: "DMIT-LAX", content: "❌ 请求失败，机器可能离线", icon: "server.rack", "icon-color": "#FF3B30" });
  }
  try {
    const r = JSON.parse(data);
    const monthTotal = r.month_up + r.month_down;
    let traffic = `本月流量 ↓${fmt(r.month_down)} ↑${fmt(r.month_up)} · 合计 ${fmt(monthTotal)}`;
    if (LIMIT_GB > 0) traffic += ` / ${LIMIT_GB}GB (${pct(monthTotal, LIMIT_GB * 1073741824)}%)`;
    const content = [
      `CPU ${Math.round(r.cpu)}% · 负载 ${r.load[0].toFixed(2)} / ${r.load[1].toFixed(2)} / ${r.load[2].toFixed(2)}`,
      `内存 ${fmt(r.mem_used)} / ${fmt(r.mem_total)} (${pct(r.mem_used, r.mem_total)}%)`,
      `磁盘 ${fmt(r.disk_used)} / ${fmt(r.disk_total)} (${pct(r.disk_used, r.disk_total)}%)`,
      traffic,
      `实时 ↓${fmt(r.down_speed)}/s ↑${fmt(r.up_speed)}/s`,
      `运行时长 ${fmtUptime(r.uptime)}`,
    ].join("\n");
    $done({ title: "🖥 DMIT-LAX", content, icon: "server.rack", "icon-color": "#30D158" });
  } catch (e) {
    $done({ title: "DMIT-LAX", content: "❌ 解析失败", icon: "server.rack", "icon-color": "#FF3B30" });
  }
});
