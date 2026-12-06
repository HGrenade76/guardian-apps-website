/* DECISIO on the web: meeting reports.
   A port of the app's SessionReportService (PDF) and its cover message and plain-text report, so a report
   sent from the web looks and reads like one sent from the iPhone. Builds a pdfmake document definition;
   app.js loads pdfmake on first use and turns it into a PDF. */
(function (root) {
  "use strict";

  const C = {
    // Graphite since Dec 2026, matching the app's PrintPalette: no blue or orange; gold is the accent.
    navy: "#1C1C1A", gold: "#D4A84A", white: "#FFFFFF", text: "#1E1E28", text2: "#64646E", light: "#96969E",
    border: "#E5E4E0", bg: "#F7F7F5", red: "#B3261E", green: "#2E7D32", orange: "#8A6516", blue: "#5F5E59",
  };
  const APP_STORE = "https://apps.apple.com/us/app/decisio-ai/id6759219287";
  const PAGE_W = 612, PAGE_H = 792, ML = 50, MR = 50, CW = PAGE_W - ML - MR;

  // Hex color blended toward white, for the app's 0.12 / 0.15 alpha tints on a white page.
  const tint = (hex, a) => {
    const n = parseInt(hex.slice(1), 16), ch = (v) => Math.round(255 - (255 - v) * a).toString(16).padStart(2, "0");
    return "#" + ch(n >> 16) + ch((n >> 8) & 255) + ch(n & 255);
  };

  const DECISION = { Active: C.green, Resolved: "#D4A84A", Reversed: C.red, Superseded: C.light };
  const STATUS = { Open: C.orange, "In Progress": C.blue, Blocked: C.red, Done: C.green, Cancelled: C.light };
  const PRIORITY = { Low: C.light, Medium: C.blue, High: C.orange, Urgent: C.red };
  const PRI_ORDER = { Urgent: 4, High: 3, Medium: 2, Low: 1 };

  function confidentiality(raw) {
    const v = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!v || v === "internal") return null;
    if (v.startsWith("highly")) return { label: "HIGHLY CONFIDENTIAL", color: C.red };
    if (v.startsWith("confidential")) return { label: "CONFIDENTIAL", color: C.orange };
    if (v.startsWith("client")) return { label: "CLIENT-SAFE", color: C.green };
    if (v.startsWith("public")) return { label: "PUBLIC", color: C.green };
    return null;
  }

  const fmt = (d, o) => (d ? new Intl.DateTimeFormat("en-GB", o).format(d) : "");
  const longDate = (d) => fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const dmy = (d) => fmt(d, { day: "numeric", month: "short", year: "numeric" });
  const usLong = (d) => (d ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(d) : "");
  const usMed = (d) => (d ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d) : "");
  const time = (d) => (d ? new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d) : "");
  const dur = (s) => {
    s = Math.round(s || 0);
    if (!s) return "-";
    const m = Math.floor(s / 60);
    if (m < 1) return `${s}s`;
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`;
  };
  const isOverdue = (a) => !!a.due && a.due < new Date() && a.status !== "Done" && a.status !== "Cancelled";
  const isOpenish = (a) => a.status === "Open" || a.status === "In Progress";
  const clean = (s) => String(s == null ? "" : s).trim();
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

  function pill(text, color) {
    return { text: ` ${text} `, fontSize: 8, bold: true, color, background: tint(color, 0.12), noWrap: true };
  }

  function sectionHeader(title) {
    return {
      headlineLevel: 1, unbreakable: true, margin: [0, 6, 0, 10],
      table: { widths: [3, "*"], body: [[{ text: "", fillColor: C.gold }, { text: title, fontSize: 15, bold: true, color: C.navy, margin: [9, -2, 0, 0] }]] },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 2, paddingBottom: () => 2 },
    };
  }

  function bullet(text) {
    return { margin: [0, 0, 0, 7], columns: [{ width: 20, text: "•", color: C.gold, fontSize: 10, margin: [4, 0, 0, 0] }, { text, fontSize: 10, color: C.text }] };
  }

  function callout(eyebrow, body, accent) {
    return {
      margin: [0, 0, 0, 12], unbreakable: true,
      table: { widths: [4, "*"], body: [[
        { text: "", fillColor: accent },
        { fillColor: C.navy, margin: [12, 9, 16, 11], stack: [
          { text: eyebrow, fontSize: 9, bold: true, color: accent, characterSpacing: 2, margin: [0, 0, 0, 5] },
          { text: body, fontSize: 12.5, color: C.white, lineHeight: 1.15 },
        ] },
      ]] },
      layout: "noBorders",
    };
  }

  const divider = (m) => ({ canvas: [{ type: "line", x1: 0, y1: 0, x2: CW, y2: 0, lineWidth: 0.5, lineColor: C.border }], margin: m || [0, 0, 0, 12] });

  // Table look shared by Decisions and Actions: navy header, zebra rows, hairline at the bottom.
  function tableLayout(rowFill) {
    return {
      hLineWidth: (i, node) => (i === node.table.body.length ? 0.5 : 0),
      hLineColor: () => C.border, vLineWidth: () => 0,
      fillColor: (i) => (i === 0 ? C.navy : rowFill(i)),
      paddingLeft: (i) => (i === 0 ? 8 : 4), paddingRight: () => 4, paddingTop: (i) => 6, paddingBottom: (i) => 6,
    };
  }
  const th = (t) => ({ text: t, fontSize: 8, bold: true, color: C.gold, characterSpacing: 1 });

  function decisionsTable(decisions, record) {
    const body = [[th("DECISION"), th("STATUS"), th("TAGS")]], fills = [null];
    decisions.forEach((d, i) => {
      const fill = i % 2 ? C.bg : null;
      body.push([
        { text: d.text, fontSize: 10, color: C.text, margin: [4, 0, 4, 0] },
        pill(d.status || "Active", DECISION[d.status] || C.green),
        { text: (d.tags || []).join(", "), fontSize: 8, color: C.light },
      ]);
      fills.push(fill);
      if (record && clean(d.notes)) {
        body.push([{ colSpan: 3, text: "Note: " + clean(d.notes), fontSize: 9, color: C.text2, margin: [12, 0, 0, 0] }, {}, {}]);
        fills.push(fill);
      }
    });
    return { table: { headerRows: 1, dontBreakRows: true, widths: [CW * 0.65 - 12, CW * 0.2 - 8, "*"], body }, layout: tableLayout((i) => fills[i]), margin: [0, 0, 0, 12] };
  }

  // One row for a task given to several people (the extraction makes one action per owner).
  function mergeShared(actions) {
    const out = [];
    actions.forEach((a) => {
      const key = clean(a.text).toLowerCase();
      const hit = out.find((x) => clean(x.text).toLowerCase() === key && x.due === a.due && x.priority === a.priority && x.status === a.status);
      if (!hit) { out.push({ ...a }); return; }
      const o = clean(a.owner);
      if (o && !(hit.owner || "").toLowerCase().includes(o.toLowerCase())) hit.owner = hit.owner ? `${hit.owner}, ${o}` : o;
    });
    return out;
  }

  function actionsTable(actions, record, all) {
    const body = [[th("ACTION"), th("OWNER"), th("DUE DATE"), th("PRIORITY"), th("STATUS")]], fills = [null];
    actions.forEach((a, i) => {
      const od = isOverdue(a), fill = od ? tint(C.red, 0.08) : i % 2 ? C.bg : null;
      body.push([
        { text: a.text, fontSize: 10, color: C.text, margin: [4, 0, 4, 0] },
        { text: a.owner || "", fontSize: 10, bold: true, color: C.text },
        { text: a.due ? dmy(a.due) : "-", fontSize: 10, color: od ? C.red : C.text2 },
        pill(a.priority || "Medium", PRIORITY[a.priority] || C.blue),
        pill(a.status || "Open", STATUS[a.status] || C.orange),
      ]);
      fills.push(fill);
      if (record && clean(a.notes)) {
        body.push([{ colSpan: 5, text: "Note: " + clean(a.notes), fontSize: 9, color: C.text2, margin: [12, 0, 0, 0] }, {}, {}, {}, {}]);
        fills.push(fill);
      }
    });
    const counted = all || actions;
    const open = counted.filter(isOpenish).length, done = counted.filter((a) => a.status === "Done").length, od = counted.filter(isOverdue).length;
    const parts = [`${counted.length} total`];
    if (open) parts.push(`${open} open`);
    if (done) parts.push(`${done} done`);
    if (od) parts.push(`${od} overdue`);
    return [
      { table: { headerRows: 1, dontBreakRows: true, widths: [CW * 0.38 - 12, CW * 0.17 - 8, CW * 0.17 - 8, CW * 0.14 - 8, "*"], body }, layout: tableLayout((i) => fills[i]) },
      { text: parts.join("  -  "), fontSize: 9, bold: true, color: C.light, margin: [8, 4, 0, 16] },
    ];
  }

  function actionsByOwner(actions) {
    const order = [], groups = {};
    actions.forEach((a) => {
      const o = clean(a.owner) || "Unassigned";
      if (!groups[o]) { groups[o] = []; order.push(o); }
      groups[o].push(a);
    });
    if (!order.length) return [];
    const out = [sectionHeader("By Owner")];
    order.forEach((o) => {
      const items = [{ text: o, fontSize: 10, bold: true, color: C.navy, margin: [0, 0, 0, 4] }];
      groups[o].forEach((a) => {
        let meta = "";
        if (a.status === "Done") meta = "Done";
        else if (a.due) meta = isOverdue(a) ? `OVERDUE ${dmy(a.due)}` : `Due ${dmy(a.due)}`;
        items.push({ text: `•  ${a.text}`, fontSize: 10, color: C.text, margin: [14, 0, 0, meta ? 1 : 4] });
        if (meta) items.push({ text: meta, fontSize: 9, color: isOverdue(a) ? C.red : C.text2, margin: [28, 0, 0, 4] });
      });
      out.push({ stack: items, margin: [0, 0, 0, 8] });
    });
    return out;
  }

  function risksSection(risks) {
    return risks.map((r, i) => {
      const accent = r.type === "Inferred" ? C.light : C.orange;
      return {
        margin: [0, 0, 0, 4], unbreakable: true,
        table: { widths: [3, 18, "*", 50], body: [[
          { text: "", fillColor: accent },
          { text: `${i + 1}.`, fontSize: 9, bold: true, color: C.light, fillColor: C.bg, margin: [4, 1, 0, 0] },
          { text: r.text, fontSize: 10, color: C.text, fillColor: C.bg },
          { text: String(r.type || "Stated").toUpperCase(), fontSize: 7, bold: true, color: accent, alignment: "right", fillColor: C.bg, margin: [0, 2, 4, 0] },
        ]] },
        layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingTop: () => 8, paddingBottom: () => 8, paddingLeft: (i) => (i ? 4 : 0), paddingRight: (i) => (i ? 4 : 0) },
      };
    });
  }

  function metricsBand(m) {
    const open = m.actions.filter(isOpenish).length;
    const cells = [
      [m.decisions.length, "DECISIONS", false], [m.actions.length, `ACTIONS · ${open} OPEN`, false],
      [m.risks.length, "RISKS", true], [m.openQuestions.length, "OPEN QUESTIONS", false],
    ];
    return {
      unbreakable: true, margin: [0, 0, 0, 12],
      stack: [
        { text: "AT A GLANCE", fontSize: 9, bold: true, color: C.light, characterSpacing: 2, margin: [0, 0, 0, 6] },
        { columnGap: 8, columns: cells.map(([n, cap, risk]) => ({
          table: { widths: ["*"], body: [[{ stack: [
            { text: n ? String(n) : "—", fontSize: 24, bold: true, color: risk && n ? C.orange : C.navy, alignment: "center" },
            { text: cap, fontSize: 7, bold: true, color: C.text2, characterSpacing: 0.8, alignment: "center", margin: [0, 4, 0, 0] },
          ], fillColor: C.bg, margin: [0, 6, 0, 8] }]] },
          layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => C.border, vLineColor: () => C.border },
        })) },
      ],
    };
  }

  /* m: { title, date, duration, conf, participants, summary, implication, openQuestions, decisions, actions, risks,
          transcript, reporter }   opts: { style: "brief" | "record", transcript: bool } */
  function doc(m, opts) {
    const record = opts.style === "record";
    const label = record ? "MEETING RECORD" : "EXECUTIVE BRIEFING";
    const conf = confidentiality(m.conf);
    const reporter = clean(m.reporter);
    const generated = new Date();
    const content = [];

    // Cover header text, drawn over the navy band painted in background().
    content.push({ text: label, fontSize: 11, bold: true, color: C.gold, characterSpacing: 3, absolutePosition: { x: ML, y: 20 } });
    content.push({ columns: [{ text: longDate(m.date), fontSize: 10, color: "#B7BCC4", alignment: "right" }], absolutePosition: { x: ML, y: 22 } });
    const org = clean(m.organization);
    content.push({ text: reporter ? `Prepared by ${reporter}${org ? " · " + org : ""}` : "DECISIO.ai", fontSize: 9, color: "#9FA5B0", characterSpacing: 1.5, absolutePosition: { x: ML, y: 37 } });
    content.push({ text: m.title, fontSize: 22, bold: true, color: C.white, absolutePosition: { x: ML, y: 56 }, maxHeight: 48 });
    content.push({ text: "", margin: [0, 74, 0, 0] });

    if (conf) {
      content.push({
        margin: [0, 0, 0, 16],
        table: { widths: [3, "*"], body: [[{ text: "", fillColor: conf.color }, { text: conf.label, fontSize: 9, bold: true, color: conf.color, characterSpacing: 2, fillColor: tint(conf.color, 0.12), margin: [10, 6, 0, 6] }]] },
        layout: "noBorders",
      });
    }

    const metaLabel = (t) => ({ text: t, fontSize: 9, bold: true, color: C.light, characterSpacing: 0.5, margin: [0, 0, 0, 3] });
    const metaVal = (t) => ({ text: t, fontSize: 11, color: C.text });
    content.push({ columns: [
      { stack: [metaLabel("DATE"), metaVal(usMed(m.date))] },
      { stack: [metaLabel("TIME"), metaVal(time(m.date))] },
      { stack: [metaLabel("DURATION"), metaVal(dur(m.duration))] },
    ], margin: [0, 0, 0, 12] });
    if (m.participants.length) content.push(metaLabel("PARTICIPANTS"), { text: m.participants.join(", "), fontSize: 11, color: C.text, margin: [0, 0, 0, 10] });
    content.push(divider([0, 0, 0, 12]));

    content.push(metricsBand(m));
    // The takeaway leads, on page 1 (same as the app).
    if (clean(m.implication)) content.push(callout("LEADERSHIP IMPLICATION", clean(m.implication), C.gold));

    const summary = m.summary.filter((s) => clean(s));
    if (record) {
      if (summary.length) {
        content.push(sectionHeader("Summary"));
        summary.forEach((p) => content.push({ text: clean(p), fontSize: 11, color: C.text, lineHeight: 1.2, margin: [0, 0, 0, 10] }));
      }
    } else if (summary.length) {
      content.push(callout("BOTTOM LINE", summary[0], C.gold));
      if (summary.length > 1) {
        content.push(sectionHeader("Executive Summary"));
        summary.slice(1).forEach((p) => content.push(bullet(p)));
        content.push({ text: "", margin: [0, 0, 0, 6] });
      }
    }

    if (m.decisions.length) { content.push(sectionHeader("Key Decisions"), decisionsTable(m.decisions, record)); }
    if (m.actions.length) {
      const printed = mergeShared(m.actions);
      content.push(sectionHeader("Action Items"), ...actionsTable(printed, record, m.actions));
      // By Owner only pays for a longer list; for a handful it repeated the table.
      if (record && printed.length >= 6) content.push(...actionsByOwner(m.actions));
    }
    if (m.risks.length) { content.push(sectionHeader("Risks Identified"), ...risksSection(m.risks), { text: "", margin: [0, 0, 0, 12] }); }
    if (m.openQuestions.length) {
      content.push(sectionHeader("Open Questions"));
      m.openQuestions.forEach((q) => content.push(bullet(q)));
    }
    if (opts.transcript && clean(m.transcript)) {
      content.push(sectionHeader("Transcript"));
      m.transcript.split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => content.push({
        table: { widths: ["*"], body: [[{ text: l, fontSize: 9, color: C.text2, lineHeight: 1.25, fillColor: "#F7F7F7", margin: [4, 2, 4, 2] }]] },
        layout: "noBorders", margin: [0, 0, 0, 4],
      }));
    }

    const genStr = fmt(generated, { day: "numeric", month: "short", year: "numeric" }) + ", " +
      new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false }).format(generated);

    return {
      pageSize: "LETTER",
      pageMargins: [ML, 56, MR, 60],
      info: { title: `${record ? "Meeting Record" : "Executive Briefing"}: ${m.title}`, author: reporter || "DECISIO.ai", creator: "DECISIO.ai" },
      defaultStyle: { font: "Roboto", fontSize: 10, color: C.text },
      background(page) {
        return page === 1
          ? { canvas: [{ type: "rect", x: 0, y: 0, w: PAGE_W, h: 110, color: C.navy }, { type: "rect", x: 0, y: 110, w: PAGE_W, h: 3, color: C.gold }] }
          : { canvas: [{ type: "rect", x: 0, y: 0, w: PAGE_W, h: 32, color: C.navy }, { type: "rect", x: 0, y: 32, w: PAGE_W, h: 1, color: C.gold }] };
      },
      header(page) {
        if (page === 1) return null;
        const right = [{ text: m.title, fontSize: 8, color: "#B7BCC4" }];
        if (conf) right.push({ text: "  " + conf.label + "  ", fontSize: 7, bold: true, color: conf.color, characterSpacing: 1.5 });
        return { margin: [ML, 11, MR, 0], columns: [
          { text: label, fontSize: 8, bold: true, color: C.gold, characterSpacing: 2, width: "auto" },
          { text: right, alignment: "right" },
        ] };
      },
      footer(page) {
        return { margin: [ML, 0, MR, 0], stack: [
          { canvas: [{ type: "line", x1: 0, y1: 0, x2: CW, y2: 0, lineWidth: 0.5, lineColor: C.border }] },
          { margin: [0, 7, 0, 0], columns: [
            { text: reporter ? `Prepared by ${reporter} · DECISIO.ai` : "Generated by DECISIO.ai", link: APP_STORE, fontSize: 7, color: C.light },
            { text: conf ? conf.label : "", fontSize: 7, bold: true, color: conf ? conf.color : C.light, characterSpacing: 2, alignment: "center" },
            { text: `Page ${page}`, fontSize: 7, color: C.light, alignment: "right" },
          ] },
          { text: genStr, fontSize: 7, color: C.light, margin: [0, 3, 0, 0] },
        ] };
      },
      // Keep a section header with its first row instead of leaving it alone at the foot of a page.
      pageBreakBefore(node) {
        return node.headlineLevel === 1 && node.startPosition.top > PAGE_H - 60 - 95;
      },
      content,
    };
  }

  function coverMessage(m, opts) {
    const record = opts.style === "record";
    const L = [];
    L.push(`${record ? "Meeting Record" : "Executive Briefing"}: ${m.title}`);
    L.push(`Meeting Date: ${usLong(m.date)}  ·  Duration: ${dur(m.duration)}`);
    if (m.participants.length) L.push(`Attendees: ${m.participants.join(", ")}`);
    L.push("");
    const h = [];
    if (m.decisions.length) h.push(`${plural(m.decisions.length, "decision")} recorded`);
    if (m.actions.length) {
      const open = m.actions.filter(isOpenish).length;
      h.push(`${plural(m.actions.length, "action item")}${open ? ` (${open} open)` : ""}`);
    }
    if (m.risks.length) h.push(`${plural(m.risks.length, "risk")} identified`);
    if (m.openQuestions.length) h.push(`${plural(m.openQuestions.length, "open question")} flagged`);
    if (h.length) L.push(`This report covers: ${h.join(", ")}.`, "");
    if (m.decisions.length) {
      L.push("Key Decisions:");
      m.decisions.slice(0, 3).forEach((d) => L.push(`  • ${d.text}`));
      if (m.decisions.length > 3) L.push(`  … and ${m.decisions.length - 3} more. See the full report for details.`);
      L.push("");
    }
    const openActs = m.actions.filter(isOpenish);
    const top = openActs.slice().sort((a, b) => (isOverdue(a) !== isOverdue(b) ? (isOverdue(a) ? -1 : 1) : (PRI_ORDER[b.priority] || 0) - (PRI_ORDER[a.priority] || 0))).slice(0, 3);
    if (top.length) {
      L.push("Actions Requiring Attention:");
      top.forEach((a) => {
        let s = `  • ${a.text}`;
        if (a.owner) s += ` — ${a.owner}`;
        if (a.due) s += isOverdue(a) ? ` (OVERDUE: ${usMed(a.due)})` : ` (Due: ${usMed(a.due)})`;
        L.push(s);
      });
      if (openActs.length > 3) L.push(`  … and ${openActs.length - 3} more. See the full report for the complete action register.`);
      L.push("");
    }
    const base = record ? "meeting record" : "executive briefing";
    L.push(`Please find the full ${opts.transcript ? base + " with full transcript" : base} attached as a PDF.`, "");
    if (clean(m.reporter)) {
      L.push(`Prepared by: ${clean(m.reporter)}`);
      if (clean(m.organization)) L.push(clean(m.organization));
      L.push("");
    }
    L.push(`Generated by DECISIO.ai  ·  apps.apple.com/us/app/decisio-ai/id6759219287`);
    return L.join("\n");
  }

  function plainText(m) {
    const L = [`Executive Briefing: ${m.title}`, `Date: ${usLong(m.date)}  ·  Duration: ${dur(m.duration)}`];
    if (m.participants.length) L.push(`Attendees: ${m.participants.join(", ")}`);
    const sec = (title, arr, f) => { if (arr.length) { L.push("", title); arr.forEach((x) => L.push("  • " + f(x))); } };
    sec("SUMMARY", m.summary, (x) => x);
    sec("KEY DECISIONS", m.decisions, (d) => `${d.text}  [${d.status || "Active"}]`);
    sec("ACTION ITEMS", m.actions, (a) => `${a.text}${a.owner ? ` — ${a.owner}` : ""}${a.due ? ` (Due: ${usMed(a.due)})` : ""}  [${a.priority || "Medium"} · ${a.status || "Open"}]`);
    sec("RISKS IDENTIFIED", m.risks, (r) => r.text);
    sec("OPEN QUESTIONS", m.openQuestions, (q) => q);
    L.push("", "Generated by DECISIO.ai", APP_STORE);
    return L.join("\n");
  }

  function fileName(m, opts) {
    const base = String(m.title || "").replace(/[^A-Za-z0-9 _-]/g, "").trim().replace(/ +/g, "_") || "Report";
    return `DECISIO_${base}${opts.style === "record" ? "_Meeting_Record" : ""}.pdf`;
  }

  const api = { doc, coverMessage, plainText, fileName, subject: (m, opts) => `${opts.style === "record" ? "Meeting Record" : "Executive Briefing"}: ${m.title}` };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DXReport = api;
})(typeof window !== "undefined" ? window : globalThis);
