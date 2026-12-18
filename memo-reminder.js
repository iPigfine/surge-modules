// Surge 备忘录提醒：cron 到点发通知，面板显示备忘内容
function parseArg() {
  const out = {};
  const raw = typeof $argument === "string" ? $argument : "";
  raw.split("&").forEach(function (pair) {
    const i = pair.indexOf("=");
    if (i > 0) {
      const k = pair.slice(0, i).trim();
      let v = pair.slice(i + 1);
      try { v = decodeURIComponent(v); } catch (e) {}
      out[k] = v;
    }
  });
  return out;
}

const arg = parseArg();
const title = arg.TITLE || "备忘录";
const content = (arg.CONTENT || "（备忘内容为空，在模块参数里填写 CONTENT）").replace(/\\n/g, "\n");

if (typeof $trigger !== "undefined" && $trigger === "cron") {
  $notification.post(title, "", content);
  $done();
} else {
  // 面板显示；手动点面板刷新时也发一条通知，方便测试
  $done({
    title: title,
    content: content,
    icon: "note.text",
    "icon-color": "#FF9500"
  });
}
