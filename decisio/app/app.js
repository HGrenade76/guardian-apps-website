/* DECISIO on the web.
   Reads the person's own meetings from their private iCloud database with CloudKit JS. The iPhone app
   stores them with SwiftData mirrored to CloudKit, so records are CD_<Model> with CD_<field> values in
   the zone com.apple.coredata.cloudkit.zone. We read the v1 store (SessionModel, ActionModel,
   DecisionModel, RiskModel), which is what the app's own screens use. No Guardian Apps server is involved.
   Recordings live in iCloud Drive, which the web can't reach, so playback isn't here yet. */
(function () {
  "use strict";

  const CFG = window.DX_CONFIG || {};
  const ZONE = { zoneName: "com.apple.coredata.cloudkit.zone" };
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    send: '<path d="M4 12l16-8-6 16-3-7z"/><path d="M11 13l9-9"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
  };

  // ---------- dates ----------
  const DAY = 86400000;
  const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const today0 = () => startOfDay(new Date());
  const FMT = {
    md: new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }),
    mdy: new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }),
    day: new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }),
    time: new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }),
    wk: new Intl.DateTimeFormat(undefined, { weekday: "long" }),
  };
  const THIS_YEAR = new Date().getFullYear();
  const fmtDate = (d) => d ? (d.getFullYear() === THIS_YEAR ? FMT.md : FMT.mdy).format(d) : "";
  const fmtDay = (d) => d ? FMT.day.format(d) : "";
  const fmtTime = (d) => d ? FMT.time.format(d) : "";
  const fmtDur = (s) => { s = Math.round(s || 0); if (s < 60) return s ? `${s}s` : ""; const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`; };
  const isoDay = (d) => d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "";
  const relDue = (d) => {
    if (!d) return "";
    const n = Math.round((startOfDay(d) - today0()) / DAY);
    if (n === 0) return "Due today";
    if (n === 1) return "Due tomorrow";
    if (n === -1) return "1 day overdue";
    if (n < 0) return `${-n} days overdue`;
    if (n < 7) return `Due ${FMT.wk.format(d)}`;
    return `Due ${fmtDate(d)}`;
  };

  // toast("Saved") or toast("Marked done", { label: "Undo", run: () => ... }).
  function toast(msg, act) {
    const t = $("#toast");
    t.innerHTML = esc(msg) + (act ? ` <button type="button" class="toast-act">${esc(act.label)}</button>` : "");
    t.classList.toggle("has-act", !!act);
    t.classList.add("show");
    toast.act = act || null;
    clearTimeout(toast.h);
    toast.h = setTimeout(() => { t.classList.remove("show", "has-act"); toast.act = null; }, act ? 5000 : 3200);
  }

  // Same rules as PersonName.clean in the app: "Ellis, Hein / Kuehne + Nagel / Hou NQ" → "Hein Ellis",
  // "mary goodyard" → "Mary Goodyard". Emails and already-clean names pass through.
  const PARTICLES = new Set(["de", "da", "di", "du", "van", "von", "der", "den", "la", "le", "bin", "al"]);
  function cleanName(raw) {
    let n = String(raw == null ? "" : raw).trim();
    if (!n || n.includes("@")) return n;
    const slash = n.indexOf("/"); if (slash >= 0) n = n.slice(0, slash).trim();
    const parts = n.split(",").map((x) => x.trim()).filter(Boolean);
    if (parts.length === 2) n = `${parts[1]} ${parts[0]}`;
    return n.split(/\s+/).map((w, i) => (w === w.toLowerCase() && w.length > 1 && !(i > 0 && PARTICLES.has(w)) ? w[0].toUpperCase() + w.slice(1) : w)).join(" ");
  }
  function cleanNames(list) {
    const seen = new Set();
    return list.map(cleanName).filter((n) => n && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  }

  // ---------- decoding SwiftData values ----------
  // [String] properties arrive as BYTES: a binary property list (or keyed archive), sometimes JSON.
  function b64bytes(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }

  function bplist(b) {
    const n = b.length, dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const offSize = b[n - 26], refSize = b[n - 25];
    const uint = (o, sz) => { let v = 0; for (let i = 0; i < sz; i++) v = v * 256 + b[o + i]; return v; };
    const numObj = uint(n - 24, 8), top = uint(n - 16, 8), tableOff = uint(n - 8, 8);
    const offsets = []; for (let i = 0; i < numObj; i++) offsets.push(uint(tableOff + i * offSize, offSize));
    const seen = new Map();
    function len(o, low) {
      if (low !== 0xF) return [low, o + 1];
      const m = b[o + 1], sz = 1 << (m & 0xF);
      return [uint(o + 2, sz), o + 2 + sz];
    }
    function obj(i) {
      if (seen.has(i)) return seen.get(i);
      const o = offsets[i], m = b[o], hi = m >> 4, low = m & 0xF;
      let v;
      switch (hi) {
        case 0x0: v = low === 8 ? false : low === 9 ? true : null; break;
        case 0x1: v = uint(o + 1, 1 << low); break;
        case 0x2: v = low === 2 ? dv.getFloat32(o + 1) : dv.getFloat64(o + 1); break;
        case 0x3: v = new Date((dv.getFloat64(o + 1) + 978307200) * 1000); break;
        case 0x4: { const [l, s] = len(o, low); v = b.slice(s, s + l); break; }
        case 0x5: { const [l, s] = len(o, low); v = new TextDecoder("ascii").decode(b.slice(s, s + l)); break; }
        case 0x6: { const [l, s] = len(o, low); let t = ""; for (let k = 0; k < l; k++) t += String.fromCharCode(uint(s + k * 2, 2)); v = t; break; }
        case 0x7: { const [l, s] = len(o, low); v = new TextDecoder().decode(b.slice(s, s + l)); break; }
        case 0x8: v = { UID: uint(o + 1, low + 1) }; break;
        case 0xA: case 0xC: { const [l, s] = len(o, low); v = []; seen.set(i, v); for (let k = 0; k < l; k++) v.push(obj(uint(s + k * refSize, refSize))); return v; }
        case 0xD: { const [l, s] = len(o, low); v = {}; seen.set(i, v); for (let k = 0; k < l; k++) v[obj(uint(s + k * refSize, refSize))] = obj(uint(s + (l + k) * refSize, refSize)); return v; }
        default: v = null;
      }
      seen.set(i, v);
      return v;
    }
    return obj(top);
  }

  // NSKeyedArchiver output: resolve UIDs back into plain arrays and strings.
  function unarchive(p) {
    if (!p || typeof p !== "object" || !p.$objects || !p.$top) return p;
    const objs = p.$objects;
    const res = (x) => {
      if (x && typeof x === "object" && "UID" in x) x = objs[x.UID];
      if (x === "$null") return null;
      if (Array.isArray(x)) return x.map(res);
      if (x && typeof x === "object") {
        if (x["NS.objects"]) return x["NS.objects"].map(res);
        if (x["NS.string"] != null) return x["NS.string"];
        return x;
      }
      return x;
    };
    const root = p.$top.root || Object.values(p.$top)[0];
    return res(root);
  }

  function list(v) {
    if (v == null) return [];
    if (Array.isArray(v)) return v.filter((x) => typeof x === "string");
    if (typeof v !== "string") return [];
    try {
      const b = b64bytes(v);
      const head = new TextDecoder().decode(b.slice(0, 8));
      let out;
      if (head === "bplist00") out = unarchive(bplist(b));
      else {
        const s = new TextDecoder().decode(b).trim();
        out = s.startsWith("[") || s.startsWith("{") ? JSON.parse(s) : [s];
      }
      return Array.isArray(out) ? out.filter((x) => typeof x === "string" && x.trim()) : [];
    } catch (e) { return []; }
  }

  // ---------- CloudKit ----------
  const F = (r, k) => { const f = r.fields && r.fields["CD_" + k]; return f ? f.value : undefined; };
  const str = (r, k) => F(r, k) || "";
  const num = (r, k) => Number(F(r, k) || 0);
  const bool = (r, k) => !!Number(F(r, k) || 0);
  const date = (r, k) => { const v = F(r, k); return v == null ? null : new Date(v); };

  const KEYS = {
    SessionModel: ["id", "title", "date", "duration", "statusRaw", "confidentialityRaw", "participants", "summary", "openQuestions",
      "beforeNextMeeting", "strategicThemes", "leadershipImplication", "audioURLString", "isArchived"],
    ActionModel: ["id", "actionDescription", "owner", "ownerEmail", "dueDate", "statusRaw", "priorityRaw", "notes", "timestamp",
      "completedDate", "originalDueDate", "rescheduleCount", "isDueDateConfirmed", "isArchived", "session"],
    DecisionModel: ["id", "statement", "timestamp", "statusRaw", "tags", "notes", "supersedesId", "session"],
    RiskModel: ["id", "riskDescription", "typeRaw", "session"],
  };
  const DESIRED = [...new Set(Object.values(KEYS).flat())].map((k) => "CD_" + k);

  function sessionFrom(r) {
    return {
      rec: r.recordName, id: str(r, "id"), title: str(r, "title") || "Untitled meeting", date: date(r, "date") || new Date(0),
      duration: num(r, "duration"), status: str(r, "statusRaw") || "Complete", conf: str(r, "confidentialityRaw"),
      participants: cleanNames(list(F(r, "participants"))), summary: list(F(r, "summary")), openQuestions: list(F(r, "openQuestions")),
      beforeNext: list(F(r, "beforeNextMeeting")), themes: list(F(r, "strategicThemes")),
      implication: str(r, "leadershipImplication"), hasAudio: !!str(r, "audioURLString"), archived: bool(r, "isArchived"),
    };
  }
  function actionFrom(r) {
    return {
      rec: r.recordName, tag: r.recordChangeTag, id: str(r, "id"), text: str(r, "actionDescription"), owner: cleanName(str(r, "owner")),
      ownerEmail: str(r, "ownerEmail"), due: date(r, "dueDate"), status: str(r, "statusRaw") || "Open", priority: str(r, "priorityRaw") || "Medium",
      notes: str(r, "notes"), timestamp: str(r, "timestamp"), completed: date(r, "completedDate"), originalDue: date(r, "originalDueDate"),
      reschedules: num(r, "rescheduleCount"), confirmed: bool(r, "isDueDateConfirmed"), archived: bool(r, "isArchived"), session: str(r, "session"),
      mod: (r.modified && r.modified.timestamp) || 0,
    };
  }
  const decisionFrom = (r) => ({ rec: r.recordName, id: str(r, "id"), text: str(r, "statement"), timestamp: str(r, "timestamp"),
    status: str(r, "statusRaw") || "Active", tags: list(F(r, "tags")), notes: str(r, "notes"), supersedesId: str(r, "supersedesId"), session: str(r, "session"),
    mod: (r.modified && r.modified.timestamp) || 0 });
  const riskFrom = (r) => ({ rec: r.recordName, text: str(r, "riskDescription"), type: str(r, "typeRaw") || "Stated", session: str(r, "session") });

  const QC_TITLE = "Quick Capture";
  // Quick Capture and Imported Actions are holders for items with no meeting, not meetings.
  // Their actions show everywhere; the holders stay out of meeting lists (same rule as the app).
  const isHolder = (s) => (s.title === QC_TITLE || s.title === "Imported Actions") && !s.duration && !s.hasAudio;
  const meetings = () => S.sessions.filter((s) => !isHolder(s));
  const authErr = (e) => /AUTHENTICATION|NOT_AUTHENTICATED|ACCESS_DENIED|AUTH_PERSIST/i.test((e && (e.ckErrorCode || e.serverErrorCode || e.message)) || "");

  const Cloud = {
    db: null, token: null, _recs: {},

    async start() { this.db = CloudKit.getDefaultContainer().privateCloudDatabase; },

    async load() {
      let more = true, rounds = 0;
      while (more && rounds++ < 300) {
        const res = await this.db.fetchRecordZoneChanges([{ zoneID: ZONE, syncToken: this.token || undefined, desiredKeys: DESIRED, resultsLimit: 400 }]);
        if (res.hasErrors) {
          const e = res.errors[0];
          if (e && /ZONE_NOT_FOUND|NOT_FOUND/.test(e.ckErrorCode || e.serverErrorCode || "")) return { empty: true };
          throw e;
        }
        const z = res.zones[0];
        for (const r of z.records || []) {
          if (r.deleted) delete this._recs[r.recordName];
          else this._recs[r.recordName] = r;
        }
        this.token = z.syncToken;
        more = !!z.moreComing;
      }
      return this.build();
    },

    build() {
      const out = { sessions: [], actions: [], decisions: [], risks: [] };
      for (const r of Object.values(this._recs)) {
        switch (r.recordType) {
          case "CD_SessionModel": {
            // Decoding the list fields is the slow part of a refresh; reuse it until the record changes.
            const key = r.recordName + "|" + r.recordChangeTag;
            this._sc = this._sc || {};
            if (!this._sc[key]) this._sc[key] = sessionFrom(r);
            out.sessions.push(this._sc[key]); break;
          }
          case "CD_ActionModel": out.actions.push(actionFrom(r)); break;
          case "CD_DecisionModel": out.decisions.push(decisionFrom(r)); break;
          case "CD_RiskModel": out.risks.push(riskFrom(r)); break;
        }
      }
      if (!out.sessions.length && !out.actions.length) out.empty = true;
      const types = {};
      Object.values(this._recs).forEach((r) => { types[r.recordType] = (types[r.recordType] || 0) + 1; });
      const recs = new Set(out.sessions.map((x) => x.rec));
      const sample = Object.values(this._recs).find((r) => r.recordType === "CD_DecisionModel");
      out.diag = { types, decisions: out.decisions.length, decWithSession: out.decisions.filter((d) => d.session).length,
        decLinked: out.decisions.filter((d) => recs.has(d.session)).length, decWithText: out.decisions.filter((d) => d.text).length,
        decFields: sample ? Object.keys(sample.fields || {}).join(", ") : "none" };
      return out;
    },

    // Long text is kept inline, or as an asset once it passes CloudKit's field size.
    async text(rec, field) {
      const res = await this.db.fetchRecords([{ recordName: rec }], { zoneID: ZONE, desiredKeys: ["CD_" + field, "CD_" + field + "_ckAsset"] });
      const r = res.records && res.records[0];
      if (!r || !r.fields) return "";
      const inline = r.fields["CD_" + field] && r.fields["CD_" + field].value;
      if (inline) return inline;
      const asset = r.fields["CD_" + field + "_ckAsset"] && r.fields["CD_" + field + "_ckAsset"].value;
      if (!asset || !asset.downloadURL) return "";
      const url = asset.downloadURL.replace("${f}", field + ".txt");
      try {
        const resp = await fetch(url);
        const buf = new Uint8Array(await resp.arrayBuffer());
        return new TextDecoder().decode(buf);
      } catch (e) { return { url }; }
    },

    // Delete a meeting the way the app does (SessionModel's cascade rule): the session and every action,
    // decision and risk attached to it, stray copies included. The audio file in iCloud Drive is left
    // alone, as the app's own delete does.
    async deleteSession(rec) {
      const kids = Object.values(this._recs).filter((r) =>
        ["CD_ActionModel", "CD_DecisionModel", "CD_RiskModel"].includes(r.recordType) && F(r, "session") === rec).map((r) => r.recordName);
      const names = [...kids, rec];
      for (let i = 0; i < names.length; i += 200) {
        const res = await this.db.deleteRecords(names.slice(i, i + 200).map((n) => ({ recordName: n })), { zoneID: ZONE });
        if (res.hasErrors) {
          const bad = res.errors.filter((e) => !/NOT_FOUND/.test(e.ckErrorCode || e.serverErrorCode || ""));
          if (bad.length) throw bad[0];
        }
      }
      names.forEach((n) => delete this._recs[n]);
      return this.build();
    },

    // New records are written the way the app's own sync writes them: same record type, the CD_ field names,
    // CD_entityName copied from an existing record, and every non-optional attribute filled in, so the
    // iPhone imports them like any other change.
    async template(type) {
      const sample = Object.values(this._recs).find((r) => r.recordType === "CD_" + type);
      if (!sample) return null;
      const res = await this.db.fetchRecords([{ recordName: sample.recordName }], { zoneID: ZONE });
      return res.records && res.records[0];
    },
    // [String] attributes are stored as encoded bytes. Reuse the exact bytes the app wrote for an empty list.
    emptyList() {
      if (this._empty !== undefined) return this._empty;
      const keys = ["CD_tags", "CD_openQuestions", "CD_beforeNextMeeting", "CD_strategicThemes", "CD_participants", "CD_summary"];
      for (const r of Object.values(this._recs)) {
        for (const k of keys) {
          const f = r.fields && r.fields[k];
          if (f && f.value != null && typeof f.value === "string" && list(f.value).length === 0) {
            try { const b = b64bytes(f.value); if (new TextDecoder().decode(b.slice(0, 8)) === "bplist00" || /^\s*\[\s*\]\s*$/.test(new TextDecoder().decode(b))) return (this._empty = f); } catch (e) {}
          }
        }
      }
      return (this._empty = null);
    },
    async create(type, fields) {
      const t = await this.template(type);
      if (!t) throw new Error("NO_TEMPLATE");
      if (t.fields && t.fields.CD_entityName) fields.CD_entityName = { value: t.fields.CD_entityName.value, type: "STRING" };
      const res = await this.db.saveRecords([{ recordName: crypto.randomUUID().toUpperCase(), recordType: "CD_" + type, fields }], { zoneID: ZONE });
      if (res.hasErrors) throw res.errors[0];
      const r = res.records[0];
      this._recs[r.recordName] = r;
      return r;
    },
    async createAction(v) {
      const ts = (d) => ({ value: d ? d.getTime() : null, type: "TIMESTAMP" });
      const r = await this.create("ActionModel", {
        CD_id: { value: crypto.randomUUID().toUpperCase(), type: "STRING" },
        CD_actionDescription: { value: v.text, type: "STRING" }, CD_owner: { value: v.owner, type: "STRING" },
        CD_ownerEmail: { value: v.ownerEmail || null, type: "STRING" }, CD_dueDate: ts(v.due),
        CD_statusRaw: { value: "Open", type: "STRING" }, CD_priorityRaw: { value: v.priority || "Medium", type: "STRING" },
        CD_notes: { value: v.notes || null, type: "STRING" }, CD_rescheduleCount: { value: 0, type: "INT64" },
        CD_isArchived: { value: 0, type: "INT64" }, CD_isDueDateConfirmed: { value: v.due ? 1 : 0, type: "INT64" },
        CD_session: { value: v.session, type: "STRING" },
      });
      return actionFrom(r);
    },
    async createDecision(v) {
      const empty = this.emptyList();
      if (!empty) throw new Error("NO_LIST_TEMPLATE");
      const r = await this.create("DecisionModel", {
        CD_id: { value: crypto.randomUUID().toUpperCase(), type: "STRING" },
        CD_statement: { value: v.text, type: "STRING" }, CD_timestamp: { value: "", type: "STRING" },
        CD_statusRaw: { value: "Active", type: "STRING" }, CD_tags: { value: empty.value, type: empty.type || "BYTES" },
        CD_notes: { value: v.notes || null, type: "STRING" }, CD_session: { value: v.session, type: "STRING" },
      });
      return decisionFrom(r);
    },
    // Items with no meeting go to one "Quick Capture" meeting, the same one the app's Quick Capture Inbox uses
    // (it finds it by title). Created here only if the app hasn't made it yet.
    async quickCapture() {
      const found = Object.values(this._recs).find((r) => r.recordType === "CD_SessionModel" && F(r, "title") === QC_TITLE && !bool(r, "isArchived"));
      if (found) return sessionFrom(found);
      const empty = this.emptyList();
      if (!empty) throw new Error("NO_LIST_TEMPLATE");
      const L = { value: empty.value, type: empty.type || "BYTES" };
      const r = await this.create("SessionModel", {
        CD_id: { value: crypto.randomUUID().toUpperCase(), type: "STRING" }, CD_title: { value: QC_TITLE, type: "STRING" },
        CD_date: { value: Date.now(), type: "TIMESTAMP" }, CD_duration: { value: 0, type: "DOUBLE" },
        CD_statusRaw: { value: "Complete", type: "STRING" }, CD_confidentialityRaw: { value: "Internal", type: "STRING" },
        CD_participants: L, CD_summary: L, CD_openQuestions: L, CD_beforeNextMeeting: L, CD_strategicThemes: L,
        CD_isArchived: { value: 0, type: "INT64" }, CD_recordingAnnouncementPlayed: { value: 0, type: "INT64" },
      });
      return sessionFrom(r);
    },
    // Compressed copies of recordings that the iPhone app uploads for the web (WebAudioService.swift):
    // zone "WebAudio", one record per meeting named by the meeting's id, with the audio as an asset.
    async audio(s) {
      if (!s.id) return null;
      try {
        const res = await this.db.fetchRecords([{ recordName: s.id.toUpperCase() }], { zoneID: { zoneName: "WebAudio" }, desiredKeys: ["audio", "duration"] });
        const r = res.records && res.records[0];
        if (res.hasErrors) S.audioErr = res.errors.map((x) => x.ckErrorCode || x.serverErrorCode).join(", ");
        const a = r && r.fields && r.fields.audio && r.fields.audio.value;
        return a && a.downloadURL ? a.downloadURL : null;
      } catch (e) { S.audioErr = (e && (e.ckErrorCode || e.serverErrorCode || e.message)) || "error"; return null; }
    },
    // Ask the iPhone to process a meeting again: set it back to Pending AI. The app retries every Pending AI
    // meeting when it opens (transcribing first if there's no transcript yet).
    async requeue(s) {
      const rec = this._recs[s.rec];
      const attempt = (tag) => this.db.saveRecords([{ recordName: s.rec, recordType: "CD_SessionModel", recordChangeTag: tag, fields: { CD_statusRaw: { value: "Pending AI", type: "STRING" } } }], { zoneID: ZONE });
      let res = await attempt(rec && rec.recordChangeTag);
      if (res.hasErrors && /CONFLICT/.test(res.errors[0].ckErrorCode || res.errors[0].serverErrorCode || "")) {
        const fresh = await this.db.fetchRecords([{ recordName: s.rec }], { zoneID: ZONE, desiredKeys: DESIRED });
        const r = fresh.records && fresh.records[0];
        if (r) { this._recs[r.recordName] = r; res = await attempt(r.recordChangeTag); }
      }
      if (res.hasErrors) throw res.errors[0];
      const r = res.records[0];
      this._recs[r.recordName] = Object.assign({}, this._recs[r.recordName] || {}, r, { fields: Object.assign({}, (this._recs[r.recordName] || {}).fields, r.fields) });
    },
    // "Prepared by" name and organization from the app's Settings (WebAudioService.publishProfile).
    async profile() {
      try {
        const res = await this.db.fetchRecords([{ recordName: "profile" }], { zoneID: { zoneName: "WebAudio" } });
        const f = res.records && res.records[0] && res.records[0].fields;
        return f ? { name: (f.reporterName && f.reporterName.value) || "", org: (f.organizationName && f.organizationName.value) || "",
          plan: (f.plan && f.plan.value) || "", proUntil: f.proUntil && f.proUntil.value ? new Date(f.proUntil.value) : null } : null;
      } catch (e) { return null; }
    },
    async deleteAudio(s) {
      if (!s || !s.id) return;
      try { await this.db.deleteRecords([{ recordName: s.id.toUpperCase() }], { zoneID: { zoneName: "WebAudio" } }); } catch (e) { /* none uploaded */ }
    },
    async deleteAction(a) {
      const res = await this.db.deleteRecords([{ recordName: a.rec }], { zoneID: ZONE });
      if (res.hasErrors && !/NOT_FOUND/.test(res.errors[0].ckErrorCode || res.errors[0].serverErrorCode || "")) throw res.errors[0];
      delete this._recs[a.rec];
    },

    async saveDecision(d, changes) {
      const fields = {};
      if ("status" in changes) fields.CD_statusRaw = { value: changes.status, type: "STRING" };
      if ("text" in changes) fields.CD_statement = { value: changes.text, type: "STRING" };
      if ("notes" in changes) fields.CD_notes = { value: changes.notes || null, type: "STRING" };
      if ("supersedesId" in changes) fields.CD_supersedesId = { value: changes.supersedesId || null, type: "STRING" };
      const rec = this._recs[d.rec];
      const attempt = async (tag) => this.db.saveRecords([{ recordName: d.rec, recordType: "CD_DecisionModel", recordChangeTag: tag, fields }], { zoneID: ZONE });
      let res = await attempt(rec && rec.recordChangeTag);
      if (res.hasErrors && /CONFLICT/.test(res.errors[0].ckErrorCode || res.errors[0].serverErrorCode || "")) {
        const fresh = await this.db.fetchRecords([{ recordName: d.rec }], { zoneID: ZONE, desiredKeys: DESIRED });
        const r = fresh.records && fresh.records[0];
        if (r) { this._recs[r.recordName] = r; res = await attempt(r.recordChangeTag); }
      }
      if (res.hasErrors) throw res.errors[0];
      const r = res.records[0];
      this._recs[r.recordName] = Object.assign({}, this._recs[r.recordName] || {}, r, { fields: Object.assign({}, (this._recs[r.recordName] || {}).fields, r.fields) });
      return decisionFrom(this._recs[r.recordName]);
    },

    async saveAction(a, changes) {
      const fields = {};
      const ts = (d) => ({ value: d ? d.getTime() : null, type: "TIMESTAMP" });
      if ("status" in changes) fields.CD_statusRaw = { value: changes.status, type: "STRING" };
      if ("priority" in changes) fields.CD_priorityRaw = { value: changes.priority, type: "STRING" };
      if ("text" in changes) fields.CD_actionDescription = { value: changes.text, type: "STRING" };
      if ("owner" in changes) fields.CD_owner = { value: changes.owner, type: "STRING" };
      if ("ownerEmail" in changes) fields.CD_ownerEmail = { value: changes.ownerEmail || null, type: "STRING" };
      if ("notes" in changes) fields.CD_notes = { value: changes.notes || null, type: "STRING" };
      if ("completed" in changes) fields.CD_completedDate = ts(changes.completed);
      if ("due" in changes) fields.CD_dueDate = ts(changes.due);
      if ("originalDue" in changes) fields.CD_originalDueDate = ts(changes.originalDue);
      if ("reschedules" in changes) fields.CD_rescheduleCount = { value: changes.reschedules, type: "INT64" };
      if ("confirmed" in changes) fields.CD_isDueDateConfirmed = { value: changes.confirmed ? 1 : 0, type: "INT64" };
      if ("archived" in changes) {
        fields.CD_isArchived = { value: changes.archived ? 1 : 0, type: "INT64" };
        fields.CD_archivedDate = { value: changes.archived ? Date.now() : null, type: "TIMESTAMP" };
      }
      const attempt = async (tag) => this.db.saveRecords([{ recordName: a.rec, recordType: "CD_ActionModel", recordChangeTag: tag, fields }], { zoneID: ZONE });
      let res = await attempt(a.tag);
      if (res.hasErrors && /CONFLICT/.test(res.errors[0].ckErrorCode || res.errors[0].serverErrorCode || "")) {
        // Changed on the iPhone since we loaded it: take the latest tag and apply just our fields.
        const fresh = await this.db.fetchRecords([{ recordName: a.rec }], { zoneID: ZONE, desiredKeys: DESIRED });
        const r = fresh.records && fresh.records[0];
        if (r) { this._recs[r.recordName] = r; res = await attempt(r.recordChangeTag); }
      }
      if (res.hasErrors) throw res.errors[0];
      const r = res.records[0];
      const merged = Object.assign({}, this._recs[r.recordName] || {}, r, { fields: Object.assign({}, (this._recs[r.recordName] || {}).fields, r.fields) });
      this._recs[r.recordName] = merged;
      return actionFrom(merged);
    },
  };

  // ---------- demo ----------
  const Demo = (() => {
    const d = (days, h) => { const x = today0(); x.setDate(x.getDate() + days); x.setHours(h || 9, 0, 0, 0); return x; };
    const S1 = "s1", S2 = "s2", S3 = "s3";
    const data = {
      sessions: [
        { rec: S1, title: "Q1 Safety Leadership Review", date: d(-1, 10), duration: 2840, status: "Complete", conf: "Internal",
          participants: ["Hein Ellis", "Maria Lopez", "James Carter", "Priya Shah"],
          summary: ["Recordable rate is down 18% year to date, driven by the Dallas and Atlanta sites.", "Contractor onboarding is the biggest open gap; two sites still use the old checklist.", "Agreed to move the forklift refresher to a quarterly cadence."],
          openQuestions: ["Do we need a second auditor for the Southeast region?"], beforeNext: ["Circulate the updated contractor checklist", "Pull near-miss data by site"],
          themes: ["Contractor safety", "Leading indicators"], implication: "Contractor onboarding needs an owner at regional level before Q2.", hasAudio: true },
        { rec: S2, title: "Supplier audit catch-up plan", date: d(-3, 14), duration: 1910, status: "Complete", conf: "Confidential",
          participants: ["Hein Ellis", "Tom Reed", "Ana Silva"], summary: ["Eleven supplier audits are behind schedule.", "Two auditors will split the backlog by region."],
          openQuestions: [], beforeNext: ["Confirm audit dates with the three priority suppliers"], themes: ["Supplier quality"], implication: "", hasAudio: true },
        { rec: S3, title: "Weekly ops sync", date: d(-8, 9), duration: 1320, status: "Complete", conf: "Internal",
          participants: ["Hein Ellis", "Ops leads"], summary: ["Holiday peak staffing is on track.", "Two open CAPAs need closure evidence."],
          openQuestions: [], beforeNext: [], themes: [], implication: "", hasAudio: false },
      ],
      actions: [
        { rec: "a1", text: "Send updated contractor onboarding checklist to all site leads", owner: "Maria Lopez", due: d(-2), status: "Open", priority: "High", session: S1, notes: "" },
        { rec: "a2", text: "Pull near-miss data by site for the last two quarters", owner: "Hein Ellis", due: d(0), status: "In Progress", priority: "Medium", session: S1, notes: "" },
        { rec: "a3", text: "Schedule quarterly forklift refresher training", owner: "James Carter", due: d(4), status: "Open", priority: "Medium", session: S1, notes: "" },
        { rec: "a4", text: "Confirm audit dates with the three priority suppliers", owner: "Tom Reed", due: d(1), status: "Open", priority: "Urgent", session: S2, notes: "Start with the Memphis supplier." },
        { rec: "a5", text: "Split supplier audit backlog by region", owner: "Ana Silva", due: d(-5), status: "Done", priority: "Medium", session: S2, completed: d(-4), notes: "" },
        { rec: "a6", text: "Upload closure evidence for the two open CAPAs", owner: "Hein Ellis", due: d(9), status: "Blocked", priority: "High", session: S3, notes: "Waiting on site photos." },
      ],
      decisions: [
        { rec: "d1", text: "Forklift refresher training moves to a quarterly cadence", status: "Active", tags: ["Training"], session: S1 },
        { rec: "d2", text: "Two auditors split the supplier backlog by region", status: "Active", tags: ["Suppliers"], session: S2 },
        { rec: "d3", text: "Holiday peak staffing plan approved as presented", status: "Resolved", tags: [], session: S3 },
      ],
      risks: [{ rec: "r1", text: "Contractor onboarding gaps at two sites could lead to a recordable before Q2", type: "Stated", session: S1 }],
    };
    data.actions.forEach((a) => Object.assign(a, { reschedules: 0, confirmed: true, archived: false }));
    data.actions[1].confirmed = false; // one AI-suggested date, to show the Confirm button
    return {
      async start() {},
      async load() { return JSON.parse(JSON.stringify(data), (k, v) => (typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v) : v)); },
      async text(rec, field) {
        return field === "focusedTranscript"
          ? "Hein: Let's start with the recordable numbers. We're down eighteen percent year to date.\n\nMaria: Most of that is Dallas and Atlanta. The contractor side is still where I'm worried.\n\nHein: Agreed. Maria, can you get the updated checklist out to every site lead this week?\n\nMaria: Yes, I'll send it by Friday.\n\nJames: On forklifts, I'd like to move the refresher to quarterly.\n\nHein: Let's do that. James, you own scheduling it."
          : "(Full transcript, including small talk, appears here.)";
      },
      async saveAction(a, changes) { const t = S.actions.find((x) => x.rec === a.rec); return Object.assign({}, t, changes); },
      async saveDecision(d, changes) { return Object.assign({}, d, changes); },
      async createAction(v) { return Object.assign({ rec: "a" + Date.now(), status: "Open", reschedules: 0, confirmed: !!v.due, archived: false, completed: null }, v); },
      async createDecision(v) { return Object.assign({ rec: "d" + Date.now(), status: "Active", tags: [], timestamp: "" }, v); },
      async deleteAction() {},
      async audio() { return null; },
      async deleteAudio() {},
      async profile() { return null; },
      async requeue() {},
      async quickCapture() {
        const found = S.sessions.find((x) => x.title === QC_TITLE);
        return found || { rec: "qc", id: "qc", title: QC_TITLE, date: new Date(), duration: 0, status: "Complete", conf: "Internal", participants: [], summary: [], openQuestions: [], beforeNext: [], themes: [], implication: "", hasAudio: false, archived: false };
      },
      async deleteSession(rec) {
        const keep = (x) => x.session !== rec;
        return { sessions: S.sessions.filter((s) => s.rec !== rec), actions: S.actions.filter(keep), decisions: S.decisions.filter(keep), risks: S.risks.filter(keep) };
      },
    };
  })();

  // ---------- state ----------
  const S = { source: null, sessions: [], actions: [], decisions: [], risks: [], bySession: {}, view: "today", filter: "open", q: "", owner: "", selected: null, tx: {}, txMode: "focusedTranscript", txQ: "" };
  // Same definitions as the app's Home screen: "Open" is status Open only; overdue is any unfinished
  // action whose due date has passed.
  const OPEN = ["Open", "In Progress", "Blocked"];
  const isOpen = (a) => OPEN.includes(a.status);
  const isOpenOnly = (a) => a.status === "Open";
  const isOverdue = (a) => !!a.due && a.due < new Date() && a.status !== "Done" && a.status !== "Cancelled";
  const dueThisWeek = (a) => isOpen(a) && a.due && a.due >= new Date() && a.due < new Date(Date.now() + 7 * DAY);
  const sess = (rec) => S.bySession[rec];

  // Same visibility rules as the app's AppState.allActions / allDecisions: only items attached to a
  // live (not archived) meeting, archived actions hidden, one per id. CloudKit can hold stray copies of
  // the same action or decision (left over from sync repairs), and orphans with no meeting; the app
  // never shows those, so neither do we. Where copies share an id, the most recently changed one wins.
  function newestById(items) {
    const by = new Map();
    for (const x of items) {
      const k = x.id || x.rec, cur = by.get(k);
      if (!cur || (x.mod || 0) > (cur.mod || 0)) by.set(k, x);
    }
    return [...by.values()];
  }
  function apply(data) {
    S.ver = (S.ver || 0) + 1;
    S.bySession = {}; data.sessions.forEach((s) => (S.bySession[s.rec] = s));
    const live = (rec) => { const s = S.bySession[rec]; return !!s && !s.archived; };
    S.sessions = data.sessions.filter((s) => !s.archived).sort((a, b) => b.date - a.date);
    const liveActs = newestById(data.actions.filter((a) => a.text && live(a.session)));
    S.actions = liveActs.filter((a) => !a.archived).sort(actionSort);
    S.archived = liveActs.filter((a) => a.archived).sort((a, b) => (b.mod || 0) - (a.mod || 0));
    S.decisions = newestById(data.decisions.filter((d) => d.text && live(d.session)))
      .sort((a, b) => ((sess(b.session) || {}).date || 0) - ((sess(a.session) || {}).date || 0));
    S.risks = data.risks.filter((r) => live(r.session));
    S.scoreActions = newestById(data.actions.filter((a) => a.text && S.bySession[a.session]));
    S.diag = data.diag;
  }
  function actionSort(a, b) {
    const oa = isOpen(a) ? 0 : 1, ob = isOpen(b) ? 0 : 1;
    if (oa !== ob) return oa - ob;
    const da = a.due ? a.due.getTime() : Infinity, db = b.due ? b.due.getTime() : Infinity;
    if (da !== db) return da - db;
    return ((sess(b.session) || {}).date || 0) - ((sess(a.session) || {}).date || 0);
  }

  // ---------- boot ----------
  function gate(title, text, actions, help) {
    $("#app").hidden = true;
    $("#gate").hidden = false;
    $("#gate-title").textContent = title;
    $("#gate-text").textContent = text;
    $("#gate-actions").innerHTML = actions || "";
    const h = $("#gate-help");
    h.hidden = !help;
    if (help === "open") h.open = true;
  }

  function showApp() {
    $("#gate").hidden = true;
    $("#app").hidden = false;
    $("#who-name").textContent = S.user;
    route();
  }

  async function signedIn(identity) {
    const nc = identity && identity.nameComponents;
    S.user = nc && (nc.givenName || nc.familyName) ? [nc.givenName, nc.familyName].filter(Boolean).join(" ") : "Signed in";
    gate("Opening your meetings…", "Reading from your iCloud.", '<div class="spin"></div>');
    $("#apple-sign-in-button").hidden = true;
    $("#apple-go").hidden = true;
    try {
      await S.source.start();
      const data = await S.source.load();
      if (data.empty) {
        return gate("No DECISIO data yet",
          "We couldn't find DECISIO meetings in this iCloud account. Open DECISIO on your iPhone with the same Apple ID, check that iCloud sync is on in the app's Settings, then try again.",
          '<button class="btn primary block" id="retry">Check again</button><a class="btn block" href="/decisio.html">Get DECISIO for iPhone</a>' + signOutLink());
      }
      // Web access is a Pro feature. The app publishes its plan to the user's own iCloud (WebProfile).
      const prof = await S.source.profile();
      S.profile = prof;
      if (CFG.requirePro !== false) {
        const GRACE = 3 * DAY;
        if (!prof || !prof.plan) {
          return gate("Update DECISIO on your iPhone",
            "DECISIO on the web is part of DECISIO Pro. Update the app on your iPhone and open it once, so it can confirm your plan, then check again here.",
            '<button class="btn primary block" id="retry">Check again</button><a class="btn block" href="https://apps.apple.com/us/app/decisio-ai/id6759219287">Open in the App Store</a>' + signOutLink());
        }
        if (prof.plan !== "pro" || !prof.proUntil || prof.proUntil.getTime() + GRACE < Date.now()) {
          return gate("DECISIO on the web is part of Pro",
            "Your meetings are safe in your iCloud. Upgrade to DECISIO Pro in the app on your iPhone, open the app once, then check again here.",
            '<button class="btn primary block" id="retry">I upgraded, check again</button><a class="btn block" href="/decisio.html">See what Pro includes</a><a class="btn block" href="?demo">See a demo</a>' + signOutLink());
        }
      }
      apply(data);
      showApp();
    } catch (e) {
      console.error("DECISIO load error", e);
      const code = errText(e);
      if (authErr(e)) {
        return gate("iCloud web access is turned off",
          "Apple is blocking web access to your iCloud data. This is usually because Advanced Data Protection is on. Follow the steps below, then sign in again.",
          '<button class="btn primary block" id="retry">I turned it on, try again</button>' + signOutLink() + code, "open");
      }
      gate("Couldn't reach iCloud", "Check your connection and try again. If it keeps happening, sign out and back in.",
        '<button class="btn primary block" id="retry">Try again</button>' + signOutLink() + code, true);
    }
  }
  // Shown small under the buttons so a screenshot tells us exactly what CloudKit said.
  const errText = (e) => {
    const parts = [e && (e.ckErrorCode || e.serverErrorCode), e && (e.reason || e.message)].filter(Boolean);
    return parts.length ? `<p class="fine">Details: ${esc(parts.join(" · ").slice(0, 200))}</p>` : "";
  };
  const signOutLink = () => '<button class="btn block" id="gate-out">Sign out</button>';

  // Our own button, forwarding to Apple's control. If Apple's control can't be found, show Apple's instead.
  function appleTarget() { const box = $("#apple-sign-in-button"); return box && (box.querySelector('[role="button"],button,a') || box.firstElementChild); }
  function showAppleGo() {
    let tries = 0;
    (function wait() {
      const t = appleTarget();
      // A click can't be forwarded into a cross-origin frame; in that case just show Apple's own button.
      if (t && t.tagName !== "IFRAME" && !t.querySelector("iframe")) { $("#apple-go").hidden = false; return; }
      if (t) { $("#apple-sign-in-button").classList.remove("ck-hidden"); return; }
      if (++tries < 40) return setTimeout(wait, 100);
      $("#apple-sign-in-button").classList.remove("ck-hidden");
    })();
  }

  function initCloud() {
    if (S.source) return;
    if (!CFG.apiToken) {
      return gate("Almost ready", "DECISIO on the web isn't switched on yet. Try the demo to see how it works.",
        '<a class="btn primary block" href="?demo#/today">See the demo</a>');
    }
    CloudKit.configure({
      containers: [{
        containerIdentifier: CFG.container,
        // API tokens belong to one environment: ?dev needs the Development token.
        apiTokenAuth: { apiToken: (new URLSearchParams(location.search).has("dev") && CFG.devApiToken) || CFG.apiToken, persist: true,
          signInButton: { id: "apple-sign-in-button", theme: "black" },
          signOutButton: { id: "apple-sign-out-button", theme: "white-with-outline" } },
        // ?dev reads the Development database, where builds run from Xcode save. TestFlight and App Store use Production.
        environment: new URLSearchParams(location.search).has("dev") ? "development" : (CFG.environment || "production"),
      }],
    });
    S.source = Cloud;
    const c = CloudKit.getDefaultContainer();
    const waitIn = () => {
      gate("Your meetings, on a bigger screen",
        "See your actions, decisions and meeting records from any computer. Sign in with the Apple ID you use on your iPhone.", "", true);
      $("#apple-sign-in-button").hidden = false;
      showAppleGo();
      c.whenUserSignsIn().then(signedIn);
    };
    // setUpAuth only fails when the token or container setup is wrong, before the person has done anything.
    c.setUpAuth().then((id) => (id ? signedIn(id) : waitIn())).catch((e) => {
      console.error("DECISIO setUpAuth error", e);
      gate("Sign-in isn't available right now", "We couldn't start Apple sign-in for DECISIO. Please try again in a few minutes.",
        '<button class="btn primary block" id="retry">Try again</button>' + errText(e));
    });
    c.whenUserSignsOut().then(() => location.reload());
  }

  function boot() {
    S.debug = new URLSearchParams(location.search).has("debug");
    if (new URLSearchParams(location.search).has("demo")) {
      S.source = Demo; S.user = "Demo account"; S.demo = true;
      $("#sign-out").hidden = true;
      $("#demo-out").hidden = false;
      $("#demo-out").href = location.pathname;
      Demo.load().then((d) => { apply(d); showApp(); });
      return;
    }
    gate("Your meetings, on a bigger screen", "Loading…", '<div class="spin"></div>');
    if (window.CloudKit) initCloud();
    else {
      window.addEventListener("cloudkitloaded", initCloud);
      setTimeout(() => { if (!window.CloudKit) gate("Couldn't load Apple's sign-in", "Check your connection, or turn off any content blocker for this page, then reload."); }, 12000);
    }
  }

  // Pick up changes made on the iPhone when the tab comes back into focus.
  let lastSync = Date.now();
  window.addEventListener("focus", async () => {
    if (S.source !== Cloud || Date.now() - lastSync < 30000 || S.dirty) return;
    if (document.activeElement && document.activeElement.closest("#action-form")) return;
    lastSync = Date.now();
    try { apply(await Cloud.load()); render(); } catch (e) { /* keep what's on screen */ }
  });

  // ---------- routing ----------
  function route() {
    const [, view, arg] = (location.hash || "#/today").split("/");
    const prev = S.view;
    S.view = ["today", "actions", "sessions", "decisions", "prep", "reports", "ask"].includes(view) ? view : "today";
    if (S.view === "actions") S.filter = ["open", "progress", "blocked", "overdue", "week", "done", "confirm", "all", "archived"].includes(arg) ? arg : (S.filterA || "open");
    if (S.view === "decisions") S.filter = ["Active", "Resolved", "Reversed", "Superseded", "all"].includes(arg) ? arg : "Active";
    if (S.view === "reports" && REPORTS[arg]) S.rep.type = arg;
    if (S.view === "sessions") S.selected = arg ? decodeURIComponent(arg) : (S.selectedSession || null);
    if (S.report && (S.view !== "sessions" || S.report.rec !== S.selected)) S.report = null;
    if (S.view === "actions") S.filterA = S.filter;
    if (S.review && (S.view !== "actions" || S.filter !== "overdue")) S.review = null;
    if (prev !== S.view) { S.q = ""; S.pick = null; S.merging = false; }
    if ((S.creating === "action" && S.view !== "actions") || (S.creating === "decision" && S.view !== "decisions")) S.creating = null;
    S.limit = PAGE;
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.view === S.view));
    render();
    $("#main").focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", () => { if (!$("#app").hidden) route(); });

  function render() {
    const n = S.actions.filter(isOverdue).length;
    const b = $("#badge");
    b.hidden = !n; b.textContent = n;
    const views = { today: renderToday, actions: renderActions, sessions: renderSessions, decisions: renderDecisions, prep: renderPrep, reports: renderReports, ask: renderAsk };
    const typing = document.activeElement && document.activeElement.id === "q";
    $("#main").innerHTML = (S.demo ? '<div class="demo-bar">You\'re looking at sample data. Sign in to see your own meetings.</div>' : "") + views[S.view]();
    if (S.view === "sessions" && S.selected) { loadTranscript(); loadAudio(); }
    if (S.scrollToSel) { S.scrollToSel = false; const r = document.querySelector(".row.sel"); if (r) r.scrollIntoView({ block: "nearest" }); }
    const q = $("#q");
    if (q && typing) { q.focus(); const v = q.value; q.value = ""; q.value = v; }
  }

  // ---------- shared pieces ----------
  const statusChip = (s) => {
    const c = { "Open": "", "In Progress": "blue", "Blocked": "amber", "Done": "green", "Cancelled": "" }[s] || "";
    return `<span class="chip ${c}">${esc(s)}</span>`;
  };
  const prioChip = (p) => p === "Urgent" ? '<span class="chip red">Urgent</span>' : p === "High" ? '<span class="chip amber">High</span>' : "";
  const decChip = (s) => `<span class="chip ${{ Active: "green", Resolved: "blue", Reversed: "red", Superseded: "" }[s] || ""}">${esc(s)}</span>`;

  function actionRow(a, opts) {
    const s = sess(a.session);
    const done = a.status === "Done";
    const due = a.due ? `<span class="${isOverdue(a) ? "chip red" : ""}">${esc(isOpen(a) ? relDue(a.due) : fmtDate(a.due))}</span>` : "";
    const picking = S.view === "actions" && S.pick, on = picking && S.pick.has(a.rec);
    return `<div class="row ${done ? "done" : ""} ${on || (!picking && S.view === "actions" && S.selectedAction === a.rec) ? "sel" : ""}" ${picking ? `data-pick="${esc(a.rec)}"` : `data-action="${esc(a.rec)}"`}>
      ${picking ? `<span class="pickbox ${on ? "on" : ""}" role="checkbox" aria-checked="${on}"></span>` : `<button class="check ${done ? "on" : ""}" data-toggle="${esc(a.rec)}" title="${done ? "Mark as open" : "Mark as done"}" aria-label="${done ? "Mark as open" : "Mark as done"}"></button>`}
      <div class="body"><div class="t">${esc(a.text)}</div>
        <div class="m">${a.owner ? (S.view === "actions" ? `<a href="#" class="who-link" data-person="${esc(a.owner)}" title="Show only this person's actions">${esc(a.owner)}</a>` : `<span>${esc(a.owner)}</span>`) : ""}${due}${s && !(opts && opts.noMeeting) ? `<span>${esc(s.title)}</span>` : ""}</div></div>
      <div class="end">${a.status !== "Open" && a.status !== "Done" ? statusChip(a.status) : ""}${prioChip(a.priority)}</div>
    </div>`;
  }

  function sessionRow(s) {
    const n = S.actions.filter((a) => a.session === s.rec && isOpen(a)).length;
    return `<a class="row ${S.view === "sessions" && S.selected === s.rec ? "sel" : ""}" href="#/sessions/${encodeURIComponent(s.rec)}">
      <div class="body"><div class="t">${esc(s.title)}</div>
        <div class="m"><span>${esc(fmtDay(s.date))} · ${esc(fmtTime(s.date))}</span>${s.duration ? `<span>${esc(fmtDur(s.duration))}</span>` : ""}${s.participants.length ? `<span>${esc(s.participants.slice(0, 3).join(", "))}${s.participants.length > 3 ? ` +${s.participants.length - 3}` : ""}</span>` : ""}</div></div>
      <div class="end">${n ? `<span class="chip gold">${n} open</span>` : ""}${s.status !== "Complete" ? `<span class="chip">${esc(s.status)}</span>` : ""}</div>
    </a>`;
  }

  const refreshBtn = (size) => S.demo ? "" : `<button class="btn ${size || ""} ${S.refreshing ? "busy" : ""}" data-refresh ${S.refreshing ? "disabled" : ""} title="Get the latest from iCloud">${icon(I.refresh)}${S.refreshing ? "Refreshing…" : "Refresh"}</button>`;
  // Failed meetings, and ones stuck mid-processing for over an hour (the app was closed part-way).
  // A meeting that is Transcribing or Summarizing right now is left alone so it isn't processed twice.
  const canRequeue = (s) => !S.demo && (s.status === "Failed" || (["Transcribing", "Summarizing", "Processing"].includes(s.status) && Date.now() - s.date > 3600000 + (s.duration || 0) * 1000));
  async function requeue(rec) {
    const s = sess(rec); if (!s) return;
    S.dirty = true;
    try { await S.source.requeue(s); s.status = "Pending AI"; toast("Sent to your iPhone. Open DECISIO there to process it."); }
    catch (e) { console.error(e); toast(authErr(e) ? "Your sign-in expired. Reload and sign in again." : "Couldn't save. Check your connection and try again."); }
    finally { S.dirty = false; render(); }
  }
  async function refresh() {
    if (S.refreshing || S.source !== Cloud) return;
    S.refreshing = true; render();
    try {
      apply(await Cloud.load());
      S.tx = {}; S.audio = {};
      lastSync = Date.now();
      toast("Up to date");
    } catch (e) {
      console.error("DECISIO refresh error", e);
      toast("Couldn't refresh. Check your connection and try again.");
    } finally { S.refreshing = false; render(); }
  }

  const searchBox = (ph) => `<label class="search">${icon(I.search)}<input id="q" type="search" placeholder="${esc(ph)}" value="${esc(S.q)}"></label>`;
  const has = (q, ...parts) => !q || parts.some((p) => (Array.isArray(p) ? p.join(" ") : String(p || "")).toLowerCase().includes(q));

  // ---------- Today ----------
  function renderToday() {
    const open = S.actions.filter(isOpen), over = S.actions.filter(isOverdue), week = open.filter(dueThisWeek);
    const recent = meetings().filter((s) => s.date > new Date(Date.now() - 7 * DAY));
    const urgent = open.filter((a) => isOverdue(a) || dueThisWeek(a)).slice(0, 8);
    const hello = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";
    const first = (S.user || "").split(" ")[0];
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">${esc(new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }))}</small><h1>${esc(hello)}${first && first !== "Signed" && !S.demo ? ", " + esc(first) : ""}</h1></div></div>
      <div class="stats">
        <a class="stat" href="#/actions/open"><b class="num">${S.actions.filter(isOpenOnly).length}</b><span>Open actions</span></a>
        <a class="stat ${over.length ? "alert" : ""}" href="#/actions/overdue"><b class="num">${over.length}</b><span>Overdue</span></a>
        <a class="stat" href="#/actions/week"><b class="num">${week.length}</b><span>Due in the next 7 days</span></a>
        <a class="stat" href="#/sessions"><b class="num">${recent.length}</b><span>Meetings this week</span></a>
      </div>
      ${followThroughCard()}
      ${S.debug ? diagCard() : ""}
      <div class="grid2">
        <div class="card"><h3>Needs attention</h3><div class="list">${urgent.length ? urgent.map((a) => actionRow(a)).join("") : '<div class="empty">Nothing overdue or due this week.</div>'}</div>
          ${open.length > urgent.length ? '<p><a href="#/actions/open">See all open actions →</a></p>' : ""}</div>
        <div class="card"><h3>Recent meetings</h3><div class="list">${meetings().slice(0, 6).map(sessionRow).join("") || '<div class="empty">No meetings yet.</div>'}</div>
          ${S.sessions.length > 6 ? '<p><a href="#/sessions">See all meetings →</a></p>' : ""}</div>
      </div>
      ${S.decisions.length ? `<div class="card"><h3>Latest decisions</h3><div class="list">${S.decisions.slice(0, 5).map(decisionRow).join("")}</div></div>` : ""}`;
  }

  // ---------- Follow-through (port of FollowThroughScorer.swift) ----------
  const MIN_JUDGED = 5, WINDOW = 90;
  const myName = () => {
    if (S.demo) return S.demoName || "Hein Ellis";
    const signed = S.user && S.user !== "Signed in" ? S.user : "";
    try { return localStorage.getItem("dx-name") || signed; } catch (e) { return signed; }
  };
  function isMine(owner, user) {
    const o = (owner || "").toLowerCase().trim(), u = (user || "").toLowerCase().trim();
    if (!o || !u) return false;
    if (o === "me" || o === "myself" || o === "i" || o === u) return true;
    const of = o.split(" ")[0], uf = u.split(" ")[0];
    return !!of && of === uf;
  }
  const judgeable = (a) => a.confirmed || !!a.originalDue;
  const effDue = (a) => a.originalDue || a.due;
  function tally(mine, start, end) {
    const t = { onTime: 0, late: 0, missed: 0, unconfirmed: 0, delivered: 0, deliveredLate: 0, due: 0 };
    for (const a of mine) {
      if (a.status === "Cancelled") continue;
      const due = effDue(a);
      if (!due || !(due > start && due <= end)) continue;
      t.due++;
      let late = null;
      if (a.status === "Done") { t.delivered++; late = a.completed ? a.completed > due : false; if (late) t.deliveredLate++; }
      if (!judgeable(a)) { if (a.status !== "Done") t.unconfirmed++; continue; }
      if (late === false) t.onTime++; else if (late === true) t.late++; else t.missed++;
    }
    t.judged = t.onTime + t.late + t.missed;
    t.rate = t.judged ? t.onTime / t.judged : null;
    return t;
  }
  function score() {
    const now = new Date(), user = myName();
    const curStart = new Date(now - WINDOW * DAY), prevStart = new Date(now - 2 * WINDOW * DAY);
    const all = S.scoreActions || S.actions;
    const mine = all.filter((a) => isMine(a.owner, user));
    const cur = tally(mine, curStart, now), prev = tally(mine, prevStart, curStart);
    const trend = cur.rate == null || prev.rate == null ? "none" : cur.rate > prev.rate + 1e-9 ? "up" : cur.rate < prev.rate - 1e-9 ? "down" : "flat";
    const noDue = mine.filter((a) => !a.due && (a.status === "Open" || a.status === "In Progress") && !a.archived).length;
    const slipping = mine.filter((a) => { const d = effDue(a); return d && !a.archived && d < now && (a.status === "Open" || a.status === "In Progress"); })
      .sort((a, b) => effDue(a) - effDue(b));
    const upcoming = mine.filter((a) => !a.archived && a.status !== "Cancelled" && judgeable(a)).map(effDue).filter((d) => d && d > now).sort((a, b) => a - b);
    const need = Math.max(MIN_JUDGED - cur.judged, 0);
    const appearOn = need > 0 && upcoming.length >= need && cur.unconfirmed <= cur.judged + need ? upcoming[need - 1] : null;
    const waiting = {};
    for (const a of all) {
      if (a.archived || !(a.status === "Open" || a.status === "In Progress")) continue;
      const o = (a.owner || "").trim();
      if (!o || o.toLowerCase() === "unassigned" || isMine(o, user)) continue;
      (waiting[o] = waiting[o] || []).push(a);
    }
    const groups = Object.entries(waiting).map(([owner, items]) => {
      items.sort((x, y) => (effDue(x) || Infinity) - (effDue(y) || Infinity));
      return { owner, items, overdue: items.filter((a) => effDue(a) && effDue(a) < now).length };
    }).sort((x, y) => ((effDue(x.items[0]) || Infinity) - (effDue(y.items[0]) || Infinity)) || x.owner.localeCompare(y.owner));
    return { user, cur, prev, trend, noDue, slipping, appearOn, groups, representative: cur.judged >= MIN_JUDGED && cur.unconfirmed <= cur.judged };
  }
  // Mine, still open, came due in the window, date never confirmed: the ones the card asks you to confirm.
  function needsConfirm() {
    const user = myName(), now = new Date(), start = new Date(now - WINDOW * DAY);
    return S.actions.filter((a) => isMine(a.owner, user) && a.due && !judgeable(a) && a.status !== "Done" && a.status !== "Cancelled"
      && effDue(a) > start && effDue(a) <= now);
  }

  function followThroughCard() {
    const sc = score(), c = sc.cur;
    if (S.editName || !sc.user) return `<div class="card ft"><h3>Follow-through</h3>
      <form id="name-form" class="name-form"><label for="name-in">Your name, as it appears as an action owner</label>
        <div class="row-btns"><input id="name-in" value="${esc(sc.user)}" placeholder="e.g. Hein Ellis" required><button class="btn primary" type="submit">Save</button>${sc.user ? '<button class="btn" type="button" data-name-cancel>Cancel</button>' : ""}</div>
        <p class="hint">Use the same name as in DECISIO Settings on your iPhone, so the score matches the app. Saved in this browser only.</p></form></div>`;
    if (false) return `<div class="card ft"><h3>Follow-through</h3><p class="muted">Add your name so we can tell which actions are yours. <button class="btn sm" data-setname>Set your name</button></p></div>`;
    const arrow = { up: '<span class="chip green">▲ up from ' + Math.round(sc.prev.rate * 100) + "%</span>", down: '<span class="chip red">▼ down from ' + Math.round((sc.prev.rate || 0) * 100) + "%</span>", flat: '<span class="chip">Steady</span>', none: "" }[sc.trend];
    const head = sc.representative
      ? `<div class="ft-big"><b class="num">${Math.round(c.rate * 100)}%</b><span>of commitments<br>met on time</span>${arrow}</div>
         <div class="ft-row"><span><b>${c.onTime}</b> on time</span><span><b>${c.late}</b> late</span><span><b>${c.missed}</b> missed</span></div>`
      : `<div class="ft-big"><b class="num">${c.delivered} of ${c.due}</b><span>delivered<br>so far</span></div>
         <p class="muted ft-note">Your on-time score shows once ${MIN_JUDGED} confirmed commitments have come due${c.judged ? ` (${c.judged} so far)` : ""}.${sc.appearOn ? ` It could appear around ${esc(fmtDate(sc.appearOn))}.` : ""}</p>`;
    const extras = [
      c.deliveredLate ? `<span>${c.deliveredLate} delivered late</span>` : "",
      sc.noDue ? `<a href="#/actions/open">${sc.noDue} with no due date</a>` : "",
      c.unconfirmed ? `<a href="#/actions/confirm" class="ft-confirm">Confirm ${c.unconfirmed} due date${c.unconfirmed > 1 ? "s" : ""}</a>` : "",
    ].filter(Boolean).join("");
    const slip = sc.slipping.slice(0, 5).map((a) => `<div class="row" data-action="${esc(a.rec)}"><div class="body"><div class="t">${esc(a.text)}</div>
        <div class="m">${a.originalDue ? `<span>orig. ${esc(fmtDate(a.originalDue))}</span>` : ""}${a.reschedules ? `<span>pushed ${a.reschedules}×</span>` : ""}<span class="chip red">due ${esc(fmtDate(a.due || a.originalDue))}</span></div></div></div>`).join("");
    // Each person gets a drafted follow-up: one email listing what they owe you, overdue first.
    const wait = sc.groups.slice(0, 6).map((g) => `<div class="row wait-row"><a class="body" href="#/actions/all" data-owner-filter="${esc(g.owner)}"><div class="t">${esc(g.owner)}</div>
        <div class="m"><span>${g.items.length} outstanding</span>${g.overdue ? `<span class="chip red">${g.overdue} overdue</span>` : ""}</div></a>
        <div class="end"><a class="btn sm gold" href="${chaseAll(g.owner).href}" title="Opens an email to ${esc(g.owner)} listing what they owe you">${icon(I.send)}Follow up</a></div></div>`).join("");
    return `<div class="card ft">
      <div class="topbar"><h3 style="margin:0">Follow-through · last 90 days</h3><span class="right muted ft-who">Counted as yours: owner matches “${esc(sc.user)}” <button class="btn sm" data-setname>Change</button></span></div>
      <div class="ft-grid">
        <div>${head}${extras ? `<div class="ft-extras">${extras}</div>` : ""}</div>
        <div><h3>What's slipping</h3>${slip ? `<div class="list">${slip}</div>${sc.slipping.length > 5 ? `<p class="muted">+${sc.slipping.length - 5} more</p>` : ""}` : '<div class="empty">Nothing of yours is overdue.</div>'}</div>
        <div><h3>Waiting on</h3>${wait ? `<div class="list">${wait}</div>` : '<div class="empty">No one owes you anything right now.</div>'}</div>
      </div></div>`;
  }

  function diagCard() {
    const d = S.diag; if (!d) return "";
    return `<div class="card"><h3>Diagnostics</h3><pre class="note" style="font-size:12px">${esc(JSON.stringify(d, null, 2))}</pre></div>`;
  }

  // ---------- Actions ----------
  const PAGE = 100;
  function actionsFiltered() {
    const q = S.q.toLowerCase();
    const base = {
      open: S.actions.filter(isOpenOnly), progress: S.actions.filter((a) => a.status === "In Progress"), blocked: S.actions.filter((a) => a.status === "Blocked"),
      overdue: S.actions.filter(isOverdue), week: S.actions.filter(dueThisWeek), confirm: needsConfirm(),
      done: S.actions.filter((a) => a.status === "Done").sort((a, b) => (b.completed || 0) - (a.completed || 0)), all: S.actions,
      archived: S.archived || [],
    }[S.filter] || [];
    return base.filter((a) => (!S.owner || (S.owner === "__none" ? !a.owner : a.owner === S.owner)) && has(q, a.text, a.owner, a.notes, (sess(a.session) || {}).title));
  }

  function chaseBtn() {
    if (!S.owner || S.owner === "__none") return "";
    const c = chaseAll(S.owner);
    if (!c.n) return "";
    return `<a class="btn sm gold" href="${c.href}" title="Email ${esc(S.owner)} a list of ${c.over ? "their overdue items" : "their open items"}">${icon(I.send)}Chase ${esc(S.owner.split(" ")[0])}${c.over ? ` · ${c.over} overdue` : ""}</a>`;
  }
  // Person filter: chips under the status tabs, busiest first, counted within the current tab.
  const PERSON_CHIPS = 10;
  function personBar() {
    const saved = S.owner; S.owner = "";
    const inTab = actionsFiltered(); S.owner = saved;
    const tally = new Map();
    inTab.forEach((a) => { const k = a.owner || ""; tally.set(k, (tally.get(k) || 0) + 1); });
    const people = [...tally].filter(([k]) => k).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    if (S.owner && S.owner !== "__none" && !tally.has(S.owner)) people.unshift([S.owner, 0]);
    const shown = people.slice(0, PERSON_CHIPS), rest = people.slice(PERSON_CHIPS);
    const i = rest.findIndex(([k]) => k === S.owner);
    if (i >= 0) shown.push(rest.splice(i, 1)[0]);
    const chip = (k, label, n) => `<a href="#" data-person="${esc(k)}" class="${S.owner === k ? "on" : ""}">${esc(label)}<i>${n}</i></a>`;
    return `<div class="people-bar"><span class="pb-l">Person</span><div class="tabs sm">${chip("", "Everyone", inTab.length)}${shown.map(([k, n]) => chip(k, k, n)).join("")}${tally.has("") ? chip("__none", "Unassigned", tally.get("")) : ""}</div>
      ${rest.length ? `<select class="sel sm" id="owner"><option value="">More people (${rest.length})</option>${rest.map(([k, n]) => `<option value="${esc(k)}">${esc(k)} · ${n}</option>`).join("")}</select>` : ""}
      <div class="pb-tools">${chaseBtn()}<button class="btn sm ${S.pick ? "on" : ""}" data-pick-mode>${S.pick ? "Done selecting" : "Select"}</button><button class="btn sm" data-merge-open title="Merge two spellings of the same person">Merge names</button></div></div>`;
  }

  function renderActions() {
    const mine = (a) => !S.owner || (S.owner === "__none" ? !a.owner : a.owner === S.owner);
    const A = S.actions.filter(mine);
    const counts = { open: A.filter(isOpenOnly).length, progress: A.filter((a) => a.status === "In Progress").length, blocked: A.filter((a) => a.status === "Blocked").length,
      overdue: A.filter(isOverdue).length, week: A.filter(dueThisWeek).length, done: A.filter((a) => a.status === "Done").length, confirm: needsConfirm().filter(mine).length, all: A.length, archived: (S.archived || []).filter(mine).length };
    const names = { open: "Open", progress: "In progress", blocked: "Blocked", overdue: "Overdue", week: "Next 7 days", done: "Done", confirm: "Needs date", all: "All", archived: "Archived" };
    const rows = actionsFiltered();
    const sel = S.actions.find((a) => a.rec === S.selectedAction) || (S.archived || []).find((a) => a.rec === S.selectedAction);
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Action register</small><h1>Actions</h1></div>
        <div class="right">${searchBox("Search actions")}
          ${S.filter === "overdue" && counts.overdue && !S.review ? '<button class="btn" data-review>Review one by one</button>' : ""}
          <button class="btn" data-to-report title="Open this list as a report: PDF or CSV">${icon(I.dl)}Report</button><button class="btn primary" data-new-action>New action</button></div></div>
      <div class="tabs">${Object.keys(names).filter((k) => (k !== "confirm" || counts.confirm || S.filter === "confirm") && (k !== "archived" || counts.archived || S.filter === "archived")).map((k) => `<a href="#/actions/${k}" class="${S.filter === k ? "on" : ""}">${names[k]}<i>${counts[k]}</i></a>`).join("")}</div>
      ${personBar()}
      <div class="split">
        <div class="card"><div class="list">${rows.length ? rows.slice(0, S.limit).map((a) => actionRow(a)).join("") : '<div class="empty">No actions here.</div>'}</div>
          ${rows.length > S.limit ? `<button class="btn block" data-more>Show ${Math.min(PAGE, rows.length - S.limit)} more of ${rows.length - S.limit}</button>` : ""}</div>
        <div class="card" id="detail">${S.merging ? mergePanel() : S.pick ? bulkPanel() : S.review ? reviewCard() : S.creating === "action" ? newActionForm() : sel ? actionDetail(sel) : '<div class="empty">Pick an action to see details and update it.</div>'}</div>
      </div>`;
  }

  function actionDetail(a) {
    const s = sess(a.session);
    const st = ["Open", "In Progress", "Blocked", "Done", "Cancelled"], pr = ["Low", "Medium", "High", "Urgent"];
    // Rows for the edit box: the whole action visible without a giant heading above it.
    const textRows = Math.max(2, Math.min(6, Math.ceil(a.text.length / 58)));
    return `<div class="detail">
      <div class="head"><small class="ctx">${esc(s && !isHolder(s) ? `${s.title} · ${fmtDate(s.date)}` : "Quick capture")}</small><h2 class="act-t" title="${esc(a.text)}">${esc(a.text)}</h2>
        <div class="m">${statusChip(a.status)}${prioChip(a.priority)}${a.due ? `<span class="${isOverdue(a) ? "chip red" : ""}">${esc(isOpen(a) ? relDue(a.due) : "Due " + fmtDate(a.due))}</span>` : ""}</div></div>
      <form id="action-form" class="kv">
        <label for="f-text">Action</label><textarea id="f-text" rows="${textRows}" required>${esc(a.text)}</textarea>
        <label for="f-owner">Owner</label><div class="combo"><input id="f-owner" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="owner-list" value="${esc(a.owner)}" placeholder="Who is responsible?"><ul id="owner-list" class="combo-list" role="listbox" hidden></ul></div>
        <label for="f-email">Owner email</label><input id="f-email" type="email" value="${esc(a.ownerEmail)}" placeholder="Optional">
        <label for="f-status">Status</label><select id="f-status">${st.map((x) => `<option ${x === a.status ? "selected" : ""}>${x}</option>`).join("")}</select>
        <label for="f-prio">Priority</label><select id="f-prio">${pr.map((x) => `<option ${x === a.priority ? "selected" : ""}>${x}</option>`).join("")}</select>
        <label for="f-due">Due date</label><div><input id="f-due" type="date" value="${isoDay(a.due)}">
          <div class="quick">${[["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Next week"], ["month", "Next month"], ["clear", "No date"]].map(([k, v]) => `<button type="button" class="btn sm" data-quickdue="${k}">${v}</button>`).join("")}</div>
          ${a.confirmed || a.status === "Done" || a.status === "Cancelled" ? "" : `<label class="tick"><input type="checkbox" id="f-confirm"> Confirm this due date</label>
          <div class="hint">The date was suggested by AI. Confirming makes it the date your follow-through score measures against.</div>`}</div>
        <label for="f-done" class="${a.status === "Done" ? "" : "dim"}">Completed on</label><div><input id="f-done" type="date" max="${isoDay(new Date())}" value="${a.status === "Done" ? isoDay(a.completed || new Date()) : ""}" ${a.status === "Done" ? "" : "disabled"}>
          <div class="hint">Used for your follow-through score. Set the day it was actually done, not the day you logged it.</div></div>
        <label for="f-notes">Notes</label><textarea id="f-notes" rows="3" placeholder="Optional">${esc(a.notes)}</textarea>
        <span></span><div><button class="btn primary" type="submit" id="save">Save changes</button></div>
      </form>
      <div class="kv">
        ${s ? `<label>From</label><div><a href="#/sessions/${encodeURIComponent(s.rec)}">${esc(s.title)}</a> · ${esc(fmtDate(s.date))}${a.timestamp && !/^0?0:00(:00)?$/.test(a.timestamp) ? ` · at ${esc(a.timestamp)}` : ""}</div>` : ""}
        <label>Date status</label><div>${a.due ? (a.confirmed ? '<span class="chip green">Confirmed</span>' : '<span class="chip amber">Suggested by AI</span>') : "No due date"}</div>
        ${a.reschedules ? `<label>Rescheduled</label><div>${a.reschedules} time${a.reschedules > 1 ? "s" : ""}${a.originalDue ? ` · first due ${esc(fmtDate(a.originalDue))}` : ""}</div>` : ""}
        ${a.completed && a.status === "Done" ? `<label>Completed</label><div>${esc(fmtDate(a.completed))}${(a.originalDue || a.due) ? (startOfDay(a.completed) > startOfDay(a.originalDue || a.due) ? ' <span class="chip red">Late</span>' : ' <span class="chip green">On time</span>') : ""}</div>` : ""}
      </div>
      <div class="danger">${S.confirmDelAction === a.rec
        ? `<p><b>Delete this action?</b> It's removed from all your devices and can't be undone. Archive keeps it out of the way without losing it.</p>
           <div class="row-btns"><button class="btn danger-btn" data-delact-yes>Delete action</button><button class="btn" data-delact-no>Cancel</button></div>`
        : `<div class="row-btns"><button class="btn" data-archive="${a.archived ? "0" : "1"}">${a.archived ? "Unarchive" : "Archive"}</button><button class="btn" style="color:var(--red)" data-delact>Delete</button></div>`}</div>
    </div>`;
  }

  // Same rules as AppState.updateAction in the app, so the follow-through score reads web edits correctly.
  // Returns the fields to write, or null if the edit would empty the action text.
  function actionChanges(a, want) {
    const changes = {};
    const status = want.status !== undefined ? want.status : a.status;
    if (status !== a.status) changes.status = status;
    if (status === "Done") {
      const done = want.completed || a.completed || new Date();
      if (isoDay(done) !== isoDay(a.completed)) changes.completed = done;
    } else if (a.completed) changes.completed = null;
    if (want.priority !== undefined && want.priority !== a.priority) changes.priority = want.priority;
    for (const k of ["text", "owner", "ownerEmail", "notes"]) {
      if (want[k] !== undefined && want[k].trim() !== (a[k] || "")) changes[k] = want[k].trim();
    }
    if (changes.text === "") return null;
    if (want.confirm && !a.confirmed && (want.due !== undefined ? want.due : a.due)) changes.confirmed = true;
    if (want.due !== undefined && isoDay(want.due) !== isoDay(a.due)) {
      changes.due = want.due;
      // Only a date the user stood behind becomes the bar; moving an AI-inferred date is a first commitment.
      if (a.confirmed && a.due && want.due && startOfDay(want.due) > startOfDay(a.due)) {
        if (!a.originalDue) changes.originalDue = a.due;
        changes.reschedules = (a.reschedules || 0) + 1;
      }
      if (want.due && !a.confirmed) changes.confirmed = true;
    }
    return changes;
  }

  async function updateAction(a, want) {
    const changes = actionChanges(a, want);
    if (!changes) return toast("The action can't be empty");
    if (!Object.keys(changes).length) return toast("Nothing new to save. Your changes are already synced.");
    S.dirty = true;
    // Remember where this action sat, so if the save takes it out of the list we can move on to the next one.
    const before = S.view === "actions" ? actionsFiltered().map((x) => x.rec) : [];
    const pos = before.indexOf(a.rec);
    try {
      const prevStatus = a.status;
      const updated = await S.source.saveAction(a, changes);
      Object.assign(a, updated);
      S.actions.sort(actionSort);
      if (changes.status === "Done" && !want.silent) toast("Marked done", { label: "Undo", run: () => updateAction(a, { status: prevStatus, silent: true }) });
      else if (!want.silent) toast(Object.keys(changes).join() === "confirmed" ? "Due date confirmed." : "Saved. It'll sync to your iPhone.");
      else toast("Restored");
      if (changes.status) await autoResolve(a.session);
      if (S.view === "actions" && pos >= 0 && (S.selectedAction === a.rec || changes.status === "Done")) {
        const after = actionsFiltered();
        if (!after.some((x) => x.rec === a.rec)) {
          const next = after[Math.min(pos, after.length - 1)];
          S.selectedAction = next ? next.rec : null;
          if (next) S.limit = Math.max(S.limit || PAGE, after.indexOf(next) + 1);
          S.scrollToSel = true;
        }
      }
    } catch (e) {
      console.error(e);
      toast(authErr(e) ? "Your sign-in expired. Reload and sign in again." : "Couldn't save. Check your connection and try again.");
    } finally { S.dirty = false; render(); }
  }


  // ---------- Bulk edit, chase, merge names (Dec 2026) ----------
  // Select mode turns the list's done circles into tick boxes; the right-hand card becomes the bulk panel.
  // Every change goes through actionChanges, so bulk edits follow the same follow-through rules as one-off edits.
  const findAct = (rec) => S.actions.find((x) => x.rec === rec) || (S.archived || []).find((x) => x.rec === rec);
  const peopleList = () => `<datalist id="people-list">${people().map((n) => `<option value="${esc(n)}">`).join("")}</datalist>`;

  function bulkPanel() {
    const n = S.pick.size, inView = actionsFiltered().length, dis = n && !S.bulkBusy ? "" : "disabled";
    const due = [["tomorrow", "Tomorrow"], ["week", "Next week"], ["month", "Next month"]];
    return `<div class="detail bulk">
      <div class="head"><small class="ctx">Bulk edit</small><h2 class="act-t">${n ? `${n} action${n === 1 ? "" : "s"} selected` : "Tick the actions to change"}</h2>
        <div class="m"><a href="#" data-bulk-all>Select all ${inView} in this view</a>${n ? '<a href="#" data-bulk-none>Clear</a>' : ""}</div></div>
      ${S.bulkBusy ? `<div class="banner gold">${esc(S.bulkBusy)}</div>` : ""}
      <div class="bk"><h3>Status</h3><div class="row-btns wrap">
        <button class="btn primary" data-bulk="done" ${dis}>Mark done</button><button class="btn" data-bulk="progress" ${dis}>In progress</button>
        <button class="btn" data-bulk="drop" ${dis} title="Sets the status to Cancelled">Drop</button><button class="btn" data-bulk="archive" ${dis}>Archive</button></div></div>
      <div class="bk"><h3>New due date</h3><div class="row-btns wrap">${due.map(([k, v]) => `<button class="btn sm" data-bulk-due="${k}" ${dis}>${v}</button>`).join("")}
        <input type="date" id="bk-due" class="inp sm"><button class="btn sm" data-bulk="date" ${dis}>Set date</button></div>
        <div class="hint">The new date counts as confirmed. Pushing back a date you'd already confirmed counts as a reschedule, same as the app.</div></div>
      <div class="bk"><h3>Owner</h3><div class="row-btns"><input id="bk-owner" class="inp" list="people-list" placeholder="Assign to…" autocomplete="off"><button class="btn" data-bulk="owner" ${dis}>Reassign</button></div>${peopleList()}</div>
      <div class="bk"><button class="btn block" data-bulk-exit>Done selecting</button></div>
    </div>`;
  }

  async function bulkRun(kind, arg) {
    const list = [...S.pick].map(findAct).filter(Boolean);
    if (!list.length || S.bulkBusy) return;
    let want;
    if (kind === "done") want = { status: "Done" };
    else if (kind === "progress") want = { status: "In Progress" };
    else if (kind === "drop") want = { status: "Cancelled" };
    else if (kind === "archive") want = { archived: true };
    else if (kind === "date") {
      const v = arg || ($("#bk-due") || {}).value;
      if (!v) return toast("Pick a date first");
      want = { due: new Date(v + "T12:00:00"), confirm: true };
    } else if (kind === "owner") {
      const o = cleanName(arg != null ? arg : ($("#bk-owner") || {}).value || "");
      if (!o) return toast("Type a name first");
      want = { owner: o };
    }
    const undo = [], sessions = new Set();
    let ok = 0, failed = 0;
    S.dirty = true;
    for (const a of list) {
      S.bulkBusy = `Saving ${ok + failed + 1} of ${list.length}…`; render();
      try {
        const changes = want.archived ? { archived: true } : actionChanges(a, want);
        if (!changes || !Object.keys(changes).length) { ok++; continue; }
        const prev = { status: a.status, owner: a.owner, completed: a.completed };
        Object.assign(a, await S.source.saveAction(a, changes));
        if (want.archived) { a.archived = true; S.actions = S.actions.filter((x) => x.rec !== a.rec); (S.archived = S.archived || []).unshift(a); }
        if (changes.status) { sessions.add(a.session); undo.push([a, { status: prev.status }]); }
        else if (changes.owner !== undefined) undo.push([a, { owner: prev.owner || "" }]);
        ok++;
      } catch (e) {
        console.error(e); failed++;
        if (authErr(e)) { toast("Your sign-in expired. Reload and sign in again."); break; }
      }
    }
    S.actions.sort(actionSort);
    for (const rec of sessions) { try { await autoResolve(rec); } catch (e) { console.error(e); } }
    S.bulkBusy = null; S.dirty = false; S.pick = new Set();
    const msg = failed ? `Updated ${ok}. ${failed} couldn't be saved. Try those again.` : `Updated ${plural(ok, "action")}. They'll sync to your iPhone.`;
    toast(msg, undo.length && !failed ? { label: "Undo", run: () => undoBulk(undo) } : null);
    render();
  }
  async function undoBulk(undo) {
    S.dirty = true;
    for (const [a, want] of undo) { try { const ch = actionChanges(a, want); if (ch && Object.keys(ch).length) Object.assign(a, await S.source.saveAction(a, ch)); } catch (e) { console.error(e); } }
    S.actions.sort(actionSort); S.dirty = false; toast("Restored"); render();
  }

  // Chase: one email to a person listing what they owe, overdue first. Uses their email if any action has it.
  function chaseAll(owner) {
    const mine = S.actions.filter((a) => a.owner === owner && isOpen(a));
    const over = mine.filter(isOverdue).sort((a, b) => a.due - b.due);
    const items = (over.length ? over : mine.slice().sort(actionSort)).slice(0, 20);
    const email = (mine.find((a) => a.ownerEmail) || {}).ownerEmail || "";
    const first = owner.split(" ")[0];
    const line = (a) => { const s = sess(a.session); return `• ${a.text}${a.due ? ` (due ${fmtDate(a.due)})` : ""}${s && !isHolder(s) ? ` · ${s.title}` : ""}`; };
    const rest = (over.length ? over.length : mine.length) - items.length;
    const body = `Hi ${first},\n\n${over.length === 1 ? `One item from our meetings is past its due date. Could you give me a quick update, or a new date?` : over.length ? `A few items from our meetings are past their due dates. Could you give me a quick update on these, or a new date for each?` : `Here's what I have open with you from our meetings. Could you give me a quick update when you have a minute?`}\n\n${items.map(line).join("\n")}${rest > 0 ? `\n…and ${rest} more.` : ""}\n\nThanks,\n${(S.profile && S.profile.name) || myName() || ""}`.trim();
    const subject = over.length === 1 ? "Overdue item: quick update" : over.length ? `Overdue items: ${over.length} to update` : "Open items: quick update";
    return { href: `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, n: items.length + Math.max(0, rest), over: over.length };
  }

  // Merge names: rewrites the owner on every action (archived too) so one person isn't split across two spellings.
  function nameSuggestions() {
    const count = new Map();
    [...S.actions, ...(S.archived || [])].forEach((a) => { if (a.owner) count.set(a.owner, (count.get(a.owner) || 0) + 1); });
    const names = [...count.keys()], out = [];
    for (const a of names) {
      const al = a.toLowerCase();
      if (al.includes("@") || al.length < 3) continue;
      const hits = names.filter((b) => b !== a && b.toLowerCase() !== al && b.split(" ").length > a.split(" ").length &&
        b.toLowerCase().split(" ")[0].startsWith(al.split(" ")[0]) && (a.split(" ").length === 1 || b.toLowerCase().startsWith(al)));
      if (hits.length === 1) out.push({ from: a, to: hits[0], n: count.get(a) });
    }
    names.forEach((a) => names.forEach((b) => { if (a < b && a.toLowerCase() === b.toLowerCase()) out.push({ from: count.get(a) < count.get(b) ? a : b, to: count.get(a) < count.get(b) ? b : a, n: Math.min(count.get(a), count.get(b)) }); }));
    return out.slice(0, 10);
  }
  function mergePanel() {
    const count = new Map();
    [...S.actions, ...(S.archived || [])].forEach((a) => { if (a.owner) count.set(a.owner, (count.get(a.owner) || 0) + 1); });
    const names = [...count.keys()].sort((a, b) => a.localeCompare(b)), sug = nameSuggestions();
    return `<div class="detail bulk">
      <div class="head"><small class="ctx">People</small><h2 class="act-t">Merge names</h2>
        <p class="hint" style="margin:6px 0 0">When one person shows up under two names, merge them. Every action under the first name moves to the second, including done and archived ones, and syncs to your iPhone.</p></div>
      ${S.bulkBusy ? `<div class="banner gold">${esc(S.bulkBusy)}</div>` : ""}
      ${sug.length ? `<div class="bk"><h3>Looks like the same person</h3>${sug.map((x) => `<div class="mg-row"><span><b>${esc(x.from)}</b> <i>(${x.n})</i> → <b>${esc(x.to)}</b></span><button class="btn sm" data-merge-from="${esc(x.from)}" data-merge-to="${esc(x.to)}" ${S.bulkBusy ? "disabled" : ""}>Merge</button></div>`).join("")}</div>` : ""}
      <div class="bk"><h3>Merge any two</h3><div class="kv">
        <label for="mg-from">Move</label><select id="mg-from" class="sel">${names.map((n) => `<option value="${esc(n)}">${esc(n)} (${count.get(n)})</option>`).join("")}</select>
        <label for="mg-to">Into</label><input id="mg-to" class="inp" list="people-list" placeholder="The name to keep" autocomplete="off">
        <span></span><div><button class="btn primary" data-merge-go ${S.bulkBusy ? "disabled" : ""}>Merge</button></div></div>${peopleList()}</div>
      <div class="hint">Future meetings may still use the short name. Merge again, or fix the owner when you review the meeting.</div>
      <div class="bk"><button class="btn block" data-merge-exit>Close</button></div>
    </div>`;
  }
  async function mergeNames(from, to) {
    to = cleanName(to || "");
    if (!from || !to) return toast("Pick both names first");
    if (from === to) return toast("Those are the same name");
    const list = [...S.actions, ...(S.archived || [])].filter((a) => a.owner === from);
    S.pick = new Set(list.map((a) => a.rec));
    S.dirty = true;
    let ok = 0, failed = 0;
    for (const a of list) {
      S.bulkBusy = `Moving ${ok + failed + 1} of ${list.length} to ${to}…`; render();
      try { Object.assign(a, await S.source.saveAction(a, { owner: to })); ok++; }
      catch (e) { console.error(e); failed++; if (authErr(e)) { toast("Your sign-in expired. Reload and sign in again."); break; } }
    }
    S.bulkBusy = null; S.dirty = false; S.pick = null;
    if (S.owner === from) S.owner = to;
    toast(failed ? `Moved ${ok}. ${failed} couldn't be saved. Try again.` : `Merged: ${plural(ok, "action")} now under ${to}.`);
    render();
  }

  // ---------- Overdue review: one at a time, like the app's OverdueReviewView ----------
  function startReview() {
    S.review = { queue: S.actions.filter(isOverdue).sort(actionSort).map((a) => a.rec), i: 0, done: 0 };
    S.creating = null; render();
  }
  function reviewCurrent() {
    const r = S.review; if (!r) return null;
    while (r.i < r.queue.length) {
      const a = S.actions.find((x) => x.rec === r.queue[r.i]);
      if (a && isOverdue(a)) return a;
      r.i++;
    }
    return null;
  }
  function chaseLink(a) {
    const s = sess(a.session), first = (a.owner || "").split(" ")[0] || "there";
    const body = `Hi ${first},\n\nFollowing up on an open item${s ? ` from our "${s.title}" meeting` : ""} when you have a chance:\n\n• ${a.text}${a.due ? ` (due ${fmtDate(a.due)})` : ""}\n\nThanks so much!`;
    return `mailto:${encodeURIComponent(a.ownerEmail || "")}?subject=${encodeURIComponent("Following up: " + a.text)}&body=${encodeURIComponent(body)}`;
  }
  function reviewCard() {
    const r = S.review, a = reviewCurrent();
    if (!a) return `<div class="detail review"><div class="head"><h2>All caught up</h2>
      <p class="fine">You went through ${r.queue.length} overdue action${r.queue.length === 1 ? "" : "s"}${r.done ? `, ${r.done} handled` : ""}.</p></div>
      <div class="row-btns"><button class="btn primary" data-rv="close">Close</button></div></div>`;
    const s = sess(a.session);
    return `<div class="detail review">
      <div class="fine">${r.i + 1} of ${r.queue.length} overdue</div>
      <div class="head"><h2 class="act-t long">${esc(a.text)}</h2>
        <div class="m">${a.owner ? `<span>${esc(a.owner)}</span>` : ""}<span class="chip red">${esc(relDue(a.due))}</span>${s ? `<span>${esc(s.title)}</span>` : ""}</div></div>
      <div class="row-btns" style="flex-wrap:wrap">
        <button class="btn primary" data-rv="done">Done</button>
        <button class="btn" data-rv="drop">Drop</button>
        <a class="btn" href="${chaseLink(a)}" data-rv="chase">Chase</a>
        <button class="btn" data-rv="skip">Skip</button>
      </div>
      <div class="kv">
        <label for="rv-due">New date</label><div class="row-btns"><input id="rv-due" type="date" min="${isoDay(new Date())}" value="${isoDay(new Date(Date.now() + 7 * DAY))}"><button class="btn" data-rv="date">Move</button></div>
        <label for="rv-owner">Reassign</label><div class="row-btns"><input id="rv-owner" value="${esc(a.owner)}" placeholder="New owner"><button class="btn" data-rv="owner">Reassign</button></div>
      </div>
      <div class="row-btns"><button class="btn sm" data-rv="close">Stop reviewing</button></div>
    </div>`;
  }
  async function reviewDo(kind) {
    const r = S.review, a = reviewCurrent();
    if (kind === "close" || !a) { S.review = null; render(); return; }
    if (kind === "chase") { r.i++; setTimeout(render, 300); return; }
    if (kind === "skip") { r.i++; render(); return; }
    const want = kind === "done" ? { status: "Done" } : kind === "drop" ? { status: "Cancelled" }
      : kind === "date" ? { due: (($("#rv-due") || {}).value ? new Date(($("#rv-due").value) + "T17:00:00") : null), confirm: true }
      : { owner: ($("#rv-owner") || {}).value || "" };
    if (kind === "date" && !want.due) return toast("Pick a date first");
    if (kind === "owner" && !want.owner.trim()) return toast("Type a name first");
    if (kind === "owner") want.owner = cleanName(want.owner);
    r.i++; r.done++;
    await updateAction(a, want);
  }

  // App rule: when every live action in a meeting is Done or Cancelled, its Active decisions become Resolved.
  async function autoResolve(sessionRec) {
    if (!sessionRec) return;
    const acts = S.actions.filter((x) => x.session === sessionRec);
    if (!acts.length || !acts.every((x) => x.status === "Done" || x.status === "Cancelled")) return;
    const active = S.decisions.filter((d) => d.session === sessionRec && d.status === "Active");
    for (const d of active) {
      try { Object.assign(d, await S.source.saveDecision(d, { status: "Resolved" })); } catch (e) { console.error(e); }
    }
    if (active.length) toast(`All actions complete. ${active.length === 1 ? "1 decision" : active.length + " decisions"} resolved.`);
  }

  // Owner picker: everyone who owns an action or attended a meeting, like the app's known-people list.
  function people() {
    const seen = new Map();
    for (const n of [...S.actions.map((a) => a.owner), ...S.sessions.flatMap((s) => s.participants)]) {
      const t = (n || "").trim();
      if (t && !seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t);
    }
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
  }
  function showOwners(input) {
    const ul = $("#owner-list"); if (!ul) return;
    const q = input.value.trim().toLowerCase();
    const hits = people().filter((n) => !q || n.toLowerCase().includes(q)).filter((n) => n.toLowerCase() !== q).slice(0, 8);
    S.ownerIdx = -1;
    ul.innerHTML = hits.map((n, i) => `<li role="option" data-owner="${esc(n)}" id="ow-${i}">${esc(n)}</li>`).join("");
    ul.hidden = !hits.length;
    input.setAttribute("aria-expanded", hits.length ? "true" : "false");
  }
  function hideOwners() { const ul = $("#owner-list"); if (ul) ul.hidden = true; const i = $("#f-owner"); if (i) i.setAttribute("aria-expanded", "false"); }

  async function deleteSession(rec, btn) {
    const s = sess(rec); if (!s) return;
    btn.disabled = true; btn.textContent = "Deleting…";
    S.dirty = true;
    try {
      apply(await S.source.deleteSession(rec));
      S.source.deleteAudio(s);
      S.confirmDelete = null; S.selected = null; S.selectedSession = null;
      toast(`"${s.title}" deleted.`);
      location.hash = "#/sessions";
    } catch (e) {
      console.error(e);
      toast(authErr(e) ? "Your sign-in expired. Reload and sign in again." : "Couldn't delete. Check your connection and try again.");
      btn.disabled = false; btn.textContent = "Delete meeting";
    } finally { S.dirty = false; render(); }
  }

  // ---------- Reports ----------
  // Four action reports built from one model, shown as a preview here and rendered by reports.js as a
  // landscape PDF in the Dec 2026 brand. CSV carries the same rows for Excel. Overdue means what it
  // means everywhere else in the app: unfinished and past the due date in force. Closed late means
  // marked Done after that due date.
  const REPORTS = {
    register: { name: "Action register", kicker: "Action register", desc: "Every action in one table, filtered by status, person and period." },
    person: { name: "Actions by person", kicker: "Workload by person", desc: "Open, overdue and on-time rate for each owner, with their open actions." },
    overdue: { name: "Overdue actions", kicker: "Overdue report", desc: "Open actions past their due date, oldest first, with ageing by person." },
    history: { name: "Overdue history", kicker: "Overdue history", desc: "Every action that went overdue: still open, or closed late." },
  };
  const REP_PERIODS = { all: "All time", d30: "Last 30 days", d90: "Last 90 days", ytd: "This year", d365: "Last 12 months" };
  const REP_SCOPES = { open: "Open actions", overdue: "Overdue only", done: "Done", all: "All statuses" };
  S.rep = { type: "register", person: "", period: "all", scope: "open" };

  const repDate = (d) => d ? FMT.mdy.format(d) : "";
  const dayDiff = (a, b) => Math.round((startOfDay(a) - startOfDay(b)) / DAY);
  const daysOver = (a) => dayDiff(new Date(), a.due);
  const overText = (a) => { const d = daysOver(a); return d > 0 ? String(d) : "Today"; };
  const closedLate = (a) => a.status === "Done" && a.completed && a.due && dayDiff(a.completed, a.due) > 0;
  const onTime = (a) => a.status === "Done" && a.completed && a.due && dayDiff(a.completed, a.due) <= 0;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const pct = (n, d) => d ? `${Math.round((n / d) * 100)}%` : "–";
  const ownerOf = (a) => a.owner || "Unassigned";
  function meetingLabel(a) {
    const s = sess(a.session);
    if (!s || isHolder(s)) return "Quick capture";
    return `${s.title} · ${fmtDate(s.date)}`;
  }
  const actCell = (a) => ({ t: a.text, sub: meetingLabel(a) });
  const dueCell = (a) => !a.due ? "" : isOverdue(a) ? { t: repDate(a.due), sub: daysOver(a) > 0 ? `${plural(daysOver(a), "day")} overdue` : "Due today", red: true } : { t: repDate(a.due) };

  function repSince() {
    const p = S.rep.period, now = new Date();
    if (p === "d30") return new Date(now - 30 * DAY);
    if (p === "d90") return new Date(now - 90 * DAY);
    if (p === "d365") return new Date(now - 365 * DAY);
    if (p === "ytd") return new Date(now.getFullYear(), 0, 1);
    return null;
  }
  function repActions() {
    const since = repSince(), who = S.rep.person;
    return S.actions.filter((a) => a.status !== "Cancelled" || (S.rep.type === "register" && S.rep.scope === "all"))
      .filter((a) => !who || ownerOf(a) === who)
      .filter((a) => !since || ((sess(a.session) || {}).date || 0) >= since);
  }
  function repPeople() {
    const set = new Set(S.actions.map(ownerOf));
    return [...set].sort((a, b) => (a === "Unassigned") - (b === "Unassigned") || a.localeCompare(b));
  }

  function repModel() {
    const r = S.rep, def = REPORTS[r.type], all = repActions();
    const scope = [r.person || "Everyone", REP_PERIODS[r.period]];
    if (r.type === "register") scope.push(REP_SCOPES[r.scope]);
    const m = { type: r.type, title: def.name, kicker: def.kicker, scope: scope.join(" · "), generated: new Date(),
      reporter: (S.profile && S.profile.name) || myName(), org: (S.profile && S.profile.org) || "", kpis: [], sections: [], csvRows: [] };
    const actCols = (extra) => [{ key: "a", label: "Action", type: "action" }, ...extra];
    const ownerCol = { key: "o", label: "Owner", type: "owner", w: 96 };
    const dueCol = { key: "d", label: "Due", w: 92 };
    const prioCol = { key: "p", label: "Priority", type: "pill", w: 54 };
    const statCol = { key: "s", label: "Status", type: "pill", w: 66 };
    const row = (a, cells) => ({ cells: Object.assign({ a: actCell(a), o: ownerOf(a), d: dueCell(a), p: a.priority, s: a.status }, cells), tone: isOverdue(a) ? "red" : "" });

    if (r.type === "register") {
      const pick = { open: isOpen, overdue: isOverdue, done: (a) => a.status === "Done", all: () => true }[r.scope];
      const rows = all.filter(pick).sort(r.scope === "done" ? (a, b) => (b.completed || 0) - (a.completed || 0) : actionSort);
      m.kpis = [
        { n: rows.length, label: "In this report" }, { n: rows.filter(isOpen).length, label: "Open" },
        { n: rows.filter(isOverdue).length, label: "Overdue", tone: "red" }, { n: rows.filter(dueThisWeek).length, label: "Due in 7 days" },
        { n: rows.filter((a) => a.status === "Done").length, label: "Done" },
      ];
      m.sections.push({ title: REP_SCOPES[r.scope], sub: plural(rows.length, "action"), empty: "No actions match these filters.",
        cols: actCols([ownerCol, dueCol, { key: "c", label: "Closed", w: 70 }, prioCol, statCol]),
        rows: rows.map((a) => row(a, { c: a.status === "Done" ? repDate(a.completed) : "" })) });
      m.csvRows = rows;
    }

    if (r.type === "person") {
      const groups = new Map();
      all.forEach((a) => { const k = ownerOf(a); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(a); });
      const stats = [...groups].map(([name, list]) => {
        const dated = list.filter((a) => a.status === "Done" && a.due && a.completed);
        return { name, list, open: list.filter(isOpen), over: list.filter(isOverdue).length, prog: list.filter((a) => a.status === "In Progress").length,
          blocked: list.filter((a) => a.status === "Blocked").length, done: list.filter((a) => a.status === "Done").length,
          ontime: dated.filter(onTime).length, dated: dated.length };
      }).sort((a, b) => b.over - a.over || b.open.length - a.open.length || a.name.localeCompare(b.name));
      const tot = (k) => stats.reduce((n, s) => n + (Array.isArray(s[k]) ? s[k].length : s[k]), 0);
      m.kpis = [
        { n: stats.length, label: stats.length === 1 ? "Person" : "People" }, { n: tot("open"), label: "Open actions" },
        { n: tot("over"), label: "Overdue", tone: "red" }, { n: tot("done"), label: "Done" }, { n: pct(tot("ontime"), tot("dated")), label: "Done on time" },
      ];
      const num = (n, red) => ({ t: String(n), red: red && n > 0 });
      m.sections.push({ title: "Summary", sub: "On time = marked Done on or before the due date.",
        cols: [{ key: "n", label: "Person", type: "owner" }, { key: "op", label: "Open", type: "num", w: 52 }, { key: "ip", label: "In progress", type: "num", w: 64 },
          { key: "bl", label: "Blocked", type: "num", w: 54 }, { key: "ov", label: "Overdue", type: "num", w: 56 }, { key: "dn", label: "Done", type: "num", w: 52 },
          { key: "ot", label: "On time", type: "num", w: 60 }],
        rows: stats.map((s) => ({ tone: s.over ? "red" : "", cells: { n: s.name, op: num(s.open.length), ip: num(s.prog), bl: num(s.blocked, true), ov: num(s.over, true), dn: num(s.done), ot: { t: pct(s.ontime, s.dated) } } })) });
      stats.filter((s) => s.open.length).forEach((s) => {
        const list = s.open.slice().sort(actionSort);
        m.sections.push({ title: s.name, sub: `${plural(list.length, "open action")}${s.over ? ` · ${s.over} overdue` : ""} · ${pct(s.ontime, s.dated)} on time`,
          cols: actCols([dueCol, prioCol, statCol]), rows: list.map((a) => row(a, {})) });
        m.csvRows.push(...list);
      });
    }

    if (r.type === "overdue") {
      const rows = all.filter(isOverdue).sort((a, b) => daysOver(b) - daysOver(a));
      const band = (lo, hi) => rows.filter((a) => { const d = daysOver(a); return d >= lo && d <= hi; }).length;
      m.kpis = [
        { n: rows.length, label: "Overdue", tone: "red" }, { n: band(0, 7), label: "Up to 7 days" }, { n: band(8, 30), label: "8–30 days" },
        { n: band(31, 90), label: "31–90 days", tone: "red" }, { n: band(91, 1e6), label: "Over 90 days", tone: "red" },
      ];
      const by = new Map();
      rows.forEach((a) => { const k = ownerOf(a); if (!by.has(k)) by.set(k, []); by.get(k).push(a); });
      const people = [...by].map(([n, l]) => ({ n, l, oldest: Math.max(...l.map(daysOver)), avg: Math.round(l.reduce((t, a) => t + daysOver(a), 0) / l.length) }))
        .sort((a, b) => b.l.length - a.l.length || b.oldest - a.oldest);
      m.sections.push({ title: "By person", empty: "Nothing is overdue.",
        cols: [{ key: "n", label: "Person", type: "owner" }, { key: "c", label: "Overdue", type: "num", w: 60 }, { key: "u", label: "Urgent / High", type: "num", w: 80 },
          { key: "o", label: "Oldest (days)", type: "num", w: 80 }, { key: "v", label: "Average (days)", type: "num", w: 84 }],
        rows: people.map((p) => ({ cells: { n: p.n, c: { t: String(p.l.length), red: true }, u: { t: String(p.l.filter((a) => a.priority === "Urgent" || a.priority === "High").length) }, o: { t: String(p.oldest) }, v: { t: String(p.avg) } } })) });
      m.sections.push({ title: "Overdue actions", sub: "Most overdue first.", empty: "Nothing is overdue.",
        cols: actCols([ownerCol, { key: "d", label: "Due", w: 70 }, { key: "x", label: "Days over", type: "num", w: 58 }, prioCol, statCol]),
        rows: rows.map((a) => row(a, { d: repDate(a.due), x: { t: overText(a), red: true } })) });
      m.csvRows = rows;
    }

    if (r.type === "history") {
      const open = all.filter(isOverdue).sort((a, b) => daysOver(b) - daysOver(a));
      const late = all.filter(closedLate).sort((a, b) => (b.completed || 0) - (a.completed || 0));
      const doneDated = all.filter((a) => a.status === "Done" && a.due && a.completed);
      const avgLate = late.length ? Math.round(late.reduce((t, a) => t + dayDiff(a.completed, a.due), 0) / late.length) : 0;
      m.kpis = [
        { n: open.length + late.length, label: "Went overdue" }, { n: open.length, label: "Still open", tone: "red" },
        { n: late.length, label: "Closed late" }, { n: late.length ? `${avgLate}d` : "–", label: "Avg. days late" },
        { n: pct(doneDated.filter(onTime).length, doneDated.length), label: "Done on time" },
      ];
      m.note = "Closed late = marked Done after its due date. Actions with no due date are not included.";
      m.sections.push({ title: "Still open", sub: `${plural(open.length, "action")} past due and not done`, empty: "Nothing overdue is still open.",
        cols: actCols([ownerCol, { key: "d", label: "Due", w: 70 }, { key: "x", label: "Days over", type: "num", w: 58 }, prioCol, statCol]),
        rows: open.map((a) => row(a, { d: repDate(a.due), x: { t: overText(a), red: true } })) });
      m.sections.push({ title: "Closed late", sub: `${plural(late.length, "action")} done after the due date`, empty: "No actions were closed late.",
        cols: actCols([ownerCol, { key: "d", label: "Due", w: 70 }, { key: "c", label: "Closed", w: 70 }, { key: "x", label: "Days late", type: "num", w: 58 }, prioCol]),
        rows: late.map((a) => ({ cells: { a: actCell(a), o: ownerOf(a), d: repDate(a.due), c: repDate(a.completed), x: { t: String(dayDiff(a.completed, a.due)) }, p: a.priority } })) });
      m.csvRows = [...open, ...late];
    }
    return m;
  }

  // Preview: the same model as the PDF, drawn as a page.
  function repCellHTML(v, col) {
    const o = v && typeof v === "object" ? v : { t: v };
    if (o.t == null || o.t === "") return '<span class="rp-dash">–</span>';
    if (col.type === "pill") {
      const c = { Done: "green", Blocked: "red", Urgent: "red", High: "gold", Open: "gold", "In Progress": "" }[o.t] || "";
      return `<span class="chip ${c}">${esc(o.t)}</span>`;
    }
    return `<span class="${o.red ? "rp-red" : ""}${col.type === "owner" ? " rp-b" : ""}">${esc(o.t)}</span>${o.sub ? `<small class="${o.red ? "rp-red" : ""}">${esc(o.sub)}</small>` : ""}`;
  }
  const REP_PREVIEW_ROWS = 150;
  function repPreview(m) {
    const who = m.reporter ? `Prepared by ${esc(m.reporter)}${m.org ? " · " + esc(m.org) : ""}` : "DECISIO.ai";
    return `<div class="rp-paper">
      <div class="rp-head"><div><small>${esc(m.kicker)}</small><b>${esc(m.title)}</b><span>${esc(m.scope)}</span></div>
        <div class="rp-who">${who}<br>${esc(repDate(m.generated))}</div></div>
      <div class="rp-body">
        <div class="rp-kpis">${m.kpis.map((k) => `<div class="rp-kpi ${k.tone === "red" && k.n && k.n !== "–" ? "red" : ""}"><b>${esc(k.n)}</b><span>${esc(k.label)}</span></div>`).join("")}</div>
        ${m.note ? `<p class="rp-note">${esc(m.note)}</p>` : ""}
        ${m.sections.map((s) => `<section class="rp-sec"><h4>${esc(s.title)}</h4>${s.sub ? `<p class="rp-sub">${esc(s.sub)}</p>` : ""}
          ${s.rows.length ? `<div class="rp-scroll"><table class="rp-t"><thead><tr>${s.cols.map((c) => `<th class="${c.type === "num" ? "r" : ""}">${esc(c.label)}</th>`).join("")}</tr></thead><tbody>
            ${s.rows.slice(0, REP_PREVIEW_ROWS).map((r) => `<tr class="${r.tone === "red" ? "od" : ""}">${s.cols.map((c) => `<td class="${c.type === "num" ? "r" : ""} ${c.type === "action" ? "act" : ""}">${repCellHTML(r.cells[c.key], c)}</td>`).join("")}</tr>`).join("")}
          </tbody></table></div>${s.rows.length > REP_PREVIEW_ROWS ? `<p class="rp-sub">+ ${s.rows.length - REP_PREVIEW_ROWS} more rows in the PDF and CSV.</p>` : ""}`
          : `<p class="rp-empty">${esc(s.empty || "Nothing to report.")}</p>`}</section>`).join("")}
        <div class="rp-foot"><span><b>DECISIO</b><i>.ai</i></span><span>Internal</span></div>
      </div></div>`;
  }

  // PDF is built as soon as the options settle, so Share runs straight from the click (Safari needs that).
  function repEnsurePDF(m) {
    const sig = JSON.stringify([S.rep, S.ver, (S.profile || {}).name]);
    if (S.repJob && S.repJob.sig === sig) return;
    const job = S.repJob = { sig, state: "busy" };
    (async () => {
      const pm = await pdfMakeLib();
      const blob = await new Promise((res, rej) => { try { pm.createPdf(window.DXActionReport.doc(m)).getBlob(res); } catch (e) { rej(e); } });
      Object.assign(job, { state: "ready", blob, name: window.DXActionReport.fileName(m), subject: `${m.title}: ${m.scope}`, cover: window.DXActionReport.cover(m) });
    })().catch((e) => { console.error("DECISIO action report error", e); job.state = "error"; })
      .finally(() => { if (S.repJob === job && S.view === "reports") paintRepOut(); });
  }
  function repOutHTML() {
    const j = S.repJob || { state: "busy" }, dis = j.state === "ready" ? "" : "disabled";
    return `${canShareFiles ? `<button class="btn primary" data-rep-do="share" ${dis}>${icon(I.send)}Share…</button>` : ""}
      <button class="btn ${canShareFiles ? "" : "primary"}" data-rep-do="pdf" ${dis}>${icon(I.dl)}Download PDF</button>
      <button class="btn" data-rep-do="email" ${dis}>Email</button>
      <button class="btn" data-rep-do="csv">${icon(I.dl)}CSV for Excel</button>
      <span class="muted rp-state">${j.state === "busy" ? "Preparing PDF…" : j.state === "error" ? "Couldn't build the PDF. Try again." : ""}</span>`;
  }
  function paintRepOut() { const box = $("#rep-out"); if (box) box.innerHTML = repOutHTML(); }

  function renderReports() {
    const r = S.rep, m = repModel();
    const sel = (id, opts, val) => `<select class="sel" id="${id}">${Object.entries(opts).map(([k, v]) => `<option value="${esc(k)}" ${k === val ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`;
    const people = { "": "Everyone" }; repPeople().forEach((p) => (people[p] = p));
    if (r.person && !(r.person in people)) people[r.person] = r.person;
    setTimeout(() => repEnsurePDF(m), 0);
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Reports</small><h1>Reports</h1></div></div>
      <div class="rp-cards">${Object.entries(REPORTS).map(([k, d]) => `<a href="#/reports/${k}" class="rp-card ${r.type === k ? "on" : ""}"><b>${esc(d.name)}</b><span>${esc(d.desc)}</span></a>`).join("")}</div>
      <div class="card rp-bar">
        <div class="rp-opts">
          <label>Person ${sel("rep-person", people, r.person)}</label>
          <label>Meetings ${sel("rep-period", REP_PERIODS, r.period)}</label>
          ${r.type === "register" ? `<label>Status ${sel("rep-scope", REP_SCOPES, r.scope)}</label>` : ""}
        </div>
        <div class="rp-out" id="rep-out">${repOutHTML()}</div>
      </div>
      ${repPreview(m)}`;
  }

  async function repDo(kind) {
    if (kind === "csv") return repCSV(repModel());
    const j = S.repJob; if (!j || j.state !== "ready") return;
    if (kind === "share") {
      const file = new File([j.blob], j.name, { type: "application/pdf" });
      navigator.share({ files: [file], title: j.subject, text: j.cover }).catch((e) => { if (e && e.name !== "AbortError") toast("Couldn't open sharing. Use Download or Email instead."); });
    } else if (kind === "pdf") { downloadBlob(j.blob, j.name); toast("PDF downloaded"); }
    else if (kind === "email") {
      downloadBlob(j.blob, j.name);
      setTimeout(() => { location.href = `mailto:?subject=${encodeURIComponent(j.subject)}&body=${encodeURIComponent(j.cover)}`; }, 300);
      toast("PDF downloaded. Attach it to the email.");
    }
  }

  function repCSV(m) {
    const q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const head = ["Action", "Owner", "Owner email", "Status", "Priority", "Due", "Days overdue", "Completed", "Days late", "Original due", "Times rescheduled", "Meeting", "Meeting date", "Notes"];
    const seen = new Set(), lines = [[`DECISIO.ai · ${m.title}`].map(q).join(","), [m.scope].map(q).join(","), [`Generated ${repDate(m.generated)}`].map(q).join(","), "", head.map(q).join(",")];
    m.csvRows.forEach((a) => {
      if (seen.has(a.rec)) return; seen.add(a.rec);
      const s = sess(a.session) || {};
      lines.push([a.text, ownerOf(a), a.ownerEmail, a.status, a.priority, isoDay(a.due), isOverdue(a) ? daysOver(a) : "", isoDay(a.completed),
        closedLate(a) ? dayDiff(a.completed, a.due) : "", a.originalDue && (!a.due || dayDiff(a.originalDue, a.due)) ? isoDay(a.originalDue) : "", a.reschedules || "",
        isHolder(s) ? "Quick capture" : s.title, isHolder(s) ? "" : isoDay(s.date), a.notes].map(q).join(","));
    });
    const base = m.title.replace(/[^A-Za-z0-9 ]/g, "").trim().replace(/ +/g, "_");
    downloadBlob(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv" }), `DECISIO_${base}_${isoDay(m.generated)}.csv`);
    toast("CSV downloaded");
  }

  // ---------- Ask (Dec 2026) ----------
  // Plain-language questions answered from the data already in this page: actions, decisions and meeting
  // summaries. No AI call and nothing leaves the browser. The app's Ask My Work (AI) stays on the iPhone.
  const STOP = new Set("a an the and or of to in on for with about what whats what's who whom does do did is are was were has have had i me my mine we our us you your it its this that these those when where which how much many any all from by at as be been last latest recent recently show tell list give please still open there their them they he she his her decide decided decision decisions agreed agree owe owes owed overdue late slipping behind meet met meeting meetings spoke talked actions action".split(" "));
  S.ask = { q: "", res: null };

  function askPerson(q) {
    const names = people();
    let best = null;
    for (const n of names) {
      const full = n.toLowerCase(), first = full.split(" ")[0];
      if (q.includes(full)) { if (!best || full.length > best.len) best = { name: n, len: full.length }; continue; }
      if (first.length >= 3 && new RegExp(`\\b${first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(q)) {
        const same = names.filter((m) => m.toLowerCase().split(" ")[0] === first);
        if (same.length === 1 && (!best || first.length > best.len)) best = { name: n, len: first.length };
      }
    }
    return best && best.name;
  }

  function askAnswer(raw) {
    const q = raw.toLowerCase().trim();
    if (!q) return null;
    const who = askPerson(q), me = myName();
    const words = q.replace(/[^a-z0-9@\s-]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w) && !(who && who.toLowerCase().split(" ").includes(w)));
    const ownedBy = (n) => (a) => (a.owner || "").toLowerCase() === n.toLowerCase();
    const r = { head: "", actions: [], decisions: [], meetings: [] };
    const metWith = (n) => meetings().filter((s) => s.participants.some((p) => p.toLowerCase() === n.toLowerCase() || p.toLowerCase().split(" ")[0] === n.toLowerCase().split(" ")[0] && n.split(" ").length === 1));

    if (/\b(last|when)\b.*\b(met|meet|meeting|spoke|talked)\b/.test(q) && who) {
      r.meetings = metWith(who).slice(0, 8);
      r.head = r.meetings.length ? `You last met ${who} on ${fmtDay(r.meetings[0].date)}, in “${r.meetings[0].title}”.` : `No meetings with ${who} as a participant.`;
      r.actions = S.actions.filter((a) => ownedBy(who)(a) && isOpen(a)).sort(actionSort).slice(0, 10);
      return r;
    }
    if (/\b(decide|decided|decision|decisions|agreed|agree)\b/.test(q)) {
      let ds = S.decisions;
      if (who) { const recs = new Set(metWith(who).map((s) => s.rec)); ds = ds.filter((d) => recs.has(d.session)); }
      if (words.length) ds = ds.filter((d) => words.some((w) => has(w, d.text, d.tags, d.notes, (sess(d.session) || {}).title)));
      r.decisions = ds.slice(0, 25);
      r.head = r.decisions.length ? `${plural(r.decisions.length, "decision")}${who ? ` from meetings with ${who}` : ""}${words.length ? ` mentioning ${words.join(", ")}` : ""}.` : "No decisions match that.";
      return r;
    }
    if (/\b(i owe|do i owe|my actions|my open|on my plate|mine)\b/.test(q) && !who) {
      r.actions = S.actions.filter((a) => isMine(a.owner, me) && isOpen(a)).sort(actionSort);
      const od = r.actions.filter(isOverdue).length;
      r.head = me ? `You have ${plural(r.actions.length, "open action")}${od ? `, ${od} overdue` : ""}.` : "Set your name on the Today page so I know which actions are yours.";
      return r;
    }
    if (/\b(overdue|late|slipping|behind|past due)\b/.test(q)) {
      r.actions = S.actions.filter((a) => isOverdue(a) && (!who || ownedBy(who)(a))).sort((a, b) => a.due - b.due);
      r.head = r.actions.length ? `${plural(r.actions.length, "action")} overdue${who ? ` for ${who}` : ""}. The oldest is ${daysOver(r.actions[0])} days past due.` : `Nothing overdue${who ? ` for ${who}` : ""}.`;
      return r;
    }
    if (who) {
      r.actions = S.actions.filter((a) => ownedBy(who)(a) && isOpen(a)).sort(actionSort);
      const od = r.actions.filter(isOverdue).length, m = metWith(who);
      r.meetings = m.slice(0, 5);
      r.head = `${who} has ${plural(r.actions.length, "open action")}${od ? `, ${od} overdue` : ""}.${m.length ? ` Last met ${fmtDate(m[0].date)}.` : ""}`;
      if (words.length) r.actions = r.actions.filter((a) => words.some((w) => has(w, a.text, a.notes, (sess(a.session) || {}).title)));
      return r;
    }
    if (!words.length) return { head: "Try a name, a topic, or one of the questions below.", actions: [], decisions: [], meetings: [] };
    const hit = (...p) => words.every((w) => has(w, ...p)) || words.filter((w) => has(w, ...p)).length >= Math.max(1, Math.ceil(words.length * 0.6));
    r.actions = S.actions.filter((a) => hit(a.text, a.notes, a.owner, (sess(a.session) || {}).title)).sort(actionSort).slice(0, 25);
    r.decisions = S.decisions.filter((d) => hit(d.text, d.tags, d.notes, (sess(d.session) || {}).title)).slice(0, 15);
    r.meetings = meetings().filter((s) => hit(s.title, s.summary, s.themes, s.participants, s.implication)).slice(0, 10);
    const n = r.actions.length + r.decisions.length + r.meetings.length;
    r.head = n ? `Found ${[r.meetings.length && plural(r.meetings.length, "meeting"), r.decisions.length && plural(r.decisions.length, "decision"), r.actions.length && plural(r.actions.length, "action")].filter(Boolean).join(", ")} about “${words.join(" ")}”.` : `Nothing about “${words.join(" ")}” in your actions, decisions or meeting summaries.`;
    return r;
  }

  function askSuggestions() {
    const sc = score(), top = sc.groups[0], first = S.actions.find(isOverdue);
    const theme = (meetings().find((s) => s.themes.length) || {}).themes;
    return [
      top && `What does ${top.owner} owe me?`,
      "What's overdue?",
      "What do I owe?",
      top && `When did I last meet ${top.owner}?`,
      theme && `What did we decide about ${theme[0].split(" ").slice(0, 2).join(" ")}?`,
    ].filter(Boolean).slice(0, 5);
  }

  function renderAsk() {
    const r = S.ask.res;
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Ask</small><h1>Ask your work</h1></div></div>
      <form id="ask-form" class="ask-box"><input id="ask-in" class="inp" placeholder="e.g. What does Maria owe me?" value="${esc(S.ask.q)}" autocomplete="off"><button class="btn primary" type="submit">Ask</button></form>
      <div class="quick">${askSuggestions().map((x) => `<button type="button" class="btn sm" data-ask="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      ${r ? `<div class="card ask-res"><p class="ask-head">${esc(r.head)}</p>
        ${r.meetings.length ? `<h3>Meetings</h3><div class="list">${r.meetings.map(sessionRow).join("")}</div>` : ""}
        ${r.decisions.length ? `<h3>Decisions</h3><div class="list">${r.decisions.map(decisionRow).join("")}</div>` : ""}
        ${r.actions.length ? `<h3>Actions</h3><div class="list">${r.actions.slice(0, 40).map((a) => actionRow(a)).join("")}</div>${r.actions.length > 40 ? `<p class="muted">+${r.actions.length - 40} more in Actions</p>` : ""}` : ""}
      </div>` : ""}
      <p class="hint">Answers come from your actions, decisions and meeting summaries, worked out in this browser. For AI answers across everything, use Ask My Work in the app.</p>`;
  }
  function runAsk(q) { S.ask.q = q; S.ask.res = askAnswer(q); render(); }

  // ---------- Meetings ----------
  function renderSessions() {
    const q = S.q.toLowerCase();
    const rows = meetings().filter((s) => has(q, s.title, s.participants, s.summary, s.themes));
    const s = S.selected && sess(S.selected);
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Sessions</small><h1>Meetings</h1></div><div class="right">${refreshBtn()}${searchBox("Search meetings, people, topics")}</div></div>
      <div class="split">
        <div class="card"><div class="list">${rows.length ? rows.map(sessionRow).join("") : '<div class="empty">No meetings match.</div>'}</div></div>
        <div class="card">${s ? sessionDetail(s) : '<div class="empty">Pick a meeting to see the summary, actions and transcript.</div>'}</div>
      </div>`;
  }

  function sessionDetail(s) {
    S.selectedSession = s.rec;
    const acts = S.actions.filter((a) => a.session === s.rec);
    const decs = S.decisions.filter((d) => d.session === s.rec);
    const risks = S.risks.filter((r) => r.session === s.rec);
    const bl = (title, arr) => arr.length ? `<div><h3>${title}</h3><ul class="bul">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
    return `<div class="detail">
      <div class="head"><div class="topbar"><h2 style="margin:0">${esc(s.title)}</h2>
        <div class="right"><button class="btn sm" data-prep-from="${esc(s.rec)}">Prep follow-up</button><button class="btn primary sm" data-report-open="${esc(s.rec)}">${icon(I.send)}Send report</button></div></div>
        <div class="m"><span>${esc(fmtDay(s.date))} · ${esc(fmtTime(s.date))}</span>${s.duration ? `<span>${esc(fmtDur(s.duration))}</span>` : ""}${s.conf ? `<span class="chip">${esc(s.conf)}</span>` : ""}</div>
        ${s.participants.length ? `<div class="m">${esc(s.participants.join(", "))}</div>` : ""}</div>
      ${S.report && S.report.rec === s.rec ? reportPanel(s) : ""}
      ${s.status !== "Complete" ? `<div class="banner" style="align-items:center;justify-content:space-between"><span>${s.status === "Failed" ? "Processing failed on your iPhone." : s.status === "Pending AI" ? "Waiting for your iPhone to finish the analysis." : "This meeting is still processing on your iPhone or iPad."} ${canRequeue(s) ? "Reprocess sends it back to your iPhone, which picks it up next time DECISIO opens." : "Refresh to check for the results."}</span><span class="row-btns">${canRequeue(s) ? `<button class="btn sm primary" data-requeue="${esc(s.rec)}">Reprocess</button>` : ""}${refreshBtn("sm")}</span></div>` : ""}
      ${bl("Summary", s.summary)}
      ${s.implication ? `<div><h3>Leadership implication</h3><div class="note">${esc(s.implication)}</div></div>` : ""}
      ${s.hasAudio ? '<div id="audio-box"><h3>Recording</h3><div class="hint">Loading…</div></div>' : ""}
      <div><div class="topbar"><h3 style="margin:0">Decisions</h3><div class="right"><button class="btn sm" data-new-decision="${esc(s.rec)}">Add decision</button></div></div>
        ${decs.length ? `<div class="list">${decs.map(decisionRow).join("")}</div>` : '<div class="hint">No decisions recorded.</div>'}</div>
      <div><div class="topbar"><h3 style="margin:0">Actions</h3><div class="right"><button class="btn sm" data-new-action="${esc(s.rec)}">Add action</button></div></div>
        ${acts.length ? `<div class="list">${acts.sort(actionSort).map((a) => actionRow(a, { noMeeting: true })).join("")}</div>` : '<div class="hint">No actions.</div>'}</div>
      ${risks.length ? `<div><h3>Risks</h3><ul class="bul">${risks.map((r) => `<li>${esc(r.text)}${r.type === "Inferred" ? ' <span class="chip">Inferred</span>' : ""}</li>`).join("")}</ul></div>` : ""}
      ${bl("Open questions", s.openQuestions)}
      ${bl("Before the next meeting", s.beforeNext)}
      ${s.themes.length ? `<div><h3>Themes</h3>${s.themes.map((t) => `<span class="chip gold">${esc(t)}</span> `).join("")}</div>` : ""}
      <div>
        <div class="topbar"><h3 style="margin:0">Transcript</h3>
          <div class="right"><div class="tabs">
            <a href="#" data-tx="focusedTranscript" class="${S.txMode === "focusedTranscript" ? "on" : ""}">Focused</a>
            <a href="#" data-tx="transcript" class="${S.txMode === "transcript" ? "on" : ""}">Full</a></div>
            <label class="search" style="min-width:180px">${icon(I.search)}<input id="txq" type="search" placeholder="Find in transcript" value="${esc(S.txQ)}"></label></div></div>
        <div id="tx" class="transcript" style="margin-top:10px"><div class="spin"></div></div>
      </div>
      <div class="danger">${S.confirmDelete === s.rec
        ? `<p><b>Delete this meeting?</b> ${acts.length || decs.length ? `Its ${[acts.length && `${acts.length} action${acts.length > 1 ? "s" : ""}`, decs.length && `${decs.length} decision${decs.length > 1 ? "s" : ""}`].filter(Boolean).join(" and ")} will be deleted too. ` : ""}This removes it from all your devices and can't be undone.</p>
           <div class="row-btns"><button class="btn danger-btn" data-delete-yes="${esc(s.rec)}">Delete meeting</button><button class="btn" data-delete-no>Cancel</button></div>`
        : `<button class="btn" data-delete="${esc(s.rec)}">Delete meeting</button>`}</div>
    </div>`;
  }

  // ---------- Send report ----------
  // Same three reports the app's Share Report offers (SessionReportService), plus plain text. The PDF is
  // built in the browser with pdfmake, loaded on first use, and prepared as soon as the panel opens so
  // Share can open straight from the click (browsers only allow sharing directly from a user action).
  const REPORT_STYLES = { brief: "Executive brief", record: "Meeting record", "record-tx": "Meeting record + transcript" };
  const canShareFiles = (() => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] })); } catch (e) { return false; } })();
  let pdfLib = null;
  const loadScript = (src) => new Promise((res, rej) => { const el = document.createElement("script"); el.src = src; el.onload = res; el.onerror = () => rej(new Error("Couldn't load " + src)); document.head.appendChild(el); });
  async function pdfMakeLib() {
    if (!pdfLib) pdfLib = loadScript("vendor/pdfmake.min.js?v=0.2.23").then(() => loadScript("vendor/vfs_fonts.js?v=0.2.23")).then(() => window.pdfMake);
    try { return await pdfLib; } catch (e) { pdfLib = null; throw e; }
  }
  async function fullText(rec, field) {
    const key = rec + "|" + field;
    if (!(key in S.tx)) { try { S.tx[key] = await S.source.text(rec, field); } catch (e) { S.tx[key] = null; } }
    const v = S.tx[key];
    return typeof v === "string" ? v : "";
  }
  async function reportModel(s, withTranscript) {
    return {
      title: s.title, date: s.date, duration: s.duration, conf: s.conf, participants: s.participants, summary: s.summary,
      implication: s.implication, openQuestions: s.openQuestions,
      // The app's Settings name wins, as it does for reports sent from the iPhone.
      reporter: (S.profile && S.profile.name) || myName(), organization: (S.profile && S.profile.org) || "",
      decisions: S.decisions.filter((d) => d.session === s.rec),
      actions: S.actions.filter((a) => a.session === s.rec).sort(actionSort),
      risks: S.risks.filter((r) => r.session === s.rec),
      // The app prefers the full transcript and falls back to the focused one.
      transcript: withTranscript ? ((await fullText(s.rec, "transcript")) || (await fullText(s.rec, "focusedTranscript"))) : "",
    };
  }
  function prepareReport(rec, style) {
    const s = sess(rec); if (!s) return;
    const job = { rec, style, state: "busy" };
    S.report = job; render();
    const opts = { style: style === "brief" ? "brief" : "record", transcript: style === "record-tx" };
    (async () => {
      const m = await reportModel(s, opts.transcript);
      const pm = await pdfMakeLib();
      const blob = await new Promise((res, rej) => { try { pm.createPdf(window.DXReport.doc(m, opts)).getBlob(res); } catch (e) { rej(e); } });
      Object.assign(job, { state: "ready", m, opts, blob, name: window.DXReport.fileName(m, opts), subject: window.DXReport.subject(m, opts), cover: window.DXReport.coverMessage(m, opts) });
    })().catch((e) => { console.error("DECISIO report error", e); job.state = "error"; })
      .finally(() => { if (S.report === job) render(); });
  }
  function reportPanel(s) {
    const r = S.report, ready = r.state === "ready", dis = ready ? "" : "disabled";
    return `<div class="report">
      <div class="topbar"><h3 style="margin:0">Send report</h3><div class="right"><button class="btn sm" data-report-close>Close</button></div></div>
      <div class="tabs">${Object.entries(REPORT_STYLES).map(([k, v]) => `<a href="#" data-report-style="${k}" class="${r.style === k ? "on" : ""}">${esc(v)}</a>`).join("")}</div>
      <div class="row-btns" style="flex-wrap:wrap">
        ${canShareFiles ? `<button class="btn primary" data-report-do="share" ${dis}>${icon(I.send)}Share…</button>` : ""}
        <button class="btn ${canShareFiles ? "" : "primary"}" data-report-do="email" ${dis}>Email</button>
        <button class="btn" data-report-do="download" ${dis}>${icon(I.dl)}Download PDF</button>
        <button class="btn" data-report-do="text">Copy as text</button>
      </div>
      <p class="fine" style="margin:0">${r.state === "busy" ? "Preparing the PDF…" : r.state === "error" ? "Couldn't build the PDF. Check your connection and try again." :
        `${esc(r.name)} is ready. ${canShareFiles ? "Share sends the PDF with a cover message to Mail, Messages or AirDrop. " : ""}Email downloads the PDF and opens a message with the cover note, so you can attach it.`}</p>
    </div>`;
  }
  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function reportAction(kind) {
    const r = S.report; if (!r) return;
    if (kind === "text") {
      const s = sess(r.rec); if (!s) return;
      const txt = window.DXReport.plainText(await reportModel(s, false));
      try { await navigator.clipboard.writeText(txt); toast("Report copied. Paste it into an email or chat."); }
      catch (e) { toast("Couldn't copy. Your browser blocked clipboard access."); }
      return;
    }
    if (r.state !== "ready") return;
    if (kind === "share") {
      const file = new File([r.blob], r.name, { type: "application/pdf" });
      navigator.share({ files: [file], title: r.subject, text: r.cover }).catch((e) => { if (e && e.name !== "AbortError") toast("Couldn't open sharing. Use Email or Download instead."); });
    } else if (kind === "download") {
      downloadBlob(r.blob, r.name); toast("PDF downloaded");
    } else if (kind === "email") {
      downloadBlob(r.blob, r.name);
      setTimeout(() => { location.href = `mailto:?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.cover)}`; }, 300);
      toast("PDF downloaded. Attach it to the email.");
    }
  }

  S.audio = {};
  async function loadAudio() {
    const s = sess(S.selected), box = $("#audio-box");
    if (!s || !box) return;
    if (!(s.rec in S.audio)) { S.audioErr = ""; S.audio[s.rec] = await S.source.audio(s); }
    const b = $("#audio-box"); if (!b || S.selected !== s.rec) return;
    const url = S.audio[s.rec];
    b.innerHTML = url
      ? `<h3>Recording</h3><audio controls preload="metadata" src="${esc(url)}" style="width:100%"></audio><div class="hint">A smaller copy for the web. The full-quality recording stays on your iPhone and in iCloud Drive.</div>`
      : `<h3>Recording</h3><div class="hint">Not on the web yet. Open the latest DECISIO on your iPhone and keep it open on Wi-Fi for a few minutes, then reload this page.</div>${S.debug ? `<p class="fine">Debug: looked for WebAudio/${esc((s.id || "").toUpperCase())} in ${new URLSearchParams(location.search).has("dev") ? "development" : "production"}${S.audioErr ? " · " + esc(S.audioErr) : " · not found"}</p>` : ""}`;
  }
  async function loadTranscript() {
    const s = sess(S.selected); const box = $("#tx");
    if (!s || !box) return;
    const key = s.rec + "|" + S.txMode;
    if (!(key in S.tx)) {
      try { S.tx[key] = await S.source.text(s.rec, S.txMode); } catch (e) { S.tx[key] = null; }
      // Older meetings may only have the full transcript.
      if (S.txMode === "focusedTranscript" && !S.tx[key]) {
        const full = s.rec + "|transcript";
        if (!(full in S.tx)) { try { S.tx[full] = await S.source.text(s.rec, "transcript"); } catch (e) { S.tx[full] = null; } }
        if (S.tx[full]) S.tx[key] = { fallback: S.tx[full] };
      }
    }
    if (S.selected !== s.rec || !$("#tx")) return;
    paintTranscript(S.tx[key]);
  }

  // Speaker-labelled transcripts (one "Name: text" line per turn, written by the app's
  // on-device diarization) get the speaker in bold. Plain transcripts are left alone.
  function speakerBold(h) {
    const lines = h.split("\n").filter((l) => l.trim());
    const re = /^([^:\n<]{1,40}): /;
    if (lines.length < 2 || !lines.every((l) => re.test(l))) return h;
    return h.replace(/^([^:\n<]{1,40}): /gm, "<b>$1:</b> ");
  }

  function paintTranscript(v) {
    const box = $("#tx"); if (!box) return;
    let note = "";
    if (v && v.fallback) { note = '<p class="muted" style="margin:0 0 8px">No focused transcript for this meeting, so here is the full one.</p>'; v = v.fallback; }
    if (v && v.url) { box.innerHTML = `This transcript is large. <a href="${esc(v.url)}" target="_blank" rel="noopener">Open it in a new tab</a>.`; return; }
    if (!v) { box.innerHTML = '<span class="muted">No transcript for this meeting.</span>'; return; }
    if (S.txEscSrc !== v) { S.txEscSrc = v; S.txEsc = speakerBold(esc(v)); }
    let h = S.txEsc;
    const q = S.txQ.trim();
    if (q.length > 1) {
      const re = new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      h = h.replace(re, (m) => `<mark>${m}</mark>`);
    }
    box.innerHTML = note + h;
    const m = box.querySelector("mark"); if (m) box.scrollTop = Math.max(0, m.offsetTop - box.offsetTop - box.clientHeight / 2);
  }

  // ---------- Decisions ----------
  function decisionRow(d) {
    const s = sess(d.session);
    return `<a class="row ${S.view === "decisions" && S.selectedDecision === d.rec ? "sel" : ""}" href="#" data-decision="${esc(d.rec)}">
      <div class="body"><div class="t">${esc(d.text)}</div>
        <div class="m">${s ? `<span>${esc(s.title)} · ${esc(fmtDate(s.date))}</span>` : ""}${d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div>
      <div class="end">${decChip(d.status)}</div></a>`;
  }

  function renderDecisions() {
    const q = S.q.toLowerCase();
    const tabs = ["Active", "Resolved", "Reversed", "Superseded", "all"];
    const count = (k) => k === "all" ? S.decisions.length : S.decisions.filter((d) => d.status === k).length;
    const rows = S.decisions.filter((d) => (S.filter === "all" || d.status === S.filter) && has(q, d.text, d.tags, d.notes, (sess(d.session) || {}).title));
    const sel = S.decisions.find((d) => d.rec === S.selectedDecision);
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Decision log</small><h1>Decisions</h1></div><div class="right">${searchBox("Search decisions")}<button class="btn primary" data-new-decision>New decision</button></div></div>
      <div class="tabs">${tabs.map((k) => `<a href="#/decisions/${k}" class="${S.filter === k ? "on" : ""}">${k === "all" ? "All" : k}<i>${count(k)}</i></a>`).join("")}</div>
      <div class="split">
        <div class="card"><div class="list">${rows.length ? rows.slice(0, S.limit).map(decisionRow).join("") : '<div class="empty">No decisions here.</div>'}</div>
          ${rows.length > S.limit ? `<button class="btn block" data-more>Show ${Math.min(PAGE, rows.length - S.limit)} more of ${rows.length - S.limit}</button>` : ""}</div>
        <div class="card" id="ddetail">${S.creating === "decision" ? newDecisionForm() : sel ? decisionDetail(sel) : '<div class="empty">Pick a decision to see where it came from and update it.</div>'}</div>
      </div>`;
  }

  // ---------- decision detail ----------
  // The app's decision statuses: Active, Resolved, Reversed, Superseded. Supersession is stored on the
  // newer decision (supersedesId = the older decision's id), as in the app's model.
  const decKey = (d) => d.id || d.rec;
  const DEC_MOVES = {
    Active: [["Resolved", "Mark as resolved"], ["Superseded", "Mark as superseded"], ["Reversed", "Reverse"]],
    Resolved: [["Active", "Reopen"]], Superseded: [["Active", "Reopen"]], Reversed: [["Active", "Reactivate"]],
  };
  function decisionDetail(d) {
    const s = sess(d.session);
    const replaces = d.supersedesId && S.decisions.find((x) => decKey(x) === d.supersedesId);
    const replacedBy = S.decisions.filter((x) => x.supersedesId && x.supersedesId === decKey(d));
    const others = S.decisions.filter((x) => x.rec !== d.rec && x.status === "Active");
    const link = (x) => `<a href="#" data-decision="${esc(x.rec)}">${esc(x.text)}</a>`;
    return `<div class="detail">
      <div class="head"><h2>${esc(d.text)}</h2><div class="m">${decChip(d.status)}${d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div>
      <div class="row-btns" style="flex-wrap:wrap">${(DEC_MOVES[d.status] || DEC_MOVES.Active).map(([to, label]) =>
        `<button class="btn ${to === "Resolved" || to === "Active" ? "primary" : ""}" data-dec-move="${to}" ${S.decBusy ? "disabled" : ""}>${label}</button>`).join("")}</div>
      ${S.supersede === d.rec ? `<div class="report">
        <b>Which decision replaces it?</b>
        <select class="sel" id="f-replacedby"><option value="">Not linked to another decision</option>${others.map((x) => `<option value="${esc(x.rec)}">${esc(x.text.length > 90 ? x.text.slice(0, 88) + "…" : x.text)}${sess(x.session) ? " · " + esc(fmtDate(sess(x.session).date)) : ""}</option>`).join("")}</select>
        <div class="row-btns"><button class="btn primary" data-supersede-yes>Mark as superseded</button><button class="btn" data-supersede-no>Cancel</button></div></div>` : ""}
      <form id="decision-form" class="kv">
        <label for="d-text">Decision</label><textarea id="d-text" rows="3" required>${esc(d.text)}</textarea>
        <label for="d-notes">Notes</label><textarea id="d-notes" rows="3" placeholder="Optional">${esc(d.notes)}</textarea>
        <span></span><div><button class="btn primary" type="submit" ${S.decBusy ? "disabled" : ""}>Save changes</button></div>
      </form>
      <div class="kv">
        ${s ? `<label>From</label><div><a href="#/sessions/${encodeURIComponent(s.rec)}">${esc(s.title)}</a> · ${esc(fmtDate(s.date))}${d.timestamp && !/^0?0:00(:00)?$/.test(d.timestamp) ? ` · at ${esc(d.timestamp)}` : ""}</div>` : ""}
        ${replaces ? `<label>Replaces</label><div>${link(replaces)}</div>` : ""}
        ${replacedBy.length ? `<label>Replaced by</label><div>${replacedBy.map(link).join("<br>")}</div>` : ""}
        ${d.tags.length ? `<label>Tags</label><div>${d.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join(" ")} <span class="hint">Edit tags in the app.</span></div>` : ""}
      </div>
    </div>`;
  }
  async function saveDecision(d, changes, msg) {
    S.decBusy = true; S.dirty = true; render();
    try {
      Object.assign(d, await S.source.saveDecision(d, changes));
      if (msg) toast(msg);
      return true;
    } catch (e) {
      console.error("DECISIO decision save error", e);
      toast("Couldn't save. Check your connection and try again.");
      return false;
    } finally { S.decBusy = false; S.dirty = false; render(); }
  }
  async function moveDecision(d, to) {
    if (to === "Superseded") { S.supersede = d.rec; render(); return; }
    const words = { Resolved: "Decision resolved", Reversed: "Decision reversed", Active: "Decision is active again" };
    await saveDecision(d, { status: to }, words[to]);
  }
  async function supersede(d, byRec) {
    S.supersede = null;
    if (!(await saveDecision(d, { status: "Superseded" }, "Decision marked as superseded"))) return;
    const by = byRec && S.decisions.find((x) => x.rec === byRec);
    if (by) await saveDecision(by, { supersedesId: decKey(d) });
  }

  // ---------- New actions and decisions, archive, delete ----------
  // Like the app's Add Action sheet: an action needs a description, an owner and the meeting it belongs to
  // (the app has no actions without a meeting). A date you pick yourself counts as confirmed.
  const meetingOptions = (selRec) => `<option value="__qc" ${selRec ? "" : "selected"}>No meeting · Quick Capture</option>` + S.sessions.filter((x) => x.title !== QC_TITLE).map((x) => `<option value="${esc(x.rec)}" ${x.rec === selRec ? "selected" : ""}>${esc(x.title)} · ${esc(fmtDate(x.date))}</option>`).join("");
  function newActionForm() {
    const pre = S.createFor;
    return `<div class="detail"><div class="head"><h2>New action</h2></div>
      <form id="new-action" class="kv">
        <label for="n-text">Action</label><textarea id="n-text" rows="2" required placeholder="What needs to be done?"></textarea>
        <label for="f-owner">Owner</label><div class="combo"><input id="f-owner" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="owner-list" required placeholder="Who is responsible?" value="${esc(S.createFor ? "" : myName())}"><ul id="owner-list" class="combo-list" role="listbox" hidden></ul></div>
        <label for="n-session">Meeting</label><select id="n-session" class="sel" required>${meetingOptions(pre)}</select>
        <label for="n-prio">Priority</label><select id="n-prio" class="sel">${["Low", "Medium", "High", "Urgent"].map((x) => `<option ${x === "Medium" ? "selected" : ""}>${x}</option>`).join("")}</select>
        <label for="f-due">Due date</label><div><input id="f-due" type="date">
          <div class="quick">${[["today", "Today"], ["tomorrow", "Tomorrow"], ["week", "Next week"], ["month", "Next month"], ["clear", "No date"]].map(([k, v]) => `<button type="button" class="btn sm" data-quickdue="${k}">${v}</button>`).join("")}</div></div>
        <label for="n-notes">Notes</label><textarea id="n-notes" rows="2" placeholder="Optional"></textarea>
        <span></span><div class="row-btns"><button class="btn primary" type="submit" ${S.busy ? "disabled" : ""}>Add action</button><button class="btn" type="button" data-cancel-new>Cancel</button></div>
      </form></div>`;
  }
  function newDecisionForm() {
    const pre = S.createFor;
    return `<div class="detail"><div class="head"><h2>New decision</h2></div>
      <form id="new-decision" class="kv">
        <label for="n-dtext">Decision</label><textarea id="n-dtext" rows="3" required placeholder="What was decided?"></textarea>
        <label for="n-dsession">Meeting</label><select id="n-dsession" class="sel" required>${meetingOptions(pre)}</select>
        <label for="n-dnotes">Notes</label><textarea id="n-dnotes" rows="2" placeholder="Optional"></textarea>
        <span></span><div class="row-btns"><button class="btn primary" type="submit" ${S.busy ? "disabled" : ""}>Add decision</button><button class="btn" type="button" data-cancel-new>Cancel</button></div>
      </form></div>`;
  }
  const saveErr = (e) => toast(authErr(e) ? "Your sign-in expired. Reload and sign in again." :
    /NO_LIST_TEMPLATE|NO_TEMPLATE/.test(e && e.message) ? "Add your first one in the app. The web needs one from your iPhone to copy the format." : "Couldn't save. Check your connection and try again.");
  async function resolveMeeting(rec) {
    if (rec !== "__qc") return rec;
    const qc = await S.source.quickCapture();
    if (!S.bySession[qc.rec]) { S.bySession[qc.rec] = qc; S.sessions.push(qc); S.sessions.sort((a, b) => b.date - a.date); }
    return qc.rec;
  }
  async function createAction(v) {
    S.busy = true; S.dirty = true; render();
    try {
      v.session = await resolveMeeting(v.session);
      const a = await S.source.createAction(v);
      S.actions.push(a); S.actions.sort(actionSort);
      S.creating = null; S.selectedAction = a.rec; S.filterA = "all";
      toast("Action added. It'll sync to your iPhone.");
      if (S.view === "actions") location.hash = "#/actions/all";
    } catch (e) { console.error(e); saveErr(e); } finally { S.busy = false; S.dirty = false; render(); }
  }
  async function createDecision(v) {
    S.busy = true; S.dirty = true; render();
    try {
      v.session = await resolveMeeting(v.session);
      const d = await S.source.createDecision(v);
      S.decisions.unshift(d);
      S.creating = null; S.selectedDecision = d.rec;
      toast("Decision added. It'll sync to your iPhone.");
      if (S.view === "decisions") location.hash = "#/decisions/Active";
    } catch (e) { console.error(e); saveErr(e); } finally { S.busy = false; S.dirty = false; render(); }
  }
  async function archiveAction(a, on) {
    S.dirty = true;
    try {
      Object.assign(a, await S.source.saveAction(a, { archived: on }), { archived: on });
      S.archived = S.archived || [];
      if (on) { S.actions = S.actions.filter((x) => x.rec !== a.rec); S.archived.unshift(a); }
      else { S.archived = S.archived.filter((x) => x.rec !== a.rec); S.actions.push(a); S.actions.sort(actionSort); }
      toast(on ? "Archived. Find it under Archived." : "Back in your actions.");
    } catch (e) { console.error(e); saveErr(e); } finally { S.dirty = false; render(); }
  }
  async function deleteAction(a) {
    S.dirty = true;
    try {
      await S.source.deleteAction(a);
      S.actions = S.actions.filter((x) => x.rec !== a.rec); S.archived = (S.archived || []).filter((x) => x.rec !== a.rec);
      S.confirmDelAction = null; S.selectedAction = null;
      toast("Action deleted.");
    } catch (e) { console.error(e); saveErr(e); } finally { S.dirty = false; render(); }
  }

  // ---------- Meeting prep ----------
  // A port of the app's MeetingAgendaBuilder: pick who you're meeting and which past meetings it's about;
  // the agenda fills with their open actions plus the risks and open questions from those meetings.
  // Nothing is saved to iCloud, the same as the app; the agenda goes out by email, copy or calendar file.
  const PREP_TYPES = ["Follow-up", "Decision", "Review", "Escalation"];
  const PURPOSES = ["Decide", "Update", "Review", "Close"];
  const PURPOSE_COLOR = { Decide: "#8A6516", Update: "#8A6516", Review: "#8A6516", Close: "#8A6516" };
  const newPrep = () => ({ people: [], sessions: [], type: "Follow-up", over: {}, custom: [], goal: "", goalEdited: false, q: "", status: "open", only: true, show: { action: true, risk: true, question: true } });
  S.prep = newPrep();

  function ownerMatcher(person) {
    const n = person.toLowerCase().trim(), parts = n.split(/\s+/), first = parts[0] || n, last = parts.length > 1 ? parts[parts.length - 1] : "";
    return (raw) => {
      const o = String(raw || "").toLowerCase().trim();
      if (!o || o === "unassigned") return false;
      return o === n || o.includes(n) || n.includes(o) || (first.length > 1 && o.includes(first)) || (last.length > 1 && o.includes(last));
    };
  }
  // Agenda filters: action status, "only the people I'm meeting", and which kinds of item to show.
  const PREP_STATUS = { open: "Open", overdue: "Overdue", done: "Done (30 days)", all: "All" };
  function prepStatusOk(a) {
    const st = S.prep.status || "open";
    if (st === "open") return isOpen(a);
    if (st === "overdue") return isOverdue(a);
    if (st === "done") return a.status === "Done" && a.completed && a.completed > new Date(Date.now() - 30 * DAY);
    return a.status !== "Cancelled";
  }
  function prepItems() {
    const P = S.prep, out = [], seenA = new Set(), seenT = new Set();
    const show = P.show || { action: true, risk: true, question: true };
    const matchers = P.people.map(ownerMatcher);
    const isTheirs = (owner) => matchers.some((m) => m(owner));
    // Only their items: other owners' actions drop out, and risks/questions come only from meetings they were in.
    const focus = P.only && P.people.length;
    const attended = (rec) => { const s = sess(rec); return !!s && s.participants.some((x) => isTheirs(x)); };
    const add = (key, text, type, purpose, srcRec, a) => {
      const o = P.over[key] || {};
      out.push({ key, text, type, purpose: o.purpose || purpose, sel: o.sel !== false, src: srcRec && sess(srcRec), a });
    };
    const purposeFor = (a) => a.status === "Done" ? "Close" : "Update";
    if (show.action) {
      for (const person of P.people) {
        const m = ownerMatcher(person);
        S.actions.filter((a) => prepStatusOk(a) && m(a.owner))
          .sort((a, b) => (a.due ? a.due.getTime() : Infinity) - (b.due ? b.due.getTime() : Infinity))
          .forEach((a) => { if (!seenA.has(a.rec)) { seenA.add(a.rec); add("a:" + a.rec, a.text, "action", purposeFor(a), a.session, a); } });
      }
      for (const rec of P.sessions) {
        S.actions.filter((a) => a.session === rec && prepStatusOk(a) && (!focus || isTheirs(a.owner)))
          .forEach((a) => { if (!seenA.has(a.rec)) { seenA.add(a.rec); add("a:" + a.rec, a.text, "action", purposeFor(a), rec, a); } });
      }
    }
    for (const rec of P.sessions) {
      if (focus && !attended(rec)) continue;
      if (show.risk) S.risks.filter((r) => r.session === rec).forEach((r) => { const k = r.text.toLowerCase(); if (!seenT.has(k)) { seenT.add(k); add("r:" + k, r.text, "risk", "Review", rec); } });
      if (show.question) ((sess(rec) || {}).openQuestions || []).forEach((q) => { const k = q.toLowerCase(); if (!seenT.has(k)) { seenT.add(k); add("q:" + k, q, "question", "Decide", rec); } });
    }
    P.custom.forEach((c, i) => out.push({ key: "c:" + i, text: c.text, type: "custom", purpose: c.purpose, sel: c.sel, custom: i }));
    return out;
  }
  function prepGoal(items) {
    const P = S.prep;
    if (P.goalEdited || !P.sessions.length) return P.goal;
    const sel = items.filter((x) => x.sel), decide = sel.filter((x) => x.purpose === "Decide").length, close = sel.filter((x) => x.purpose === "Close").length;
    const parts = [];
    if (decide) parts.push(`decide on ${decide} item${decide === 1 ? "" : "s"}`);
    if (close) parts.push(`close ${close} action${close === 1 ? "" : "s"}`);
    if (!parts.length && sel.length) parts.push(`review ${sel.length} open item${sel.length === 1 ? "" : "s"}`);
    if (!parts.length) return P.goal;
    const titles = P.sessions.slice(0, 2).map((r) => (sess(r) || {}).title).filter(Boolean).join(" & ");
    return (P.goal = `${P.type} with ${P.people.slice(0, 2).join(" & ") || "the team"} to ${parts.join(" and ")} from ${titles}.`);
  }
  // Everyone who has been in a meeting or owns an action, with how much there is to talk about.
  function prepPeople() {
    const by = new Map();
    const key = (n) => n.toLowerCase();
    const add = (n) => { n = String(n || "").trim(); if (!n || key(n) === "unassigned") return null; if (!by.has(key(n))) by.set(key(n), { name: n, meetings: 0, open: 0, last: 0 }); return by.get(key(n)); };
    S.sessions.forEach((x) => x.participants.forEach((n) => { const p = add(n); if (p) { p.meetings++; p.last = Math.max(p.last, +x.date); } }));
    S.actions.filter(isOpen).forEach((a) => { const p = add(a.owner); if (p) p.open++; });
    return [...by.values()];
  }
  function paintPeople(input) {
    const ul = $("#prep-people-list"); if (!ul) return;
    const q = input.value.trim().toLowerCase();
    const have = new Set(S.prep.people.map((n) => n.toLowerCase()));
    let list = prepPeople().filter((p) => !have.has(p.name.toLowerCase()));
    if (q) list = list.filter((p) => p.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q)) || p.name.toLowerCase().includes(q));
    list.sort((a, b) => (q && a.name.toLowerCase().startsWith(q) ? 0 : 1) - (q && b.name.toLowerCase().startsWith(q) ? 0 : 1) || b.last - a.last || a.name.localeCompare(b.name));
    list = list.slice(0, 10);
    S.peopleIdx = list.length && q ? 0 : -1;
    ul.innerHTML = list.map((p, i) => `<li role="option" data-prep-pick="${esc(p.name)}" class="${i === S.peopleIdx ? "on" : ""}"><b>${esc(p.name)}</b>
      <small style="display:block;color:var(--sub)">${p.meetings ? `${p.meetings} meeting${p.meetings > 1 ? "s" : ""}` : "No meetings"}${p.open ? ` · ${p.open} open action${p.open > 1 ? "s" : ""}` : ""}${p.last ? ` · last ${esc(fmtDate(new Date(p.last)))}` : ""}</small></li>`).join("")
      || (q ? `<li class="muted" style="cursor:default">No one called "${esc(input.value.trim())}" yet. Press Add to use the name anyway.</li>` : "");
    ul.hidden = !ul.innerHTML; input.setAttribute("aria-expanded", String(!ul.hidden));
  }
  function addPrepPerson(name) {
    name = String(name || "").trim();
    const P = S.prep;
    if (!name || P.people.some((x) => x.toLowerCase() === name.toLowerCase())) return;
    P.people.push(name);
    // Like the app: pull in their five most recent meetings.
    meetings().filter((x) => x.participants.some((p) => p.toLowerCase() === name.toLowerCase())).slice(0, 5)
      .forEach((x) => { if (!P.sessions.includes(x.rec)) P.sessions.push(x.rec); });
  }
  function prepText(items, goal) {
    const P = S.prep, L = [], dateStr = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date());
    L.push("MEETING AGENDA", `Type: ${P.type}`, `Date: ${dateStr}`, `Participants: ${P.people.join(", ")}`);
    if (P.sessions.length) L.push(`Focus: ${P.sessions.map((r) => (sess(r) || {}).title).filter(Boolean).join(", ")}`);
    L.push("");
    if (goal) L.push("OBJECTIVE", goal, "");
    for (const pu of PURPOSES) {
      const its = items.filter((x) => x.sel && x.purpose === pu);
      if (!its.length) continue;
      L.push(`── ${pu.toUpperCase()} ──`);
      its.forEach((x) => L.push(`• ${x.text}${x.src ? `  [${x.src.title}]` : ""}`));
      L.push("");
    }
    return L.join("\n");
  }
  // Same layout as the app's emailed agenda (MeetingAgendaBuilder.formattedAgendaHTML): inline styles and
  // tables, so it survives Outlook, Gmail and calendar invites.
  function prepHTML(items, goal) {
    const P = S.prep, F = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;";
    const dateStr = new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date());
    const icon = { action: "&rarr;", risk: "&#9888;", question: "?", custom: "&middot;" };
    const focus = P.sessions.map((r) => (sess(r) || {}).title).filter(Boolean).join(", ");
    let sections = "";
    for (const pu of PURPOSES) {
      const its = items.filter((x) => x.sel && x.purpose === pu);
      if (!its.length) continue;
      const c = PURPOSE_COLOR[pu];
      sections += `<tr><td style="padding:20px 32px 8px 32px;"><div style="display:inline-block;background:#F6F1E4;border-left:3px solid ${c};padding:4px 12px;">
        <span style="${F}font-size:11px;font-weight:700;letter-spacing:1px;color:${c};text-transform:uppercase;">${pu}</span></div></td></tr>`;
      sections += its.map((x) => `<tr><td style="padding:4px 32px 4px 40px;"><table cellpadding="0" cellspacing="0" width="100%"><tr>
        <td width="20" style="vertical-align:top;padding-top:2px;${F}font-size:13px;color:${c};font-weight:600;">${icon[x.type] || "&middot;"}</td>
        <td style="${F}font-size:14px;color:#1C1C1A;line-height:1.5;">${esc(x.text)}${x.src ? ` <span style="color:#8C8A84;font-size:12px;">&middot; ${esc(x.src.title)}</span>` : ""}</td>
        </tr></table></td></tr>`).join("");
    }
    return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F7F5;padding:24px 0;"><tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border-radius:12px;overflow:hidden;">
        <tr><td bgcolor="#1C1C1A" style="background:#1C1C1A;padding:28px 32px;border-bottom:3px solid #D4A84A;"><table cellpadding="0" cellspacing="0" width="100%"><tr>
          <td><div style="${F}font-size:22px;font-weight:700;color:#FFFFFF;padding-bottom:4px;">Meeting Agenda</div>
            <div style="${F}font-size:13px;color:#B7B6B0;letter-spacing:.5px;">${esc(P.type.toUpperCase())}</div></td>
          <td align="right" style="vertical-align:top;${F}font-size:13px;color:#B7B6B0;">${esc(dateStr)}</td></tr></table></td></tr>
        <tr><td style="padding:18px 32px;border-bottom:1px solid #EFEFEC;${F}">
          <div style="padding:3px 0;"><span style="color:#63625D;font-size:12px;font-weight:600;letter-spacing:.5px;">PARTICIPANTS</span><span style="color:#1C1C1A;font-size:14px;padding-left:8px;">${esc(P.people.join(", ")) || "&mdash;"}</span></div>
          ${focus ? `<div style="padding:3px 0;"><span style="color:#63625D;font-size:12px;font-weight:600;letter-spacing:.5px;">FOCUS</span><span style="color:#1C1C1A;font-size:14px;padding-left:8px;">${esc(focus)}</span></div>` : ""}</td></tr>
        ${goal ? `<tr><td style="padding:20px 32px 6px 32px;${F}font-size:11px;font-weight:700;letter-spacing:1px;color:#63625D;">OBJECTIVE</td></tr>
          <tr><td style="padding:2px 32px 16px 32px;${F}font-size:14px;color:#1C1C1A;line-height:1.6;border-bottom:1px solid #EFEFEC;">${esc(goal)}</td></tr>` : ""}
        ${sections}
        <tr><td style="padding:22px 32px;border-top:1px solid #EFEFEC;background:#F7F7F5;text-align:center;${F}font-size:11px;">
          <a href="https://apps.apple.com/us/app/decisio-ai/id6759219287" style="color:#8A6516;text-decoration:none;">DECISIO.ai &middot; Meeting Intelligence</a></td></tr>
      </table></td></tr></table>`;
  }
  function prepSessionPicker() {
    const P = S.prep, q = P.q.trim().toLowerCase();
    const list = q ? meetings().filter((x) => has(q, x.title, x.participants, x.summary, fmtDay(x.date),
      S.decisions.filter((d) => d.session === x.rec).map((d) => d.text), S.actions.filter((a) => a.session === x.rec).map((a) => a.text))) : meetings();
    const rows = list.slice(0, q ? 12 : 10);
    return rows.length ? rows.map((x) => {
      const on = P.sessions.includes(x.rec), open = S.actions.filter((a) => a.session === x.rec && isOpen(a)).length;
      return `<label class="pick ${on ? "on" : ""}"><input type="checkbox" data-prep-session="${esc(x.rec)}" ${on ? "checked" : ""}>
        <span><b>${esc(x.title)}</b><small>${esc(fmtDate(x.date))}${open ? ` · ${open} open` : ""}${x.participants.length ? " · " + esc(x.participants.slice(0, 3).join(", ")) : ""}</small></span></label>`;
    }).join("") + (list.length > rows.length ? `<div class="hint">${list.length - rows.length} more. Keep typing to narrow it down.</div>` : "")
      : `<div class="hint">No meetings match.</div>`;
  }
  function renderPrep() {
    const P = S.prep, items = prepItems(), goal = prepGoal(items), sel = items.filter((x) => x.sel);
    const suggest = [...new Set(P.sessions.flatMap((r) => (sess(r) || {}).participants || []))].filter((x) => !P.people.includes(x)).sort();
    const typeLabel = { action: { open: "Open actions", overdue: "Overdue actions", done: "Done in the last 30 days", all: "Actions" }[P.status || "open"], risk: "Risks", question: "Open questions", custom: "Your topics" };
    const group = (type) => {
      const its = items.filter((x) => x.type === type);
      if (!its.length) return "";
      return `<h3>${typeLabel[type]}</h3><div class="agenda">${its.map((x) => `<div class="ai ${x.sel ? "" : "off"}">
        <input type="checkbox" data-prep-item="${esc(x.key)}" ${x.sel ? "checked" : ""} aria-label="Include">
        <div class="body"><div>${esc(x.text)}</div><small>${x.a ? `${x.a.owner ? esc(x.a.owner) + " · " : ""}${x.a.status === "Done" ? `Done ${esc(fmtDate(x.a.completed))}` : x.a.due ? `<span class="${isOverdue(x.a) ? "rp-red" : ""}">${esc(relDue(x.a.due))}</span>` : "No due date"}${x.src ? " · " : ""}` : ""}${x.src ? esc(x.src.title) : ""}</small></div>
        <select class="sel sm" data-prep-purpose="${esc(x.key)}" ${x.sel ? "" : "disabled"}>${PURPOSES.map((pu) => `<option ${pu === x.purpose ? "selected" : ""}>${pu}</option>`).join("")}</select>
        ${x.custom != null ? `<button type="button" class="btn sm" data-prep-remove="${x.custom}" aria-label="Remove">×</button>` : ""}</div>`).join("")}</div>`;
    };
    return `
      <div class="topbar band"><div class="band-t"><small class="kicker">Meeting prep</small><h1>Plan a meeting</h1></div><div class="right"><button class="btn" data-prep-reset>Start over</button></div></div>
      <div class="split">
        <div class="card"><div class="detail">
          <div><h3>Who are you meeting?</h3>
            <div class="chips">${P.people.map((n, i) => `<span class="pchip">${esc(n)}<button type="button" data-prep-unperson="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join("")}</div>
            <form id="prep-person" class="row-btns" style="margin-top:8px"><div class="combo" style="flex:1"><input id="prep-person-in" placeholder="Search people by name" autocomplete="off" class="inp" style="width:100%" role="combobox" aria-expanded="false" aria-controls="prep-people-list"><ul id="prep-people-list" class="combo-list" role="listbox" hidden></ul></div><button class="btn" type="submit">Add</button></form>
            ${suggest.length ? `<div class="hint" style="margin-top:8px">Also in these meetings: ${suggest.map((n) => `<button type="button" class="linkish" data-prep-person="${esc(n)}">+ ${esc(n)}</button>`).join(" ")}</div>` : ""}</div>
          <div><h3>What is it about?</h3>
            <label class="search">${icon(I.search)}<input id="prep-q" type="search" placeholder="Search past meetings" value="${esc(P.q)}"></label>
            <div id="prep-sessions" class="picks">${prepSessionPicker()}</div></div>
          <div><h3>Meeting type</h3><div class="tabs">${PREP_TYPES.map((t) => `<a href="#" data-prep-type="${t}" class="${P.type === t ? "on" : ""}">${t}</a>`).join("")}</div></div>
          ${P.people.length || P.sessions.length ? prepFilters() : ""}
          <div>${items.length ? ["action", "risk", "question", "custom"].map(group).join("") : `<h3>Agenda</h3><div class="hint">Add a person or pick a meeting and their open actions, risks and open questions show up here.</div>`}
            <form id="prep-custom" class="row-btns" style="margin-top:10px"><input id="prep-custom-in" placeholder="Add your own topic" class="inp"><button class="btn" type="submit">Add</button></form></div>
          <div><h3>Objective</h3><textarea id="prep-goal" rows="2" placeholder="What should this meeting achieve?">${esc(goal)}</textarea></div>
        </div></div>
        <div class="card"><div class="detail">${sel.length ? prepPreview(sel, goal) : '<div class="empty">Your agenda preview shows up here.</div>'}</div></div>
      </div>`;
  }
  function prepFilters() {
    const P = S.prep, show = P.show || {};
    const chip = (attr, val, on, label) => `<a href="#" ${attr}="${esc(val)}" class="${on ? "on" : ""}">${esc(label)}</a>`;
    return `<div class="prep-f"><h3>Show</h3>
      <div class="pf-row"><span class="pb-l">Actions</span><div class="tabs sm">${Object.entries(PREP_STATUS).map(([k, v]) => chip("data-prep-status", k, (P.status || "open") === k, v)).join("")}</div></div>
      <div class="pf-row"><span class="pb-l">Include</span><div class="tabs sm">${[["action", "Actions"], ["risk", "Risks"], ["question", "Open questions"]].map(([k, v]) => chip("data-prep-show", k, show[k] !== false, v)).join("")}</div></div>
      ${P.people.length ? `<label class="tick pf-only"><input type="checkbox" id="prep-only" ${P.only ? "checked" : ""}> Only ${esc(P.people.length === 1 ? P.people[0] + "'s" : "these people's")} items <span class="hint">Hides other owners' actions, and risks and questions from meetings they weren't in.</span></label>` : ""}
    </div>`;
  }
  function prepPreview(sel, goal) {
    const P = S.prep;
    return `<div class="agenda-prev">
        <div class="ap-head"><small>DECISIO.ai · MEETING PREP</small><b>${esc(P.type)}${P.people.length ? " — " + esc(P.people[0]) : ""}</b>
          <span>${esc(new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date()))}${P.people.length ? " · " + esc(P.people.join(", ")) : ""}</span></div>
        ${goal ? `<div class="ap-goal"><small>OBJECTIVE</small><i>${esc(goal)}</i></div>` : ""}
        ${PURPOSES.map((pu) => { const its = sel.filter((x) => x.purpose === pu); return its.length ? `<div class="ap-sec"><div class="ap-p" style="--c:${PURPOSE_COLOR[pu]}">${pu.toUpperCase()}</div>
          ${its.map((x) => `<div class="ap-i">${esc(x.text)}${x.src ? `<small>${esc(x.src.title)}</small>` : ""}</div>`).join("")}</div>` : ""; }).join("")}
      </div>
      <div class="row-btns" style="flex-wrap:wrap"><button class="btn primary" data-prep-do="email">Email agenda</button><button class="btn" data-prep-do="copy">Copy</button><button class="btn" data-prep-do="copyhtml">Copy formatted</button><button class="btn" data-prep-do="ics">${icon(I.dl)}Add to calendar</button></div>
      <p class="fine" style="margin:0">Copy formatted puts the designed agenda on your clipboard. Paste it into an Outlook or Gmail message or meeting invite. Add to calendar downloads an event for the next full hour with the agenda in its notes. Outlook shows the formatted version; Google and Apple Calendar show plain text.</p>`;
  }
  // iCalendar lines over 75 octets must be folded (CRLF + space).
  function fold(line) {
    const enc = new TextEncoder(), out = [];
    let cur = "", n = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; }
      cur += ch; n += b;
    }
    out.push(cur);
    return out.join("\r\n ");
  }
  function prepDo(kind) {
    const P = S.prep, items = prepItems(), goal = prepGoal(items), text = prepText(items, goal);
    if (kind === "copyhtml") {
      const html = prepHTML(items, goal);
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })])
          .then(() => toast("Formatted agenda copied. Paste it into your email or invite."), () => toast("Couldn't copy. Your browser blocked clipboard access."));
      } else toast("This browser can't copy formatted text. Use Copy instead.");
      return;
    }
    if (kind === "copy") { navigator.clipboard.writeText(text).then(() => toast("Agenda copied"), () => toast("Couldn't copy. Your browser blocked clipboard access.")); return; }
    if (kind === "email") {
      const subj = `Meeting Agenda — ${new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date())}`;
      location.href = `mailto:?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text)}`; return;
    }
    if (kind === "ics") {
      const start = new Date(); start.setMinutes(0, 0, 0); start.setHours(start.getHours() + 1);
      const end = new Date(start.getTime() + 3600000);
      const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const e = (v) => String(v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Guardian Apps//DECISIO//EN", "BEGIN:VEVENT",
        `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@gap-apps.com`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`,
        `SUMMARY:${e(`${P.type} — ${P.people[0] || "Meeting"}`)}`, `DESCRIPTION:${e(text)}`,
        // Outlook renders this HTML copy of the agenda in the invite body; other calendars use DESCRIPTION.
        `X-ALT-DESC;FMTTYPE=text/html:${e(`<html><body>${prepHTML(items, goal)}</body></html>`.replace(/\s*\n\s*/g, " "))}`,
        "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n");
      const blob = new Blob([ics], { type: "text/calendar" }), url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = "DECISIO-agenda.ics"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      toast("Calendar file downloaded. Open it to add the meeting.");
    }
  }

  // ---------- events ----------
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("#retry")) return location.reload();
    if (t.closest("#apple-go")) { const target = appleTarget(); if (target) target.click(); return; }
    if (t.closest(".toast-act")) { const act = toast.act; $("#toast").classList.remove("show", "has-act"); toast.act = null; if (act) act.run(); return; }
    if (t.closest("[data-review]")) { startReview(); return; }
    const rv = t.closest("[data-rv]");
    if (rv) { if (rv.dataset.rv !== "chase") e.preventDefault(); reviewDo(rv.dataset.rv); return; }
    if (t.closest("[data-pick-mode]")) { S.pick = S.pick ? null : new Set(); S.merging = false; S.review = null; render(); return; }
    const pkb = t.closest("[data-pick]");
    if (pkb) { e.preventDefault(); const r = pkb.dataset.pick; S.pick.has(r) ? S.pick.delete(r) : S.pick.add(r); render(); return; }
    if (t.closest("[data-bulk-all]")) { e.preventDefault(); actionsFiltered().forEach((a) => S.pick.add(a.rec)); render(); return; }
    if (t.closest("[data-bulk-none]")) { e.preventDefault(); S.pick = new Set(); render(); return; }
    if (t.closest("[data-bulk-exit]")) { S.pick = null; render(); return; }
    const bd = t.closest("[data-bulk-due]");
    if (bd) { const d = today0(), k = bd.dataset.bulkDue; if (k === "tomorrow") d.setDate(d.getDate() + 1); if (k === "week") d.setDate(d.getDate() + 7); if (k === "month") d.setMonth(d.getMonth() + 1); bulkRun("date", isoDay(d)); return; }
    const bk = t.closest("[data-bulk]");
    if (bk) { bulkRun(bk.dataset.bulk); return; }
    if (t.closest("[data-merge-open]")) { S.merging = !S.merging; S.pick = null; S.review = null; render(); return; }
    if (t.closest("[data-merge-exit]")) { S.merging = false; render(); return; }
    const mf = t.closest("[data-merge-from]");
    if (mf) { mergeNames(mf.dataset.mergeFrom, mf.dataset.mergeTo).then(() => { S.merging = true; render(); }); return; }
    if (t.closest("[data-merge-go]")) { mergeNames(($("#mg-from") || {}).value, ($("#mg-to") || {}).value).then(() => { S.merging = true; render(); }); return; }
    const ak = t.closest("[data-ask]");
    if (ak) { runAsk(ak.dataset.ask); return; }
    const pb = t.closest("[data-person]");
    if (pb) { e.preventDefault(); e.stopPropagation(); const k = pb.dataset.person; S.owner = pb.classList.contains("who-link") && S.owner === k ? "" : k; S.limit = PAGE; render(); return; }
    const tg = t.closest("[data-toggle]");
    if (tg) {
      e.preventDefault(); e.stopPropagation();
      const a = S.actions.find((x) => x.rec === tg.dataset.toggle);
      if (a) updateAction(a, { status: a.status === "Done" ? "Open" : "Done" });
      return;
    }
    const row = t.closest("[data-action]");
    if (row) {
      const rec = row.dataset.action;
      if (S.view !== "actions") {
        const a = S.actions.find((x) => x.rec === rec);
        S.selectedAction = rec;
        location.hash = "#/actions/" + (a && !isOpen(a) ? "all" : "open");
        return;
      }
      S.selectedAction = rec; S.creating = null; S.confirmDelAction = null; S.review = null;
      const a = S.actions.find((x) => x.rec === rec) || (S.archived || []).find((x) => x.rec === rec), box = $("#detail");
      if (a && box) {
        document.querySelectorAll(".row.sel").forEach((r) => r.classList.remove("sel"));
        row.classList.add("sel");
        box.innerHTML = actionDetail(a);
      } else render();
      return;
    }
    if (t.closest("[data-setname]")) { S.editName = true; render(); const i = $("#name-in"); if (i) i.focus(); return; }
    if (t.closest("[data-name-cancel]")) { S.editName = false; render(); return; }
    const of = t.closest("[data-owner-filter]");
    if (of) { S.owner = of.dataset.ownerFilter; S.filterA = "all"; S.pick = null; return; }
    if (t.closest("[data-refresh]")) { refresh(); return; }
    const rq = t.closest("[data-requeue]");
    if (rq) { requeue(rq.dataset.requeue); return; }
    const na = t.closest("[data-new-action]");
    if (na) { S.creating = "action"; S.createFor = na.dataset.newAction || null; S.selectedAction = null; if (S.view !== "actions") location.hash = "#/actions/" + (S.filterA || "open"); else render(); const i = $("#n-text"); if (i) i.focus(); return; }
    const nd = t.closest("[data-new-decision]");
    if (nd) { S.creating = "decision"; S.createFor = nd.dataset.newDecision || null; S.selectedDecision = null; if (S.view !== "decisions") location.hash = "#/decisions/Active"; else render(); const i = $("#n-dtext"); if (i) i.focus(); return; }
    if (t.closest("[data-cancel-new]")) { S.creating = null; render(); return; }
    const ar = t.closest("[data-archive]");
    if (ar) { const a = [...S.actions, ...(S.archived || [])].find((x) => x.rec === S.selectedAction); if (a) archiveAction(a, ar.dataset.archive === "1"); return; }
    if (t.closest("[data-delact]")) { S.confirmDelAction = S.selectedAction; render(); return; }
    if (t.closest("[data-delact-no]")) { S.confirmDelAction = null; render(); return; }
    if (t.closest("[data-delact-yes]")) { const a = [...S.actions, ...(S.archived || [])].find((x) => x.rec === S.selectedAction); if (a) deleteAction(a); return; }
    const pf = t.closest("[data-prep-from]");
    if (pf) {
      const x = sess(pf.dataset.prepFrom); S.prep = newPrep();
      if (x) { S.prep.sessions = [x.rec]; x.participants.filter((n) => !isMine(n, myName())).forEach((n) => { if (!S.prep.people.includes(n)) S.prep.people.push(n); }); }
      location.hash = "#/prep"; return;
    }
    if (t.closest("[data-prep-reset]")) { S.prep = newPrep(); render(); return; }
    const pk = t.closest("[data-prep-pick]");
    if (pk) { addPrepPerson(pk.dataset.prepPick); render(); const i = $("#prep-person-in"); if (i) i.focus(); return; }
    const pp = t.closest("[data-prep-person]");
    if (pp) { addPrepPerson(pp.dataset.prepPerson); render(); return; }
    const pu = t.closest("[data-prep-unperson]");
    if (pu) { S.prep.people.splice(Number(pu.dataset.prepUnperson), 1); render(); return; }
    const pst = t.closest("[data-prep-status]");
    if (pst) { e.preventDefault(); S.prep.status = pst.dataset.prepStatus; render(); return; }
    const psh = t.closest("[data-prep-show]");
    if (psh) { e.preventDefault(); const k = psh.dataset.prepShow; S.prep.show = Object.assign({ action: true, risk: true, question: true }, S.prep.show); S.prep.show[k] = S.prep.show[k] === false; render(); return; }
    const pt = t.closest("[data-prep-type]");
    if (pt) { e.preventDefault(); S.prep.type = pt.dataset.prepType; render(); return; }
    const prm = t.closest("[data-prep-remove]");
    if (prm) { S.prep.custom.splice(Number(prm.dataset.prepRemove), 1); render(); return; }
    const pd = t.closest("[data-prep-do]");
    if (pd) { prepDo(pd.dataset.prepDo); return; }
    const dr = t.closest("[data-decision]");
    if (dr) {
      e.preventDefault();
      const d = S.decisions.find((x) => x.rec === dr.dataset.decision);
      if (!d) return;
      S.selectedDecision = d.rec; S.supersede = null; S.creating = null;
      if (S.view !== "decisions" || (S.filter !== "all" && S.filter !== d.status)) location.hash = "#/decisions/" + (S.view === "decisions" && S.filter === "all" ? "all" : d.status);
      else render();
      return;
    }
    const dm = t.closest("[data-dec-move]");
    if (dm) { const d = S.decisions.find((x) => x.rec === S.selectedDecision); if (d) moveDecision(d, dm.dataset.decMove); return; }
    if (t.closest("[data-supersede-no]")) { S.supersede = null; render(); return; }
    if (t.closest("[data-supersede-yes]")) { const d = S.decisions.find((x) => x.rec === S.selectedDecision); if (d) supersede(d, ($("#f-replacedby") || {}).value); return; }
    const qd = t.closest("[data-quickdue]");
    if (qd) {
      // Same shortcuts as the app: Today, Tomorrow, +7 days, +1 month. They fill the field; Save commits.
      const d = today0(), k = qd.dataset.quickdue, f = $("#f-due");
      if (k === "tomorrow") d.setDate(d.getDate() + 1);
      if (k === "week") d.setDate(d.getDate() + 7);
      if (k === "month") d.setMonth(d.getMonth() + 1);
      if (f) { f.value = k === "clear" ? "" : isoDay(d); f.dispatchEvent(new Event("input", { bubbles: true })); f.focus(); }
      return;
    }
    const ro = t.closest("[data-report-open]");
    if (ro) { if (S.report && S.report.rec === ro.dataset.reportOpen) { S.report = null; render(); } else prepareReport(ro.dataset.reportOpen, "brief"); return; }
    if (t.closest("[data-report-close]")) { S.report = null; render(); return; }
    const rs = t.closest("[data-report-style]");
    if (rs) { e.preventDefault(); if (S.report && S.report.style !== rs.dataset.reportStyle) prepareReport(S.report.rec, rs.dataset.reportStyle); return; }
    const rd = t.closest("[data-report-do]");
    if (rd) { reportAction(rd.dataset.reportDo); return; }
    if (t.closest("[data-more]")) { S.limit += PAGE; render(); return; }
    const dl = t.closest("[data-delete]");
    if (dl) { S.confirmDelete = dl.dataset.delete; render(); const d = document.querySelector(".danger"); if (d) d.scrollIntoView({ block: "center" }); return; }
    if (t.closest("[data-delete-no]")) { S.confirmDelete = null; render(); return; }
    const dy = t.closest("[data-delete-yes]");
    if (dy) { deleteSession(dy.dataset.deleteYes, dy); return; }
    const tx = t.closest("[data-tx]");
    if (tx) { e.preventDefault(); S.txMode = tx.dataset.tx; render(); return; }
    if (t.closest("[data-to-report]")) {
      const scope = { overdue: "overdue", done: "done", all: "all" }[S.filter] || "open";
      Object.assign(S.rep, { type: S.filter === "overdue" ? "overdue" : "register", person: S.owner === "__none" ? "Unassigned" : (S.owner || ""), scope });
      location.hash = `#/reports/${S.rep.type}`; return;
    }
    const rdo = t.closest("[data-rep-do]");
    if (rdo) { repDo(rdo.dataset.repDo); return; }
    if (t.closest("#sign-out")) {
      e.preventDefault();
      const box = $("#apple-sign-out-button");
      const target = box && (box.querySelector('[role="button"],button,a') || box.firstElementChild);
      if (target) target.click();
      setTimeout(() => {
        try { Object.keys(localStorage).filter((k) => /cloudkit|ck/i.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (_) {}
        location.reload();
      }, 1500);
    }
    if (t.closest("#gate-out")) {
      const c = window.CloudKit && CloudKit.getDefaultContainer();
      if (c && c.signOut) c.signOut().then(() => location.reload()); else location.reload();
    }
  });

  document.addEventListener("focusin", (e) => { if (e.target.id === "f-owner") showOwners(e.target); if (e.target.id === "prep-person-in") paintPeople(e.target); });
  document.addEventListener("focusout", (e) => { if (e.target.id === "prep-person-in") setTimeout(() => { const ul = $("#prep-people-list"); if (ul && !ul.matches(":hover")) ul.hidden = true; }, 150); });
  document.addEventListener("focusout", (e) => { if (e.target.id === "f-owner") setTimeout(hideOwners, 120); });
  // mousedown, not click, so the pick lands before the input loses focus
  document.addEventListener("mousedown", (e) => {
    const li = e.target.closest("[data-owner]");
    if (!li) return;
    e.preventDefault();
    $("#f-owner").value = li.dataset.owner;
    hideOwners();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.id === "prep-person-in") {
      const ul = $("#prep-people-list"), items = ul && !ul.hidden ? [...ul.querySelectorAll("li[data-prep-pick]")] : [];
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
        e.preventDefault();
        S.peopleIdx = (S.peopleIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((li, i) => li.classList.toggle("on", i === S.peopleIdx));
      } else if (e.key === "Enter" && S.peopleIdx >= 0 && items[S.peopleIdx]) {
        e.preventDefault(); addPrepPerson(items[S.peopleIdx].dataset.prepPick); render(); const i = $("#prep-person-in"); if (i) i.focus();
      } else if (e.key === "Escape" && ul) ul.hidden = true;
      return;
    }
    if (e.target.id !== "f-owner") return;
    const ul = $("#owner-list"); if (!ul || ul.hidden) return;
    const items = [...ul.querySelectorAll("li")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      S.ownerIdx = (S.ownerIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((li, i) => li.classList.toggle("on", i === S.ownerIdx));
    } else if (e.key === "Enter" && S.ownerIdx >= 0) {
      e.preventDefault();
      e.target.value = items[S.ownerIdx].dataset.owner; hideOwners();
    } else if (e.key === "Escape") hideOwners();
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "f-owner") showOwners(e.target);
    if (e.target.id === "prep-person-in") paintPeople(e.target);
    if (e.target.id === "prep-q") { S.prep.q = e.target.value; const box = $("#prep-sessions"); if (box) box.innerHTML = prepSessionPicker(); }
    if (e.target.id === "prep-goal") { S.prep.goal = e.target.value; S.prep.goalEdited = !!e.target.value.trim(); }
    if (e.target.id === "q") { S.q = e.target.value; S.limit = PAGE; clearTimeout(S.qh); S.qh = setTimeout(render, 180); }
    if (e.target.id === "txq") {
      S.txQ = e.target.value; clearTimeout(S.txh);
      S.txh = setTimeout(() => { const s = sess(S.selected); if (s) paintTranscript(S.tx[s.rec + "|" + S.txMode]); }, 200);
    }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "owner") { S.owner = e.target.value; S.limit = PAGE; render(); }
    const rk = { "rep-person": "person", "rep-period": "period", "rep-scope": "scope" }[e.target.id];
    if (rk) { S.rep[rk] = e.target.value; render(); }
    if (e.target.id === "prep-only") { S.prep.only = e.target.checked; render(); }
    const ps = e.target.dataset && e.target.dataset.prepSession;
    if (ps) { const L = S.prep.sessions; e.target.checked ? (L.includes(ps) || L.push(ps)) : L.splice(L.indexOf(ps), 1); render(); }
    const pi = e.target.dataset && e.target.dataset.prepItem;
    if (pi) {
      if (pi.startsWith("c:")) S.prep.custom[Number(pi.slice(2))].sel = e.target.checked;
      else S.prep.over[pi] = Object.assign({}, S.prep.over[pi], { sel: e.target.checked });
      render();
    }
    const pv = e.target.dataset && e.target.dataset.prepPurpose;
    if (pv) {
      if (pv.startsWith("c:")) S.prep.custom[Number(pv.slice(2))].purpose = e.target.value;
      else S.prep.over[pv] = Object.assign({}, S.prep.over[pv], { purpose: e.target.value });
      render();
    }
    if (e.target.id === "f-status") {
      const f = $("#f-done"), done = e.target.value === "Done";
      f.disabled = !done;
      document.querySelector('label[for="f-done"]').classList.toggle("dim", !done);
      if (done && !f.value) f.value = isoDay(new Date());
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "ask-form") { e.preventDefault(); runAsk(($("#ask-in") || {}).value || ""); return; }
    if (e.target.id === "new-action") {
      e.preventDefault();
      const text = $("#n-text").value.trim(), owner = $("#f-owner").value.trim(), v = $("#f-due").value;
      if (!text || !owner) return toast("Add what needs doing and who owns it");
      createAction({ text, owner, session: $("#n-session").value, priority: $("#n-prio").value, due: v ? new Date(v + "T12:00:00") : null, notes: $("#n-notes").value.trim() });
      return;
    }
    if (e.target.id === "new-decision") {
      e.preventDefault();
      const text = $("#n-dtext").value.trim();
      if (!text) return;
      createDecision({ text, session: $("#n-dsession").value, notes: $("#n-dnotes").value.trim() });
      return;
    }
    if (e.target.id === "prep-person") { e.preventDefault(); addPrepPerson($("#prep-person-in").value); render(); const i = $("#prep-person-in"); if (i) i.focus(); return; }
    if (e.target.id === "prep-custom") {
      e.preventDefault(); const v = $("#prep-custom-in").value.trim();
      if (v) S.prep.custom.push({ text: v, purpose: "Review", sel: true });
      render(); const i = $("#prep-custom-in"); if (i) i.focus(); return;
    }
    if (e.target.id === "decision-form") {
      e.preventDefault();
      const d = S.decisions.find((x) => x.rec === S.selectedDecision);
      const text = $("#d-text").value.trim(), notes = $("#d-notes").value.trim();
      if (!d || !text) return;
      const ch = {};
      if (text !== d.text) ch.text = text;
      if (notes !== (d.notes || "")) ch.notes = notes;
      if (Object.keys(ch).length) saveDecision(d, ch, "Decision saved"); else toast("No changes to save");
      return;
    }
    if (e.target.id === "name-form") {
      e.preventDefault();
      const v = $("#name-in").value.trim();
      if (S.demo) S.demoName = v; else { try { localStorage.setItem("dx-name", v); } catch (_) { S.user = v; } }
      S.editName = false; render(); return;
    }
    if (e.target.id !== "action-form") return;
    e.preventDefault();
    const a = S.actions.find((x) => x.rec === S.selectedAction);
    if (!a) return;
    const v = $("#f-due").value;
    const due = v ? new Date(v + "T12:00:00") : null;
    const dv = $("#f-done").value;
    const cb = $("#f-confirm");
    updateAction(a, { confirm: !!(cb && cb.checked), text: $("#f-text").value, owner: $("#f-owner").value, ownerEmail: $("#f-email").value, notes: $("#f-notes").value,
      status: $("#f-status").value, priority: $("#f-prio").value, due, completed: dv ? new Date(dv + "T12:00:00") : null });
  });
  boot();
})();
