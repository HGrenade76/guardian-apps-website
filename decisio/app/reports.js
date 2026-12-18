/* DECISIO on the web: action reports (register, by person, overdue, overdue history).
   app.js builds a plain report model; this file turns it into a pdfmake document in the Dec 2026 brand:
   graphite band, gold rule and accents, no blue. Landscape Letter so the tables have room. */
(function (root) {
  "use strict";

  const C = {
    ink: "#1C1C1A", ink2: "#2C2C2E", gold: "#D4A84A", goldTx: "#8A6516", white: "#FFFFFF", text: "#1E1E28", text2: "#5F5E59",
    light: "#96969E", border: "#E5E4E0", bg: "#F7F7F5", red: "#B3261E", green: "#2E7D32",
  };
  const APP_STORE = "https://apps.apple.com/us/app/decisio-ai/id6759219287";
  const PW = 792, PH = 612, ML = 40, MR = 40, CW = PW - ML - MR, BAND = 92;

  const tint = (hex, a) => {
    const n = parseInt(hex.slice(1), 16), ch = (v) => Math.round(255 - (255 - v) * a).toString(16).padStart(2, "0");
    return "#" + ch(n >> 16) + ch((n >> 8) & 255) + ch(n & 255);
  };
  const TONE = {
    Open: C.goldTx, "In Progress": C.text2, Blocked: C.red, Done: C.green, Cancelled: C.light,
    Low: C.light, Medium: C.text2, High: C.goldTx, Urgent: C.red, "Still open": C.red, "Closed late": C.goldTx,
  };
  const clean = (s) => String(s == null ? "" : s).trim();

  function pill(t) {
    const c = TONE[t] || C.text2;
    return { text: ` ${t} `, fontSize: 7.5, bold: true, color: c, background: tint(c, 0.12), noWrap: true };
  }

  // Cell values: a string, or { t, sub, red, bold }.
  function cell(v, col) {
    const o = v && typeof v === "object" ? v : { t: v };
    if (o.t == null || o.t === "") return { text: "–", fontSize: 8.5, color: C.light, alignment: col.type === "num" ? "right" : "left" };
    if (col.type === "pill") return pill(String(o.t));
    const main = { text: String(o.t), fontSize: col.type === "action" ? 9 : 8.5, color: o.red ? C.red : C.text, bold: !!o.bold || col.type === "owner" };
    if (col.type === "num") Object.assign(main, { alignment: "right", bold: true });
    if (!o.sub) return main;
    return { stack: [main, { text: String(o.sub), fontSize: 7.5, color: o.red ? C.red : C.light, margin: [0, 2, 0, 0], alignment: main.alignment }] };
  }

  function sectionHeader(s) {
    const stack = [{
      table: { widths: [3, "*"], body: [[{ text: "", fillColor: C.gold }, { text: s.title, fontSize: 13, bold: true, color: C.ink, margin: [8, -1, 0, 0] }]] },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 2, paddingBottom: () => 2 },
    }];
    if (s.sub) stack.push({ text: s.sub, fontSize: 8.5, color: C.text2, margin: [11, 3, 0, 0] });
    return { headlineLevel: 1, unbreakable: true, margin: [0, 8, 0, 8], stack };
  }

  function table(s) {
    const head = s.cols.map((c) => ({ text: c.label.toUpperCase(), fontSize: 7, bold: true, color: C.gold, characterSpacing: 0.8, alignment: c.type === "num" ? "right" : "left" }));
    const body = [head], fills = [C.ink];
    s.rows.forEach((r, i) => {
      body.push(s.cols.map((c) => cell(r.cells[c.key], c)));
      fills.push(r.tone === "red" ? tint(C.red, 0.06) : i % 2 ? C.bg : null);
    });
    return {
      margin: [0, 0, 0, 14],
      table: { headerRows: 1, dontBreakRows: true, widths: s.cols.map((c) => c.w || "*"), body },
      layout: {
        hLineWidth: (i, node) => (i === 0 || i === 1 ? 0 : i === node.table.body.length ? 0.75 : 0.4),
        hLineColor: (i, node) => (i === node.table.body.length ? C.gold : C.border), vLineWidth: () => 0,
        fillColor: (i) => fills[i],
        paddingLeft: () => 6, paddingRight: () => 6, paddingTop: (i) => (i ? 6 : 7), paddingBottom: (i) => (i ? 6 : 7),
      },
    };
  }

  function kpiBand(kpis) {
    return {
      unbreakable: true, margin: [0, 0, 0, 10], columnGap: 8,
      columns: kpis.map((k) => ({
        table: { widths: [3, "*"], body: [[
          { text: "", fillColor: k.tone === "red" && k.n ? C.red : C.gold },
          { fillColor: C.bg, margin: [10, 7, 6, 8], stack: [
            { text: String(k.n), fontSize: 20, bold: true, color: k.tone === "red" && k.n ? C.red : C.ink },
            { text: k.label.toUpperCase(), fontSize: 6.5, bold: true, color: C.text2, characterSpacing: 0.8, margin: [0, 3, 0, 0] },
          ] },
        ]] },
        layout: "noBorders",
      })),
    };
  }

  function doc(m) {
    const gen = m.generated || new Date();
    const genStr = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(gen);
    const who = clean(m.reporter) ? `Prepared by ${clean(m.reporter)}${clean(m.org) ? " · " + clean(m.org) : ""}` : "DECISIO.ai";
    const content = [
      { text: m.kicker.toUpperCase(), fontSize: 9, bold: true, color: C.gold, characterSpacing: 2.5, absolutePosition: { x: ML, y: 20 } },
      { text: m.title, fontSize: 21, bold: true, color: C.white, absolutePosition: { x: ML, y: 34 } },
      { text: m.scope, fontSize: 9, color: "#B7B6B0", absolutePosition: { x: ML, y: 62 } },
      { text: who, fontSize: 8.5, color: "#B7B6B0", alignment: "right", absolutePosition: { x: ML, y: 22 }, width: CW },
      { text: genStr, fontSize: 8.5, color: "#8E8D88", alignment: "right", absolutePosition: { x: ML, y: 35 }, width: CW },
      { text: "", margin: [0, BAND - 46, 0, 0] },
    ];
    if (m.kpis && m.kpis.length) content.push(kpiBand(m.kpis));
    if (m.note) content.push({ text: m.note, fontSize: 8, italics: true, color: C.text2, margin: [0, 0, 0, 6] });
    m.sections.forEach((s) => {
      content.push(sectionHeader(s));
      content.push(s.rows.length ? table(s) : { text: s.empty || "Nothing to report.", fontSize: 9, color: C.light, margin: [11, 0, 0, 14] });
    });

    return {
      pageSize: "LETTER", pageOrientation: "landscape",
      pageMargins: [ML, 46, MR, 44],
      info: { title: `${m.title} · ${m.scope}`, author: clean(m.reporter) || "DECISIO.ai", creator: "DECISIO.ai" },
      defaultStyle: { font: "Roboto", fontSize: 9, color: C.text },
      background(page) {
        return page === 1
          ? { canvas: [{ type: "rect", x: 0, y: 0, w: PW, h: BAND, color: C.ink }, { type: "rect", x: 0, y: BAND, w: PW, h: 2.5, color: C.gold }] }
          : { canvas: [{ type: "rect", x: 0, y: 0, w: PW, h: 28, color: C.ink }, { type: "rect", x: 0, y: 28, w: PW, h: 1, color: C.gold }] };
      },
      header(page) {
        if (page === 1) return null;
        return { margin: [ML, 10, MR, 0], columns: [
          { text: m.kicker.toUpperCase(), fontSize: 7.5, bold: true, color: C.gold, characterSpacing: 2, width: "auto" },
          { text: `${m.title} · ${m.scope}`, fontSize: 7.5, color: "#B7B6B0", alignment: "right" },
        ] };
      },
      footer(page, pages) {
        return { margin: [ML, 12, MR, 0], stack: [
          { canvas: [{ type: "line", x1: 0, y1: 0, x2: CW, y2: 0, lineWidth: 0.5, lineColor: C.border }] },
          { margin: [0, 6, 0, 0], columns: [
            { text: [{ text: "DECISIO", bold: true, color: C.ink, characterSpacing: 1 }, { text: ".ai", color: C.goldTx }, { text: clean(m.reporter) ? `  ·  ${who}` : "", color: C.light }], link: APP_STORE, fontSize: 7 },
            { text: "INTERNAL", fontSize: 7, bold: true, color: C.light, characterSpacing: 2, alignment: "center" },
            { text: `Page ${page} of ${pages}`, fontSize: 7, color: C.light, alignment: "right" },
          ] },
        ] };
      },
      pageBreakBefore(node) { return node.headlineLevel === 1 && node.startPosition.top > PH - 44 - 90; },
      content,
    };
  }

  function fileName(m) {
    const base = String(m.title || "Report").replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/ +/g, "_");
    const g = m.generated || new Date();
    return `DECISIO_${base}_${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, "0")}-${String(g.getDate()).padStart(2, "0")}.pdf`;
  }

  function cover(m) {
    const L = [`${m.title}`, m.scope, ""];
    if (m.kpis && m.kpis.length) { m.kpis.forEach((k) => L.push(`  • ${k.label}: ${k.n}`)); L.push(""); }
    L.push("The full report is attached as a PDF.", "");
    if (clean(m.reporter)) { L.push(clean(m.reporter)); if (clean(m.org)) L.push(clean(m.org)); L.push(""); }
    L.push("Generated by DECISIO.ai");
    return L.join("\n");
  }

  const api = { doc, fileName, cover };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DXActionReport = api;
})(typeof window !== "undefined" ? window : globalThis);
