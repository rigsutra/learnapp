      /* ============================================================
   Content: resources, curriculum, routine, ideas, library
   ============================================================ */

      const PROJ = [
        { id: "p1", name: "Linux & Networking", color: "#22d3ee" },
        { id: "p2", name: "System Design", color: "#34d399" },
        { id: "p3", name: "GPT from scratch", color: "#a78bfa" },
        { id: "p4", name: "DevOps & Azure", color: "#f59e0b" },
      ];

      /* Each week: [project, theme, goal, [[dayIndex 0=Mon..6=Sun, type, title, minutes, subtasks, links, note]]] */

      const HABITS = [
        ["Article of the day: read it (Today page, or the Reading list)", 15],
        ["Flashcards: review yesterday's notes", 10],
        ["Command of the day: read one man page or try one CLI tool", 10],
        ["Learning log: 3 bullets (learned / confused / next)", 5],
      ];

      /* Week study guides, keyed by week theme: why it matters, key ideas in plain words, self-check, done-when. */

      /* Step-by-step build guides, keyed by task title. */

      /* Hands-on "Try it" steps for reading / watching tasks, keyed by task title.
   readingGuide() wraps these in a study method for the task type. */

      const READ_TYPES = ["study", "article", "paper", "watch"];

      // Step-by-step method for a reading / watching task, filled in with its own resources, checklist and TRY steps.
      function readingGuide(t) {
        const src = t.links.length
          ? t.links.map((l) => l.label).join(", ")
          : `this week's key ideas in the Study guide`;
        const tryIt = (TRY[t.title] || []).map((s) => `Try it: ${s}`);
        const check = t.subs.length
          ? `Work through the checklist one item at a time: study until you can explain the item in 2–3 sentences, write those sentences in your notes, then tick it.`
          : `Write the 3 most important points in your own words.`;
        const recall = `Close the source and explain each checklist item from memory, out loud or on paper. Re-read only what you got wrong.`;
        const log = `Learning log: 3 bullets (learned / confused / next) plus one open question for Sunday's review.`;
        if (t.type === "watch")
          return [
            `Open: ${src}. Keep your editor or a notebook open beside the video.`,
            `Watch at normal speed. Pause every 5–10 minutes and write what was just explained in 1–2 sentences, in your own words.`,
            `When the video shows commands or code, pause, type them yourself and run them. Don't copy-paste.`,
            check,
            ...tryIt,
            `After the video, summarise it in 5 bullets from memory. Rewatch only the confusing parts (1.25–1.5x is fine).`,
            log,
          ];
        if (t.type === "paper")
          return [
            `Pass 1 (10 min): in ${src}, read the title, abstract, introduction, section headings and conclusion, and look at every figure. Write one sentence: what problem does it solve?`,
            `Pass 2 (30–40 min): read only the sections the checklist needs. Skip proofs and dense maths at first; mark anything you don't follow.`,
            check,
            ...tryIt,
            `Pass 3 (later, optional): re-derive the key equation or algorithm on paper without looking.`,
            recall,
            log,
          ];
        return [
          `Before you start (5 min): write down what you already know about this topic, and turn each checklist item into a question.`,
          `Open: ${src}. Skim first (10 min): headings, diagrams, bold terms. No notes yet.`,
          check,
          ...tryIt,
          recall,
          log,
        ];
      }

      const TIPS = [
        `Read the key ideas before doing the day's task. You will not fully get them yet; that is normal.`,
        `Type every command and every line of code yourself. Do not copy-paste.`,
        `Stuck? Try for 25 minutes, then search or ask, then write down what the fix was and why.`,
        `Explain each key idea in your own words (out loud or in notes). If you can't, re-read it.`,
        `Keep one notes file per week. Sunday's review turns notes into a cheat sheet.`,
        `On Sunday answer the self-check questions without notes. Wrong answers show what to revisit.`,
        `Builds matter more than reading. Short on time? Cut reading, keep the Saturday build.`,
        `Falling behind is normal. Use Plan → Shift to move the schedule instead of skipping weeks.`,
      ];

      /* Project ideas: [project, title, level 1-3, description, do-after week theme, learn first, build steps] */

      // [title, url, kind, freq, project, note]

      // Engineering reading list: [title, url, level 1-3, topic, source, minutes, note]. Sorted easy to hard, topics interleaved, in SEQ.
      const TOPICS = {
        linux: "Linux & OS",
        net: "Networking",
        sd: "System design",
        db: "Databases",
        api: "Backend & APIs",
        fe: "Frontend & mobile",
        ops: "DevOps & cloud",
        sec: "Security",
        ml: "ML & LLMs",
      };
      const LEVELS = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" };
      const EXTRA_TOPICS = {
        log: "Logging & observability",
        test: "Testing & quality",
        data: "Data engineering",
      };
      const topicName = (k) => TOPICS[k] || EXTRA_TOPICS[k] || k;
      // Easy to hard, topics interleaved inside each level.
      const seqOf = (list, topics) => {
        const out = [];
        [1, 2, 3].forEach((lv) => {
          const q = Object.keys(topics).map((tp) =>
            list.filter((r) => r[2] === lv && r[3] === tp),
          );
          for (let more = true; more; ) {
            more = false;
            q.forEach((a) => {
              if (a.length) {
                out.push(a.shift());
                more = true;
              }
            });
          }
        });
        return out;
      };
      const SEQ = seqOf(READS, TOPICS),
        XSEQ = seqOf(EXTRA, EXTRA_TOPICS);

      /* ============================================================
   Helpers + state
   ============================================================ */
      const KEY = "learning-kanban-v2";
      const TYPES = {
        study: { n: "Study", c: "#60a5fa" },
        article: { n: "Read", c: "#fbbf24" },
        paper: { n: "Paper", c: "#fb923c" },
        watch: { n: "Watch", c: "#f472b6" },
        implement: { n: "Build", c: "#34d399" },
        review: { n: "Review", c: "#a78bfa" },
      };
      const COLS = [
        { k: "todo", n: "To do", c: "#8b95aa" },
        { k: "doing", n: "In progress", c: "#fbbf24" },
        { k: "done", n: "Done", c: "#34d399" },
      ];
      const KINDS = [
        "article",
        "video",
        "book",
        "docs",
        "paper",
        "repo",
        "site",
      ];
      const DAYN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const $ = (s, e = document) => e.querySelector(s);
      const uid = () => Math.random().toString(36).slice(2, 10);
      const esc = (s) =>
        String(s ?? "").replace(
          /[&<>"']/g,
          (c) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#39;",
            })[c],
        );
      const iso = (d) =>
        new Date(d.getTime() - d.getTimezoneOffset() * 6e4)
          .toISOString()
          .slice(0, 10);
      const today = () => iso(new Date());
      const addDays = (s, n) => {
        const d = new Date(s + "T00:00");
        d.setDate(d.getDate() + n);
        return iso(d);
      };
      const diffDays = (a, b) =>
        Math.round((new Date(b + "T00:00") - new Date(a + "T00:00")) / 864e5);
      const monday = (s) =>
        addDays(s, -((new Date(s + "T00:00").getDay() + 6) % 7));
      const fmt = (
        s,
        o = { weekday: "short", month: "short", day: "numeric" },
      ) => new Date(s + "T00:00").toLocaleDateString(undefined, o);
      const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "#");
      const pct = (p) => (p == null ? "–" : Math.round(p * 100) + "%");
      const hm = (m) => {
        m = Math.round(m);
        return m >= 60
          ? `${Math.floor(m / 60)}h${m % 60 ? " " + (m % 60) + "m" : ""}`
          : `${m}m`;
      };
      const bar = (p) =>
        `<div class="prog"><i style="width:${(p || 0) * 100}%"></i></div>`;

      function link(k) {
        if (k.startsWith("yt:"))
          return {
            label: "YouTube search: " + k.slice(3),
            url:
              "https://www.youtube.com/results?search_query=" +
              encodeURIComponent(k.slice(3)),
            kind: "video",
          };
        // "dl:/room/slug|Title" links to a devopslabs.dev page.
        if (k.startsWith("dl:")) {
          const [path, label] = k.slice(3).split("|");
          return {
            label: "DevOpsLabs: " + label,
            url: "https://devopslabs.dev" + path,
            kind: "site",
          };
        }
        const [label, url, kind] = L[k];
        return { label, url, kind };
      }

      function nextMonday() {
        const t = today(),
          dow = new Date(t + "T00:00").getDay();
        return dow === 1 ? t : addDays(t, (8 - dow) % 7);
      }

      // Bump when CUR or IDEAS change; saved data is migrated by matching titles.
      const CV = 7;

      function buildTasks(start) {
        const tasks = [];
        CUR.forEach(([pid, , , days], w) =>
          days.forEach(([d, type, title, mins, subs, links, note]) =>
            tasks.push({
              id: uid(),
              pid,
              title,
              type,
              status: "todo",
              cw: w + 1,
              cd: d,
              date: addDays(start, w * 7 + d),
              mins,
              notes: note || "",
              subs: subs.map((text) => ({ id: uid(), text, done: false })),
              links: links.map(link),
            }),
          ),
        );
        return tasks;
      }
      const buildIdeas = () =>
        IDEAS.map(([pid, title, level, desc, after, learn, steps]) => ({
          id: uid(),
          pid,
          title,
          level,
          desc,
          after,
          learn,
          steps,
          status: "idea",
          tid: "",
        }));

      function seed(start = nextMonday()) {
        return {
          v: 2,
          cv: CV,
          start,
          projects: PROJ.map((p) => ({ ...p })),
          tasks: buildTasks(start),
          habits: HABITS.map(([text, mins]) => ({ id: uid(), text, mins })),
          log: {},
          ideas: buildIdeas(),
          library: LIB.map(([title, url, kind, freq, pid, note]) => ({
            id: uid(),
            title,
            url,
            kind,
            freq,
            pid,
            note,
          })),
        };
      }

      // Rebuild plan tasks from CUR, carrying over status and ticked subtasks by title; keep user-made tasks and ideas.
      function migrate(d) {
        const base = seed(d.start || nextMonday()),
          old = d.tasks || [],
          oldIdeas = d.ideas || [];
        const byTitle = new Map(
          old.filter((t) => t.cw).map((t) => [t.title, t]),
        );
        base.tasks.forEach((t) => {
          const o = byTitle.get(t.title);
          if (!o) return;
          Object.assign(t, {
            id: o.id,
            status: o.status,
            notes: o.notes || t.notes,
          });
          if (o.pdate) Object.assign(t, { date: "", pdate: o.pdate });
          t.subs.forEach((s) => {
            const os = (o.subs || []).find((x) => x.text === s.text);
            if (os) Object.assign(s, { id: os.id, done: os.done });
          });
        });
        base.ideas.forEach((i) => {
          const o = oldIdeas.find((x) => x.title === i.title);
          if (o) Object.assign(i, { id: o.id, status: o.status, tid: o.tid });
        });
        const known = new Set(IDEAS.map((x) => x[1]));
        return {
          ...base,
          ...d,
          v: 2,
          cv: CV,
          start: base.start,
          tasks: [...base.tasks, ...old.filter((t) => !t.cw)],
          ideas: [
            ...base.ideas,
            ...oldIdeas.filter((i) => !known.has(i.title)),
          ],
          habits: (d.habits || base.habits).map((h) =>
            h.text.startsWith("Tech feed: read 1 engineering article")
              ? { ...h, text: HABITS[0][0] }
              : h,
          ),
          log: d.log || {},
          // Saved lists win, but add default projects and library items that are new since the last save.
          projects: [
            ...(d.projects || []),
            ...base.projects.filter(
              (p) => !(d.projects || []).some((x) => x.id === p.id),
            ),
          ],
          library: d.library
            ? [
                ...d.library,
                ...base.library.filter(
                  (l) => !d.library.some((x) => x.url === l.url),
                ),
              ]
            : base.library,
        };
      }

      /* ---- Persistence: localStorage (fast) + optional auto-save to a real file (Chrome/Edge) + a backup before every migration ---- */
      let storeOk = true,
        loadError = "",
        fileHandle = null,
        fileState = "none",
        fileErr = "";
      function load() {
        let r = null;
        try {
          localStorage.setItem(KEY + ".probe", "1");
          localStorage.removeItem(KEY + ".probe");
          r = localStorage.getItem(KEY);
        } catch (e) {
          storeOk = false;
        }
        if (r) {
          try {
            const d = JSON.parse(r);
            if (d && d.v === 2) {
              if (d.cv === CV) return d;
              try {
                localStorage.setItem(KEY + ".backup-cv" + d.cv, r);
              } catch (e) {}
              return migrate(d);
            }
          } catch (e) {
            loadError =
              "Your saved data could not be read (" +
              e.message +
              "). It was NOT deleted: it is still in this browser under the key " +
              KEY +
              ".";
            try {
              localStorage.setItem(KEY + ".corrupt", r);
            } catch (_) {}
          }
        }
        return seed();
      }
      let saveTimer = 0;
      function save(touch = true) {
        if (touch) S.savedAt = Date.now();
        try {
          localStorage.setItem(KEY, JSON.stringify(S));
          storeOk = true;
        } catch (e) {
          storeOk = false;
        }
        if (fileHandle && fileState === "on") {
          clearTimeout(saveTimer);
          saveTimer = setTimeout(writeFile, 400);
        }
        if (cloudUser) {
          clearTimeout(cloudTimer);
          cloudTimer = setTimeout(cloudPush, 800);
        }
      }
      const idb = (mode, fn) =>
        new Promise((res, rej) => {
          const q = indexedDB.open("learning-kanban-files", 1);
          q.onupgradeneeded = () => q.result.createObjectStore("h");
          q.onerror = () => rej(q.error);
          q.onsuccess = () => {
            const tx = q.result.transaction("h", mode),
              r = fn(tx.objectStore("h"));
            tx.oncomplete = () => res(r && r.result);
            tx.onerror = () => rej(tx.error);
          };
        });
      async function writeFile() {
        try {
          const w = await fileHandle.createWritable();
          await w.write(JSON.stringify(S, null, 2));
          await w.close();
          fileErr = "";
        } catch (e) {
          fileErr = e.message;
          fileState = "error";
          render();
        }
      }
      // Adopt a state read from the linked file if it is newer than what this browser has.
      async function readLinkedFile() {
        // In a browser synced to an account the file is a write-only backup: reading it could pull in another account's data.
        const o = getOwner();
        if (o && o !== "signed-out") return;
        try {
          const txt = await (await fileHandle.getFile()).text();
          if (!txt.trim()) return;
          const d = JSON.parse(txt);
          if (
            d &&
            d.v === 2 &&
            Array.isArray(d.tasks) &&
            (d.savedAt || 0) > (S.savedAt || 0)
          ) {
            S = d.cv === CV ? d : migrate(d);
            S.rd = S.rd || {};
            try {
              localStorage.setItem(KEY, JSON.stringify(S));
            } catch (e) {}
          }
        } catch (e) {
          fileErr = e.message;
        }
      }
      async function initFile() {
        if (!window.showSaveFilePicker || !window.indexedDB) return;
        try {
          fileHandle = await idb("readonly", (st) => st.get("main"));
          if (!fileHandle) return;
          const perm = await fileHandle.queryPermission({ mode: "readwrite" });
          if (perm === "granted") {
            await readLinkedFile();
            fileState = "on";
            await writeFile();
          } else fileState = "needs";
        } catch (e) {
          fileState = "none";
        }
        render();
      }
      async function linkFile() {
        try {
          if (fileHandle && fileState === "needs") {
            if (
              (await fileHandle.requestPermission({ mode: "readwrite" })) ===
              "granted"
            ) {
              await readLinkedFile();
              fileState = "on";
              await writeFile();
            }
          } else {
            const h = await window.showSaveFilePicker({
              suggestedName: "learning-kanban-data.json",
              types: [
                {
                  description: "JSON",
                  accept: { "application/json": [".json"] },
                },
              ],
            });
            fileHandle = h;
            await idb("readwrite", (st) => st.put(h, "main"));
            await readLinkedFile();
            fileState = "on";
            await writeFile();
          }
        } catch (e) {
          if (e.name !== "AbortError") fileErr = e.message;
        }
        render();
      }
      async function unlinkFile() {
        fileHandle = null;
        fileState = "none";
        try {
          await idb("readwrite", (st) => st.delete("main"));
        } catch (e) {}
        render();
      }

      /* ---- Cloud sync: Supabase, one row per signed-in user in table kanban_state (RLS-protected). On sign-in the row wins; afterwards newest savedAt wins. ---- */
      const SB_URL = "https://ldbdkrcfjsuedqmjfxlu.supabase.co",
        SB_KEY = "sb_publishable_hyqZ-2SLhFkS0UAfb3iY7Q_pxEWhsrs";
      const sb =
        window.supabase && !SB_KEY.startsWith("YOUR")
          ? window.supabase.createClient(SB_URL, SB_KEY)
          : null;
      let cloudUser = null,
        cloudState = "off",
        cloudErr = "",
        cloudTimer = 0;
      const statText = () =>
        cloudState === "on"
          ? "Synced to cloud + browser"
          : cloudState === "error"
            ? "Cloud sync failed: " + cloudErr
            : !storeOk
              ? "Not saving: storage blocked"
              : fileState === "on"
                ? "Saved to your file + browser"
                : "Saved in this browser only";
      async function cloudPush() {
        if (!sb || !cloudUser) return;
        const { error } = await sb
          .from("kanban_state")
          .upsert({ user_id: cloudUser.id, data: S, saved_at: S.savedAt || 0 });
        const was = cloudState;
        cloudState = error ? "error" : "on";
        cloudErr = error ? error.message : "";
        if (was !== cloudState) render();
        else {
          const ss = $("#savestat");
          if (ss) ss.textContent = statText();
        }
      }
      // The signed-in user's saved state, or null if they have no row yet.
      async function cloudFetch() {
        const { data, error } = await sb
          .from("kanban_state")
          .select("data")
          .maybeSingle();
        if (error) throw error;
        const d = data && data.data;
        return d && d.v === 2 && Array.isArray(d.tasks) ? d : null;
      }
      function cloudAdopt(d) {
        S = d.cv === CV ? d : migrate(d);
        S.rd = S.rd || {};
        try {
          localStorage.setItem(KEY, JSON.stringify(S));
        } catch (e) {}
      }
      // Which account the browser copy belongs to, so one user's data is never uploaded into another's row.
      const OWNER = KEY + ".owner";
      const getOwner = () => {
        try {
          return localStorage.getItem(OWNER) || "";
        } catch (e) {
          return "";
        }
      };
      const setOwner = (v) => {
        try {
          localStorage.setItem(OWNER, v);
        } catch (e) {}
      };
      async function cloudStart(user, signedOut) {
        cloudUser = user || null;
        hist = null;
        if (!cloudUser) {
          cloudState = "off";
          // Signing out clears this account's data from the browser so the next person starts clean.
          if (signedOut) {
            clearTimeout(cloudTimer);
            S = seed();
            day = today();
            setOwner("signed-out");
            try {
              localStorage.setItem(KEY, JSON.stringify(S));
            } catch (e) {}
          }
          render();
          return;
        }
        const owner = getOwner();
        try {
          const d = await cloudFetch();
          if (d) {
            // The account's row wins. Local data is only kept when it is this account's own newer, unsynced edit;
            // a fresh or anonymous browser copy (even if edited a moment ago) must never overwrite it.
            if (owner === cloudUser.id && (S.savedAt || 0) > (d.savedAt || 0)) await cloudPush();
            else cloudAdopt(d);
          } else {
            // No row yet: upload what is here, unless it belongs to another account or was made after a sign-out.
            if (owner && owner !== cloudUser.id) S = seed();
            await cloudPush();
          }
          setOwner(cloudUser.id);
          cloudState = "on";
        } catch (e) {
          cloudState = "error";
          cloudErr = e.message;
        }
        render();
      }
      async function initCloud() {
        if (!sb) return;
        const {
          data: { session },
        } = await sb.auth.getSession();
        await cloudStart(session && session.user);
        // Defer: supabase-js warns against awaiting its own calls inside this callback.
        sb.auth.onAuthStateChange((ev, session) => {
          if ((ev === "SIGNED_IN" && !cloudUser) || ev === "SIGNED_OUT")
            setTimeout(() => cloudStart(session && session.user, ev === "SIGNED_OUT"), 0);
        });
      }
      function openCloud() {
        dlg.innerHTML = cloudUser
          ? `<form data-kind="cloud"><h3>Cloud sync</h3><p class="small muted">Signed in as ${esc(cloudUser.email || "")}. Every change is saved to Supabase.</p>
      <div class="dfoot"><button type="button" class="btn" data-act="signout">Sign out</button><button type="button" class="btn" data-act="close">Close</button></div></form>`
          : `<form data-kind="cloud"><h3>Sign in to sync</h3><p class="small muted">Use the user you created in Supabase (Authentication, Users).</p>
      <label class="f">Email</label><input name="email" type="email" autocomplete="username" required>
      <label class="f">Password</label><input name="password" type="password" autocomplete="current-password" required>
      <p class="small" id="cloudmsg" style="color:var(--er)"></p>
      <div class="dfoot"><button class="btn pri" type="submit">Sign in</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`;
        dlg.showModal();
      }
      function saveBanner() {
        const canFile = !!window.showSaveFilePicker;
        if (loadError)
          return `<div class="banner"><b>Warning:</b> ${esc(loadError)}</div>`;
        if (!storeOk)
          return `<div class="banner"><b>Progress is NOT being saved.</b> This view blocks browser storage (it happens in preview panes, private windows and some file viewers). ${canFile ? 'Click <button class="btn sm" data-act="linkfile">Save to a file</button> to keep your data in a file, or' : "Open the page in Chrome or Edge, or"} use Export in the sidebar regularly.</div>`;
        if (fileState === "needs")
          return `<div class="banner"><b>Your save file is linked but paused.</b> The browser needs one click to allow writing again. <button class="btn sm" data-act="linkfile">Reconnect save file</button></div>`;
        if (fileState === "error")
          return `<div class="banner"><b>Could not write the save file:</b> ${esc(fileErr)} <button class="btn sm" data-act="linkfile">Reconnect</button></div>`;
        return "";
      }

      let S = load();
      let view = "today",
        day = today(),
        bFilter = "",
        bScope = "week",
        libTab = "daily",
        libProj = "",
        rLevel = "",
        rTopic = "",
        rStat = "",
        rTab = "main",
        ideaProj = "",
        learnW = 0,
        nTab = "notes",
        nProj = "",
        nQuery = "",
        scrQuery = "",
        scrCat = "",
        scrManage = false,
        cProj = "",
        revQ = null,
        revFlip = false,
        revDone = 0;

      const proj = (id) =>
        S.projects.find((p) => p.id === id) || {
          name: "No project",
          color: "#5f6a80",
        };
      const taskProg = (t) =>
        t.status === "done"
          ? 1
          : t.subs.length
            ? t.subs.filter((s) => s.done).length / t.subs.length
            : 0;
      const avg = (ts) =>
        ts.length ? ts.reduce((a, t) => a + taskProg(t), 0) / ts.length : null;
      const weekNo = (d) => Math.floor(diffDays(S.start, d) / 7) + 1;
      const weekInfo = (n) =>
        CUR[n - 1]
          ? { pid: CUR[n - 1][0], theme: CUR[n - 1][1], goal: CUR[n - 1][2] }
          : null;
      // Plan week for a date, read from the tasks actually dated that week (so started or paused projects show the right week).
      const weekAt = (d) => {
        const m = monday(d),
          e = addDays(m, 6),
          inW = (t) => t.cw && t.date >= m && t.date <= e;
        const t =
          S.tasks.find((x) => inW(x) && x.date === d) || S.tasks.find(inW);
        return t ? t.cw : null;
      };
      const openWork = (pid) =>
        S.tasks.filter(
          (t) => t.pid === pid && t.status !== "done" && (t.date || t.pdate),
        );
      // Pause: unfinished tasks give up their dates (kept in pdate), so they leave Today and the calendar.
      function pauseProject(pid) {
        S.tasks.forEach((t) => {
          if (t.pid === pid && t.status !== "done" && t.date) {
            t.pdate = t.date;
            t.date = "";
          }
        });
        proj(pid).paused = true;
      }
      // Start now / resume: re-date unfinished tasks so the first lands today, keeping their spacing.
      // Any other project with unfinished work inside the new range is paused.
      function startProject(pid) {
        const base = (t) => t.date || t.pdate,
          ts = openWork(pid).sort((a, b) => base(a).localeCompare(base(b)));
        if (!ts.length) return;
        const shift = diffDays(base(ts[0]), today());
        ts.forEach((t) => {
          t.date = addDays(base(t), shift);
          delete t.pdate;
        });
        const end = ts[ts.length - 1].date;
        S.projects
          .filter(
            (p) =>
              p.id !== pid &&
              !p.paused &&
              S.tasks.some(
                (t) =>
                  t.pid === p.id &&
                  t.status !== "done" &&
                  t.date &&
                  t.date <= end,
              ),
          )
          .forEach((p) => pauseProject(p.id));
        proj(pid).paused = false;
      }
      const logOf = (d) =>
        (S.log[d] || []).filter((id) => S.habits.some((h) => h.id === id));

      function dayStats(d) {
        const ts = S.tasks.filter((t) => t.date === d),
          hl = logOf(d);
        if (!ts.length && !hl.length && d !== today()) return null;
        const n = ts.length + S.habits.length;
        if (!n) return null;
        const p = (ts.reduce((a, t) => a + taskProg(t), 0) + hl.length) / n;
        const plan =
          ts.reduce((a, t) => a + (+t.mins || 0), 0) +
          S.habits.reduce((a, h) => a + (+h.mins || 0), 0);
        const done =
          ts.reduce((a, t) => a + (+t.mins || 0) * taskProg(t), 0) +
          S.habits
            .filter((h) => hl.includes(h.id))
            .reduce((a, h) => a + (+h.mins || 0), 0);
        return { p, plan, done, ts };
      }

      function streak() {
        const active = (d) =>
          logOf(d).length ||
          S.tasks.some((t) => t.date === d && taskProg(t) > 0);
        let d = today(),
          n = 0;
        if (!active(d)) d = addDays(d, -1);
        while (active(d) && n < 999) {
          n++;
          d = addDays(d, -1);
        }
        return n;
      }

      function autoStatus(t) {
        const n = t.subs.length,
          d = t.subs.filter((s) => s.done).length;
        if (n && d === n) t.status = "done";
        else if (t.status === "done") t.status = d ? "doing" : "todo";
        else if (d && t.status === "todo") t.status = "doing";
      }

      /* ============================================================
   UI pieces
   ============================================================ */
      const ICON = {
        learn:
          '<path d="M2 8.5L12 4l10 4.5L12 13z"/><path d="M6 10.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 8.5V14"/>',
        today:
          '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
        board:
          '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
        plan: '<path d="M4 6h16M4 12h10M4 18h13"/><circle cx="20" cy="12" r="1.5"/>',
        ideas:
          '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
        reads:
          '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
        library:
          '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 5l3.5.9-3.2 14.1-3.5-.9z"/>',
        prep: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11l2 2 4-4M9 17h6"/>',
        sync: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.75 4.75 0 0 1-.4 9.5z"/>',
        notes:
          '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
        cards:
          '<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>',
        scratch:
          '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
      };
      const svg = (k) =>
        `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

      const ring = (p, size = 104) => {
        const r = 42,
          c = 2 * Math.PI * r,
          v = p == null ? 0 : p;
        return `<svg class="ring" viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="${r}" class="trk"/><circle cx="50" cy="50" r="${r}" class="val" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle">${pct(p)}</text></svg>`;
      };

      const resLink = (l) =>
        `<a class="res-a" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><span class="k k-${esc(l.kind)}">${esc(l.kind)}</span>${esc(l.label || l.url)}</a>`;
      const badge = (t) => {
        const ty = TYPES[t.type] || TYPES.study;
        return `<span class="badge" style="--t:${ty.c}">${ty.n}</span>`;
      };

      const howHtml = (t) => {
        const h =
          HOW[t.title] ||
          (READ_TYPES.includes(t.type) ? readingGuide(t) : null);
        return h
          ? `<details class="how"><summary>Step-by-step guide (${h.length} steps)</summary><ol>${h.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></details>`
          : "";
      };
      const projWeeks = (pid) => {
        const ns = CUR.map((c, i) => (c[0] === pid ? i + 1 : 0)).filter(
          Boolean,
        );
        return ns.length ? `W${ns[0]}–${ns[ns.length - 1]}` : "";
      };

      function taskItem(t, extra = "") {
        const p = proj(t.pid),
          ty = TYPES[t.type] || TYPES.study,
          done = t.status === "done";
        const n = t.subs.length,
          d = t.subs.filter((s) => s.done).length;
        return `<div class="task ${done ? "is-done" : ""}" style="--t:${ty.c}">
    <div class="th">
      <button class="chk ${done ? "on" : ""}" data-act="tdone" data-id="${t.id}" title="Mark done"></button>
      <div class="tt">
        <div class="tmeta">${badge(t)}<span class="dot" style="--c:${p.color}"></span>${esc(p.name)}${t.cw ? ` · W${t.cw}` : ""}${t.mins ? ` · ${hm(t.mins)}` : ""}${n ? ` · ${d}/${n}` : ""}</div>
        <div class="ttl">${esc(t.title)}</div>
      </div>
      <button class="icon ${notes().some((x) => x.tid === t.id) ? "has" : ""}" data-act="taskNote" data-id="${t.id}" title="Notes for this task">${svg("notes")}</button>
      <button class="icon" data-act="edit" data-id="${t.id}" title="Edit">✎</button>
    </div>
    ${n ? `<ul class="subs">${t.subs.map((s) => `<li><label><input type="checkbox" data-act="sdone" data-id="${t.id}" data-sid="${s.id}" ${s.done ? "checked" : ""}><span>${esc(s.text)}</span></label></li>`).join("")}</ul>` : ""}
    ${t.links.length ? `<div class="res">${t.links.map(resLink).join("")}</div>` : ""}
    ${howHtml(t)}
    ${t.notes ? `<div class="note">${esc(t.notes)}</div>` : ""}${extra}
  </div>`;
      }

      const miniTask = (t, btn = "") =>
        `<div class="mini-task">${badge(t)}<span class="tt" data-act="edit" data-id="${t.id}">${esc(t.title)}</span><span class="sp"></span>${btn}</div>`;

      /* ============================================================
   Views
   ============================================================ */
      function todayView() {
        const st = dayStats(day),
          ts = S.tasks.filter((t) => t.date === day);
        const wn = weekAt(day),
          wi = wn && weekInfo(wn),
          pausedP = S.projects.filter((p) => p.paused),
          mon = monday(day),
          isToday = day === today();
        const guide = wi && GUIDE[wi.theme];
        const order = [
          "study",
          "article",
          "paper",
          "watch",
          "implement",
          "review",
        ];
        ts.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));

        const weekStrip = Array.from({ length: 7 }, (_, i) => addDays(mon, i))
          .map((d, i) => {
            let s = dayStats(d);
            if (s && d > today() && !s.p) s = null;
            return `<div class="wd ${d === day ? "sel" : ""} ${d === today() ? "today" : ""}" data-act="goto" data-d="${d}">${DAYN[i]}<b>${fmt(d, { day: "numeric" })}</b><div class="mini"><i style="width:${(s?.p || 0) * 100}%"></i></div>${s ? pct(s.p) : "–"}</div>`;
          })
          .join("");

        const hl = logOf(day);
        const routine = S.habits
          .map(
            (h) =>
              `<label><input type="checkbox" data-act="habit" data-hid="${h.id}" ${hl.includes(h.id) ? "checked" : ""}><span>${esc(h.text)}</span><em>${hm(h.mins)}</em></label>`,
          )
          .join("");
        const daily = S.library.filter((l) => l.freq === "daily");

        const over = isToday
          ? S.tasks.filter((t) => t.date && t.date < day && t.status !== "done")
          : [];
        const upcoming = S.tasks
          .filter((t) => t.date > day && t.status !== "done")
          .sort((a, b) => a.date.localeCompare(b.date))
          .slice(0, 4);

        let main = ts.length
          ? ts.map((t) => taskItem(t)).join("")
          : `<div class="panel empty">${new Date(day + "T00:00").getDay() === 5 ? "Friday is a buffer day. Catch up on carried-over work or rest." : "Nothing scheduled for this day."}<br><br>
     ${upcoming.length ? `Next up: <b>${esc(upcoming[0].title)}</b> on ${fmt(upcoming[0].date)}` : ""}</div>`;

        return `
  <div class="head"><h2>${isToday ? "Today" : fmt(day, { weekday: "long" })}</h2><span class="sp"></span>
    <div class="daynav"><button class="btn" data-act="prev">←</button><input type="date" id="dpick" value="${day}"><button class="btn" data-act="next">→</button><button class="btn" data-act="todayb">Today</button><button class="btn pri" data-act="new" data-st="todo" data-d="${day}">+ Task</button></div>
  </div>
  <div class="grid-today">
    <div>
      <div class="panel hero">
        ${ring(st?.p)}
        <div style="flex:1;min-width:220px">
          <h1>${fmt(day, { weekday: "long", month: "long", day: "numeric" })}</h1>
          <div class="wk">${wi ? `<span class="dot" style="--c:${proj(wi.pid).color}"></span> Week ${wn} · ${esc(proj(wi.pid).name)} · <b style="color:var(--tx)">${esc(wi.theme)}</b>` : weekNo(day) < 1 ? `Plan starts ${fmt(S.start)}` : weekNo(day) > CUR.length ? `Beyond the ${CUR.length}-week plan` : "No plan tasks this week"}</div>
          ${wi ? `<div class="small muted" style="margin-top:4px">${esc(wi.goal)}</div>` : ""}
          ${pausedP.length ? `<div class="small muted" style="margin-top:6px">Paused: ${pausedP.map((p) => `<span class="dot" style="--c:${p.color}"></span>${esc(p.name)} <button class="btn sm" data-act="pstart" data-id="${p.id}">Resume now</button>`).join(" ")}</div>` : ""}
          <div class="kpis">
            <div class="kpi"><b>${ts.filter((t) => t.status === "done").length}/${ts.length}</b><span>Tasks</span></div>
            <div class="kpi"><b>${hl.length}/${S.habits.length}</b><span>Routine</span></div>
            <div class="kpi"><b>${hm(st?.done || 0)} / ${hm(st?.plan || 0)}</b><span>Time</span></div>
          </div>
        </div>
      </div>
      <div class="panel"><div class="week">${weekStrip}</div></div>
      <div class="ph">Focus for the day <span class="sp"></span><span class="small" style="text-transform:none;letter-spacing:0">${ts.length} task${ts.length === 1 ? "" : "s"}</span></div>
      ${main}
      ${
        over.length
          ? `<div class="panel"><h3>Carried over (${over.length})</h3>${over
              .slice(0, 10)
              .map((t) =>
                miniTask(
                  t,
                  `<span class="small muted">${fmt(t.date)}</span><button class="btn sm" data-act="sched" data-id="${t.id}">Move to today</button>`,
                ),
              )
              .join("")}</div>`
          : ""
      }
    </div>
    <div>
      ${guide ? `<div class="panel kc"><div class="ph">Key ideas this week <span class="sp"></span><button class="btn sm" data-act="guide" data-w="${wn}">Full study guide</button></div>${guide.learn.map(([k, v]) => `<details><summary>${esc(k)}</summary><p>${esc(v)}</p></details>`).join("")}</div>` : ""}
      ${articlePanel()}
      ${(() => {
        const n = cards().filter((c) => c.due <= today()).length;
        return cards().length
          ? `<div class="panel"><div class="ph">Flashcards <span class="sp"></span>${n ? `<button class="btn sm pri" data-act="review" data-all="1">Review ${n}</button>` : `<button class="btn sm" data-act="view" data-v="cards">All</button>`}</div><div class="small muted">${n ? `${n} card${n === 1 ? "" : "s"} due today.` : "Nothing due today."}</div></div>`
          : "";
      })()}
      <div class="panel routine"><div class="ph">Daily routine <span class="sp"></span><button class="btn sm" data-act="editHabits">Edit</button></div>${routine || '<div class="empty">No routine items.</div>'}</div>
      <div class="panel"><div class="ph">Daily reads <span class="sp"></span><button class="btn sm" data-act="view" data-v="library">All</button></div>
        <div class="linklist">${daily.map((l) => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener"><span class="k k-${esc(l.kind)}">${esc(l.kind)}</span>${esc(l.title)}<small>${esc(l.note)}</small></a>`).join("") || '<div class="empty">Add daily reads in Library.</div>'}</div></div>
      <div class="panel"><h3>Coming up</h3>${upcoming.map((t) => miniTask(t, `<span class="small muted">${fmt(t.date)}</span>`)).join("") || '<div class="empty">Nothing upcoming.</div>'}</div>
    </div>
  </div>`;
      }

      function boardView() {
        const mon = monday(today()),
          sun = addDays(mon, 6),
          end2 = addDays(mon, 13);
        const inScope = (t) =>
          bScope === "all"
            ? true
            : bScope === "undated"
              ? !t.date
              : bScope === "week"
                ? t.date >= mon && t.date <= sun
                : t.date >= mon && t.date <= end2;
        const ts = S.tasks.filter(
          (t) => (!bFilter || t.pid === bFilter) && inScope(t),
        );
        const scopes = [
          ["week", "This week"],
          ["2w", "2 weeks"],
          ["undated", "Unscheduled"],
          ["all", "All"],
        ];
        const cols = COLS.map((c) => {
          const list = ts
            .filter((t) => t.status === c.k)
            .sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));
          return `<section class="col" data-st="${c.k}"><h3><span class="cdot" style="background:${c.c}"></span>${c.n}<span class="n">${list.length}</span></h3>
      ${
        list
          .map((t) => {
            const p = proj(t.pid),
              ty = TYPES[t.type] || TYPES.study,
              n = t.subs.length,
              d = t.subs.filter((s) => s.done).length;
            return `<article class="card" draggable="true" data-act="edit" data-id="${t.id}" style="--t:${ty.c}">
          <div class="tmeta">${badge(t)}<span class="dot" style="--c:${p.color}"></span>${esc(p.name)}</div>
          <div class="ttl">${esc(t.title)}</div>
          <div class="tmeta">${t.date ? fmt(t.date) : t.pdate ? "Paused" : "Unscheduled"}${t.mins ? ` · ${hm(t.mins)}` : ""}${n ? ` · ${d}/${n} subtasks` : ""}</div>
          ${n ? bar(taskProg(t)) : ""}
        </article>`;
          })
          .join("") || '<div class="empty">Drop tasks here</div>'
      }
      <button class="btn ghost" data-act="new" data-st="${c.k}">+ Add task</button></section>`;
        }).join("");
        return `<div class="head"><h2>Board</h2><span class="sp"></span><button class="btn pri" data-act="new" data-st="todo">+ Task</button>
    <div class="sub">Drag cards between columns. Ticking all subtasks moves a card to Done.</div></div>
    <div class="filters" style="margin-bottom:14px">
      <div class="chips">${scopes.map(([k, n]) => `<button data-act="scope" data-v="${k}" class="${bScope === k ? "on" : ""}">${n}</button>`).join("")}</div>
      <select id="bflt"><option value="">All projects</option>${S.projects.map((p) => `<option value="${p.id}" ${p.id === bFilter ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>
    </div>
    <div class="cols">${cols}</div>`;
      }

      function planView() {
        const curW = weekAt(today());
        const phases = S.projects
          .map((p) => {
            const pts = S.tasks.filter((t) => t.pid === p.id),
              pr = avg(pts);
            const weeks = CUR.map((w, i) => ({ n: i + 1, w })).filter(
              (x) => x.w[0] === p.id,
            );
            const extra = pts.filter((t) => !t.cw);
            const rows = weeks
              .map(({ n, w }) => {
                const wts = S.tasks.filter((t) => t.cw === n),
                  wp = avg(wts),
                  ds = [...new Set(wts.map((t) => t.date).filter(Boolean))].sort(),
                  md = { month: "short", day: "numeric" };
                const dtRow = (t) =>
                  `<div class="dt ${t.status === "done" ? "done" : ""}" data-act="edit" data-id="${t.id}">${badge(t)}<span class="tx">${esc(t.title)}</span><span class="small muted">${hm(t.mins || 0)}</span></div>`;
                const undated = wts.filter((t) => !t.date);
                const byDay =
                  ds
                    .map(
                      (dd) =>
                        `<div class="dayrow"><div class="dn" data-act="openday" data-d="${dd}">${fmt(dd)}</div><div>${wts
                          .filter((t) => t.date === dd)
                          .map(dtRow)
                          .join("")}</div></div>`,
                    )
                    .join("") +
                  (undated.length
                    ? `<div class="dayrow"><div class="dn">${p.paused ? "Paused" : "Unscheduled"}</div><div>${undated.map(dtRow).join("")}</div></div>`
                    : "");
                return `<details class="wk ${n === curW ? "cur" : ""}" ${n === curW ? "open" : ""}>
        <summary><span class="wkn">W${n}</span><span class="small muted dr">${ds.length ? `${fmt(ds[0], md)} – ${fmt(ds[ds.length - 1], md)}` : p.paused ? "Paused" : "Unscheduled"}</span><span><b>${esc(w[1])}</b></span><span class="small muted">${wts.filter((t) => t.status === "done").length}/${wts.length}</span><span class="pc">${bar(wp)}</span></summary>
        <div class="wk-body"><div class="wk-goal">${esc(w[2])} <button class="btn sm" data-act="guide" data-w="${n}" style="margin-left:8px">Open study guide</button></div>${byDay}</div></details>`;
              })
              .join("");
            return `<div class="phase">
      <div class="phase-head" style="--c:${p.color}"><div><h3>${esc(p.name)}${p.paused ? '<span class="tag-paused">Paused</span>' : ""}</h3><div class="small muted">${projWeeks(p.id) || esc(p.weeks || "")} · ${pts.filter((t) => t.status === "done").length}/${pts.length} tasks · ${pct(pr)}</div></div>
        <span class="sp"></span>${bar(pr)}${openWork(p.id).length ? `<button class="btn sm ${p.paused ? "pri" : ""}" data-act="pstart" data-id="${p.id}" title="Move this project's unfinished tasks to start today; overlapping projects are paused">${p.paused ? "Resume now" : "Start now"}</button>${p.paused ? "" : `<button class="btn sm" data-act="ppause" data-id="${p.id}" title="Take this project's unfinished tasks off the calendar until you resume">Pause</button>`}` : ""}<button class="btn sm" data-act="new" data-pid="${p.id}" data-st="todo">+ Task</button><button class="btn sm" data-act="editp" data-id="${p.id}">Edit</button></div>
      ${rows}
      ${extra.length ? `<div class="panel"><h3>Your extra tasks</h3>${extra.map((t) => miniTask(t, `<span class="small muted">${t.date ? fmt(t.date) : "unscheduled"}</span>`)).join("")}</div>` : ""}
    </div>`;
          })
          .join("");
        return `<div class="head"><h2>${CUR.length}-week plan</h2><span class="sp"></span><button class="btn" data-act="newp">+ Project</button>
    <div class="sub">Each phase starts with foundation weeks that assume no prior knowledge. Mon–Thu: 1 h study/read/watch · Fri: buffer · Sat: 4 h build · Sun: 2 h review. <b>Start now</b> switches to a project today and pauses whatever overlaps; <b>Resume now</b> picks a paused one up where you left it.</div></div>
    ${phases}
    <div class="panel"><h3>Schedule settings</h3>
      <div class="filters" style="margin-bottom:10px"><span class="small muted">Plan start (a Monday):</span><input type="date" id="startDate" value="${S.start}"><button class="btn sm" data-act="restart">Re-date plan</button></div>
      <div class="filters" style="margin-bottom:10px"><span class="small muted">Fell behind? Push every unfinished dated task by</span><input type="number" id="shiftN" value="7" min="1" style="width:70px"><span class="small muted">days</span><button class="btn sm" data-act="shift">Shift</button></div>
      <div class="filters"><button class="btn sm danger" data-act="reset">Reset everything to the default plan</button></div>
    </div>`;
      }

      const weekOfTheme = (th) => CUR.findIndex((c) => c[1] === th) + 1;

      function ideasView() {
        const list = S.ideas.filter((i) => !ideaProj || i.pid === ideaProj);
        const lv = ["", "Starter", "Medium", "Hard"];
        return `<div class="head"><h2>Project ideas</h2><span class="sp"></span><button class="btn pri" data-act="newIdea">+ Idea</button>
    <div class="sub">Side projects for each topic. Each says which week to finish first and what to learn before starting. "Start" turns it into a board task with every build step as a subtask.</div></div>
    <div class="filters" style="margin-bottom:14px"><div class="chips"><button data-act="ideaP" data-v="" class="${!ideaProj ? "on" : ""}">All</button>${S.projects.map((p) => `<button data-act="ideaP" data-v="${p.id}" class="${ideaProj === p.id ? "on" : ""}">${esc(p.name)}</button>`).join("")}</div></div>
    <div class="ideas">${
      list
        .map((i) => {
          const p = proj(i.pid);
          return `<div class="idea" style="--c:${p.color}">
        <div class="tmeta"><span class="lvl lvl-${i.level}">${lv[i.level] || ""}</span><span class="dot" style="--c:${p.color}"></span>${esc(p.name)}<span class="sp"></span><span class="st st-${i.status}">${i.status}</span></div>
        <h4>${esc(i.title)}</h4><p>${esc(i.desc)}</p>
        ${i.after ? `<div class="after">Do after <b>${weekOfTheme(i.after) ? "W" + weekOfTheme(i.after) + " · " : ""}${esc(i.after)}</b></div>` : ""}
        ${i.learn?.length ? `<div><div class="lbl-s">Learn first</div><ul>${i.learn.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
        <details><summary>Build steps (${i.steps.length})</summary><ol>${i.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></details>
        <div class="foot">${i.tid && S.tasks.some((t) => t.id === i.tid) ? `<button class="btn sm" data-act="edit" data-id="${i.tid}">Open task</button>` : `<button class="btn sm pri" data-act="startIdea" data-id="${i.id}">Start</button>`}
          <select data-idea-status="${i.id}" class="small">${["idea", "building", "shipped"].map((s) => `<option ${s === i.status ? "selected" : ""}>${s}</option>`).join("")}</select>
          <span class="sp"></span><button class="icon" data-act="editIdea" data-id="${i.id}" title="Edit">✎</button></div>
      </div>`;
        })
        .join("") || '<div class="empty">No ideas yet.</div>'
    }</div>`;
      }

      const RD = () => S.rd || (S.rd = {});
      // Article takeaways keyed by URL ({ text, d }), like S.rd.
      const TK = () => S.takeaways || (S.takeaways = {});
      const notes = () => S.notes || (S.notes = []);
      const cards = () => S.cards || (S.cards = []);
      // Scratchpad pages: free notes on anything, kept apart from study notes.
      const scratch = () => S.scratch || (S.scratch = []);
      const scrCats = () => S.scrCats || (S.scrCats = []);
      const scrCatOf = (x) => scrCats().find((c) => c.id === x.cat);
      const scrCatOpts = (sel) =>
        `<option value="">No category</option>` +
        scrCats()
          .map(
            (c) =>
              `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)}</option>`,
          )
          .join("");
      // Category a new page gets: the one being filtered on, if any.
      const scrNewCat = () =>
        scrCats().some((c) => c.id === scrCat) ? scrCat : "";
      const decks = () => S.decks || (S.decks = []);
      const takeBox = (u, open) => {
        const text = TK()[u]?.text || "";
        return `<details class="take" ${open || text ? "open" : ""}><summary>What I got from this article</summary><textarea data-take="${esc(u)}" rows="4" placeholder="Key points in your own words…">${esc(text)}</textarea><div class="small muted">Saved automatically. All takeaways are on the Notes page. ${cardHint}</div>${articleCards(u)}</details>`;
      };
      // Card count for an article plus a button to attach a new card to it.
      const articleCards = (u) => {
        const n = cards().filter((c) => c.aurl === u).length;
        return `<div class="acts" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center"><button class="btn sm" data-act="newCard" data-u="${esc(u)}">+ Card</button>${n ? `<span class="small muted">${n} flashcard${n === 1 ? "" : "s"} from this article</span>` : ""}</div>`;
      };
      const lvBadge = (lv) => `<span class="k k-l${lv}">${LEVELS[lv]}</span>`;
      const readLink = (r) =>
        `<a href="${esc(safeUrl(r[1]))}" target="_blank" rel="noopener">${esc(r[0])}</a>`;
      const readMeta = (r) =>
        `<span>${esc(r[4])}</span><span>${esc(topicName(r[3]))}</span><span>${r[5]} min</span>`;
      // One article per calendar day: today's pick is stored with its date. A new day picks the next unread article that has not been featured yet.
      function pickFor(seq, k, force) {
        const st = k + "t",
          sh = k + "shown",
          t = today(),
          rd = RD();
        if (!force && S[st] && S[st].d === t) {
          const r = seq.find((x) => x[1] === S[st].u);
          if (r) return r;
        }
        if (!S[sh]) S[sh] = [];
        let r = seq.find((x) => !rd[x[1]] && !S[sh].includes(x[1]));
        if (!r) {
          S[sh] = [];
          r =
            seq.find((x) => !rd[x[1]] && x[1] !== (S[st] && S[st].u)) ||
            seq.find((x) => !rd[x[1]]);
        }
        if (!r) return null;
        S[sh].push(r[1]);
        S[st] = { d: t, u: r[1] };
        return r;
      }
      function readPanel(seq, k, title, emptyMsg) {
        if (!seq.length) return "";
        const before = JSON.stringify(S[k + "t"]),
          r = pickFor(seq, k),
          rd = RD();
        if (JSON.stringify(S[k + "t"]) !== before) save(false);
        const done = seq.filter((x) => rd[x[1]]).length;
        const head = `<div class="ph">${title} <span class="sp"></span><span class="small" style="text-transform:none;letter-spacing:0">${done}/${seq.length} read</span><button class="btn sm" data-act="rtab" data-v="${k === "x" ? "extra" : "main"}">List</button></div>`;
        if (!r)
          return `<div class="panel aod">${head}<div class="empty">${emptyMsg}</div></div>`;
        if (rd[r[1]])
          return `<div class="panel aod">${head}<div class="doneb">✓ Read ${rd[r[1]] === today() ? "today" : "on " + fmt(rd[r[1]])}</div><h4>${readLink(r)}</h4><div class="acts"><button class="btn sm" data-act="rnext" data-k="${k}">Read another</button><button class="btn sm" data-act="rundo" data-u="${esc(r[1])}">Undo</button></div>${takeBox(r[1], true)}</div>`;
        return `<div class="panel aod">${head}<div class="meta">${lvBadge(r[2])}${readMeta(r)}</div><h4>${readLink(r)}</h4><div class="nt">${esc(r[6] || "")}</div>
    <div class="acts"><a class="btn pri" href="${esc(safeUrl(r[1]))}" target="_blank" rel="noopener">Open article</a><button class="btn" data-act="rmark" data-u="${esc(r[1])}">Mark as read</button><button class="btn" data-act="rnext" data-k="${k}">Skip for now</button></div>${takeBox(r[1])}</div>`;
      }
      const articlePanel = () =>
        readPanel(
          SEQ,
          "r",
          "Article of the day",
          `You read all ${SEQ.length} articles.`,
        ) +
        readPanel(
          XSEQ,
          "x",
          "Additional reading",
          `You read all ${XSEQ.length} additional articles.`,
        );

      function readsView() {
        const rd = RD(),
          seq = rTab === "extra" ? XSEQ : SEQ,
          topics = rTab === "extra" ? EXTRA_TOPICS : TOPICS;
        const rows = seq
          .map((r, i) => [r, i + 1])
          .filter(
            ([r]) =>
              (!rLevel || r[2] === +rLevel) &&
              (!rTopic || r[3] === rTopic) &&
              (!rStat || (rStat === "read") === !!rd[r[1]]),
          );
        const lvl = [1, 2, 3]
          .map((lv) => {
            const a = seq.filter((r) => r[2] === lv),
              d = a.filter((r) => rd[r[1]]).length;
            return `<div>${lvBadge(lv)} <b>${d}/${a.length}</b>${bar(a.length ? d / a.length : 0)}</div>`;
          })
          .join("");
        const total = seq.filter((r) => rd[r[1]]).length;
        const tabs = [
          ["main", `Daily articles (${SEQ.length})`],
          ["extra", `Additional readings (${XSEQ.length})`],
        ];
        return `<div class="head"><h2>Reading list</h2><span class="sp"></span>
    <div class="sub">${rTab === "extra" ? "Extra deep-dives on logging, testing and data engineering. One shows on the Today page each day, below the main article." : `${SEQ.length} direct articles, easiest first with topics mixed. One a day on the Today page.`} ${total} of ${seq.length} read.</div></div>
    <div class="filters" style="margin-bottom:12px"><div class="chips">${tabs.map(([k, n]) => `<button data-act="rtab" data-v="${k}" class="${rTab === k ? "on" : ""}">${n}</button>`).join("")}</div></div>
    <div class="lvbars">${lvl}</div>
    <div class="filters" style="margin:14px 0">
      <div class="chips">${[
        ["", "All levels"],
        ["1", "Beginner"],
        ["2", "Intermediate"],
        ["3", "Advanced"],
      ]
        .map(
          ([k, n]) =>
            `<button data-act="rlvl" data-v="${k}" class="${rLevel === k ? "on" : ""}">${n}</button>`,
        )
        .join("")}</div>
      <select id="rtopic"><option value="">All topics</option>${Object.entries(
        topics,
      )
        .map(
          ([k, n]) =>
            `<option value="${k}" ${rTopic === k ? "selected" : ""}>${esc(n)} (${seq.filter((r) => r[3] === k).length})</option>`,
        )
        .join("")}</select>
      <select id="rstat">${[
        ["", "Read and unread"],
        ["unread", "Unread"],
        ["read", "Read"],
      ]
        .map(
          ([k, n]) =>
            `<option value="${k}" ${rStat === k ? "selected" : ""}>${n}</option>`,
        )
        .join("")}</select>
      <span class="small muted">${rows.length} shown</span></div>
    <div class="panel">${rows.map(([r, n]) => `<div class="rrow ${rd[r[1]] ? "rd" : ""}"><input type="checkbox" data-act="rtoggle" data-u="${esc(r[1])}" ${rd[r[1]] ? "checked" : ""}><span class="no">${n}</span><div class="t">${readLink(r)}<div class="m">${esc(r[6] || "")}</div><div class="m" style="display:flex;gap:10px;flex-wrap:wrap">${readMeta(r)}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">${lvBadge(r[2])}<button class="icon ${TK()[r[1]] ? "has" : ""}" data-act="take" data-u="${esc(r[1])}" title="What I got from this article">${svg("notes")}</button></div></div>`).join("") || '<div class="empty">Nothing matches.</div>'}</div>`;
      }

      const article = (u) =>
        SEQ.find((x) => x[1] === u) || XSEQ.find((x) => x[1] === u);
      const hit = (...s) =>
        !nQuery || s.join(" ").toLowerCase().includes(nQuery.toLowerCase());

      // Quick note popup (bottom-right button): saves a new Scratchpad page.
      function qnToggle(open = $("#qn").hidden) {
        $("#qn").hidden = !open;
        if (!open) return;
        const sel = $("#qnCat"),
          keep = scrCats().some((c) => c.id === sel.value)
            ? sel.value
            : scrNewCat();
        sel.innerHTML = scrCatOpts(keep);
        sel.hidden = !scrCats().length;
        $("#qnBody").focus();
      }
      function qnSave() {
        const ti = $("#qnTitle"),
          bo = $("#qnBody"),
          title = ti.value.trim(),
          body = bo.value.trim();
        if (!title && !body) return bo.focus();
        scratch().push({
          id: uid(),
          title: title || "Quick note · " + fmt(today()),
          body: bo.value,
          cat: $("#qnCat").value,
          upd: Date.now(),
        });
        ti.value = bo.value = "";
        save();
        render();
        $("#qnMsg").textContent = "Saved to Scratchpad ✓";
        setTimeout(() => {
          $("#qnMsg").textContent = "Ctrl+Enter to save · goes to Scratchpad";
          qnToggle(false);
        }, 700);
      }

      const SCR_COLORS = ["#7c9cff", "#34d399", "#fbbf24", "#f87171", "#a78bfa", "#22d3ee", "#fb923c", "#f472b6"];
      function addScrCat() {
        const inp = $("#scrNewCat"),
          name = inp.value.trim();
        if (!name) return inp.focus();
        const c = {
          id: uid(),
          name,
          color: SCR_COLORS[scrCats().length % SCR_COLORS.length],
        };
        scrCats().push(c);
        save();
        render();
        $("#scrNewCat").focus();
      }

      function scratchView() {
        const q = scrQuery.toLowerCase(),
          when = (u) =>
            new Date(u).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            });
        const cats = scrCats(),
          inCat = (x) =>
            !scrCat ||
            (scrCat === "none" ? !scrCatOf(x) : x.cat === scrCat);
        if (scrCat && scrCat !== "none" && !cats.some((c) => c.id === scrCat))
          scrCat = "";
        const count = (f) => scratch().filter(f).length;
        const chips = [
          ["", "All", "", scratch().length],
          ...cats.map((c) => [
            c.id,
            c.name,
            c.color,
            count((x) => x.cat === c.id),
          ]),
          ...(cats.length
            ? [["none", "No category", "", count((x) => !scrCatOf(x))]]
            : []),
        ]
          .map(
            ([v, n, col, k]) =>
              `<button data-act="scrCat" data-v="${v}" class="${scrCat === v ? "on" : ""}">${col ? `<span class="dot" style="--c:${col}"></span>` : ""}${esc(n)} <span class="muted">${k}</span></button>`,
          )
          .join("");
        const manage = scrManage
          ? `<div class="panel scr-cats"><div class="ph">Categories<span class="sp"></span><button class="btn sm" data-act="scrManage">Done</button></div>
      ${cats.map((c) => `<div class="row" data-cid="${c.id}"><input type="color" data-scrcat-f="color" value="${esc(c.color)}"><input class="grow" data-scrcat-f="name" value="${esc(c.name)}"><span class="small muted">${count((x) => x.cat === c.id)}</span><button class="icon" data-act="delScrCat" data-id="${c.id}" title="Delete category (pages keep their text)">✕</button></div>`).join("") || '<div class="small muted" style="margin-bottom:8px">No categories yet.</div>'}
      <div class="row"><input id="scrNewCat" class="grow" placeholder="New category, e.g. Work, Ideas, Personal"><button class="btn sm pri" data-act="addScrCat">Add</button></div></div>`
          : "";
        const list = scratch()
          .filter(
            (x) =>
              inCat(x) &&
              (!q ||
                (x.title + " " + x.body + " " + (scrCatOf(x)?.name || ""))
                  .toLowerCase()
                  .includes(q)),
          )
          .sort((a, b) => (b.upd || 0) - (a.upd || 0))
          .map(
            (x) => `<div class="panel" data-scr="${x.id}" ${scrCatOf(x) ? `style="border-left:3px solid ${scrCatOf(x).color}"` : ""}><div class="tmeta">${cats.length ? `<select class="scr-cat-sel" data-scr-f="cat" title="Category">${scrCatOpts(scrCatOf(x) ? x.cat : "")}</select>` : ""}${x.upd ? when(x.upd) : ""}<span class="sp"></span><button class="icon" data-act="delScr" data-id="${x.id}" title="Delete page">✕</button></div>
      <input class="scr-title" data-scr-f="title" value="${esc(x.title)}" placeholder="Heading">
      <textarea class="scr-body" data-scr-f="body" rows="8" placeholder="Write anything…">${esc(x.body)}</textarea></div>`,
          );
        return `<div class="head"><h2>Scratchpad</h2><span class="sp"></span><button class="btn" data-act="scrManage">Categories</button><button class="btn pri" data-act="newScr">+ Page</button>
    <div class="sub">Notes on anything, kept apart from your study notes. Give a page a heading and write under it; it saves as you type. Group pages with categories and filter by them.</div></div>
    ${manage}
    <div class="filters" style="margin-bottom:14px">${cats.length ? `<div class="chips scr-chips">${chips}</div>` : ""}<input id="scrsearch" class="nsearch" type="search" placeholder="Search" value="${esc(scrQuery)}"></div>
    <div class="nlist">${list.join("") || `<div class="panel empty">${q || scrCat ? "Nothing matches." : "No pages yet. Press + Page to start one."}</div>`}</div>`;
      }

      function notesView() {
        const takes = Object.entries(TK()).map(([u, v]) => ({
          u,
          ...v,
          r: article(u),
        }));
        const tabs = [
          ["notes", `My notes (${notes().length})`],
          ["takes", `Article takeaways (${takes.length})`],
        ];
        const list =
          nTab === "takes"
            ? takes
                .filter((x) => hit(x.r ? x.r[0] : x.u, x.text))
                .sort((a, b) => (b.d || "").localeCompare(a.d || ""))
                .map(
                  (x) => `<div class="panel"><div class="tmeta">${x.r ? `${lvBadge(x.r[2])}<span>${esc(topicName(x.r[3]))}</span> · ` : ""}${x.d ? fmt(x.d) : ""}<span class="sp"></span><button class="icon" data-act="take" data-u="${esc(x.u)}" title="Edit">✎</button></div>
        <h4><a href="${esc(safeUrl(x.u))}" target="_blank" rel="noopener">${esc(x.r ? x.r[0] : x.u)}</a></h4><div class="nbody">${esc(x.text)}</div>${articleCards(x.u)}</div>`,
                )
            : notes()
                .filter((n) => (!nProj || n.pid === nProj) && hit(n.title, n.body))
                .sort((a, b) => (b.upd || 0) - (a.upd || 0))
                .map((n) => {
                  const t = n.tid && S.tasks.find((x) => x.id === n.tid),
                    nc = cards().filter((c) => c.nid === n.id).length;
                  return `<div class="panel"><div class="tmeta">${n.pid ? `<span class="dot" style="--c:${proj(n.pid).color}"></span>${esc(proj(n.pid).name)} · ` : ""}${n.d ? fmt(n.d) : ""}${nc ? ` · ${nc} card${nc === 1 ? "" : "s"}` : ""}<span class="sp"></span><button class="icon" data-act="editNote" data-id="${n.id}" title="Edit">✎</button></div>
        <h4>${esc(n.title || "Untitled")}</h4>${t ? `<div class="small muted">Task: <span data-act="edit" data-id="${t.id}" style="color:var(--ac);cursor:pointer">${esc(t.title)}</span></div>` : ""}<div class="nbody">${esc(n.body)}</div></div>`;
                });
        return `<div class="head"><h2>Notes</h2><span class="sp"></span><button class="btn pri" data-act="newNote">+ Note</button>
    <div class="sub">Notes in your own words, and what you got from each article. The note icon on a task opens that task's note. In a note, a line like <b>question :: answer</b> becomes a flashcard.</div></div>
    <div class="filters" style="margin-bottom:14px"><div class="chips">${tabs.map(([k, n]) => `<button data-act="nTab" data-v="${k}" class="${nTab === k ? "on" : ""}">${n}</button>`).join("")}</div>
      ${nTab === "notes" ? `<select id="nflt"><option value="">All projects</option>${projOpts(nProj)}</select>` : ""}
      <input id="nsearch" class="nsearch" type="search" placeholder="Search" value="${esc(nQuery)}"></div>
    <div class="nlist">${list.join("") || `<div class="panel empty">${nQuery ? "Nothing matches." : nTab === "takes" ? "No takeaways yet. Write them under the Article of the day, or with the note icon in the Reading list." : "No notes yet."}</div>`}</div>`;
      }

      // Simplified SM-2: Again repeats the card this session; Good and Easy push it out by a growing interval (days).
      const nextIvl = (c, g) => {
        const e = c.ease || 2.5;
        if (g === "easy")
          return c.reps ? Math.max(Math.round(c.ivl * e * 1.3), c.ivl + 2) : 4;
        return !c.reps
          ? 1
          : c.reps === 1
            ? 3
            : Math.max(Math.round(c.ivl * e), c.ivl + 1);
      };
      function grade(c, g) {
        if (g === "again") {
          Object.assign(c, {
            reps: 0,
            ivl: 0,
            ease: Math.max(1.3, (c.ease || 2.5) - 0.2),
            due: today(),
          });
          revQ.push(revQ.shift());
        } else {
          const ivl = nextIvl(c, g);
          Object.assign(c, {
            ivl,
            reps: (c.reps || 0) + 1,
            ease: (c.ease || 2.5) + (g === "easy" ? 0.15 : 0),
            due: addDays(today(), ivl),
          });
          revQ.shift();
          revDone++;
        }
        revFlip = false;
      }
      const dueCards = () =>
        cards().filter((c) => (!cProj || c.pid === cProj) && c.due <= today());
      // Cards are grouped under a group the user made (c.gid), else under what they came from:
      // an article, a note, or (for cards made directly) their project.
      // `pre` attaches a card added from the group to the same parent.
      const cOpen = new Set();
      const deckGroup = (d) => ({
        k: "d:" + d.id,
        kind: "Group",
        title: d.name,
        color: "var(--wa)",
        did: d.id,
        pre: { gid: d.id },
      });
      const cardGroup = (c) => {
        const d = c.gid && decks().find((x) => x.id === c.gid);
        if (d) return deckGroup(d);
        if (c.aurl) {
          const r = article(c.aurl);
          return {
            k: "a:" + c.aurl,
            kind: "Article",
            title: r ? r[0] : c.aurl,
            color: "var(--ac)",
            url: c.aurl,
            pre: { u: c.aurl },
          };
        }
        const n = c.nid && notes().find((x) => x.id === c.nid);
        if (n)
          return {
            k: "n:" + n.id,
            kind: "Note",
            title: n.title || "Untitled",
            color: "var(--ok)",
            nid: n.id,
            pre: { nid: n.id, pid: n.pid || "" },
          };
        return {
          k: "p:" + (c.pid || ""),
          kind: "Project",
          title: c.pid ? proj(c.pid).name : "General",
          color: c.pid ? proj(c.pid).color : "var(--mu)",
          pre: { pid: c.pid || "" },
        };
      };

      function cardsView() {
        const all = cards().filter((c) => !cProj || c.pid === cProj),
          due = dueCards();
        if (revQ) revQ = revQ.filter((id) => cards().some((c) => c.id === id));
        const cur = revQ?.length && cards().find((c) => c.id === revQ[0]);
        let review;
        if (cur)
          review = `<div class="panel fc"><div class="small muted">${revQ.length} left · ${revDone} done${cur.pid ? " · " + esc(proj(cur.pid).name) : ""}</div>
      <div class="q" style="margin-top:14px">${esc(cur.front)}</div>
      ${
        revFlip
          ? `<div class="a">${esc(cur.back)}</div>${cardSrc(cur) ? `<div class="small muted" style="margin-top:10px">${cardSrc(cur)}</div>` : ""}<div class="acts"><button class="btn" data-act="grade" data-v="again">Again · now</button><button class="btn pri" data-act="grade" data-v="good">Good · ${nextIvl(cur, "good")}d</button><button class="btn" data-act="grade" data-v="easy">Easy · ${nextIvl(cur, "easy")}d</button></div>`
          : `<div class="acts"><button class="btn pri" data-act="flip">Show answer</button></div>`
      }
      <div class="small muted" style="margin-top:14px">Keys: Space shows the answer, then 1 Again, 2 Good, 3 Easy</div></div>`;
        else {
          const next = all.map((c) => c.due).sort()[0];
          review = `<div class="panel fc">${revQ ? `<div style="color:var(--ok);font-weight:600;margin-bottom:10px">Session done: ${revDone} card${revDone === 1 ? "" : "s"} reviewed.</div>` : ""}${
            due.length
              ? `<div class="q">${due.length} card${due.length === 1 ? "" : "s"} due</div><div class="acts"><button class="btn pri" data-act="review">Start review</button></div>`
              : `<div class="muted">${all.length ? `Nothing due. Next card is due ${fmt(next)}.` : "No cards yet. Add one with + Card, or write a line like question :: answer in a note."}</div>`
          }</div>`;
        }
        const groups = new Map();
        // Your own groups show even when empty, so cards can be added to them.
        if (!cProj)
          decks().forEach((d) => groups.set("d:" + d.id, { ...deckGroup(d), list: [] }));
        all.forEach((c) => {
          const g = cardGroup(c);
          if (!groups.has(g.k)) groups.set(g.k, { ...g, list: [] });
          groups.get(g.k).list.push(c);
        });
        const kinds = ["Group", "Article", "Note", "Project"];
        const rows = [...groups.values()]
          .map((g) => ({ ...g, due: g.list.filter((c) => c.due <= today()).length }))
          .sort(
            (a, b) =>
              (b.due > 0) - (a.due > 0) ||
              kinds.indexOf(a.kind) - kinds.indexOf(b.kind) ||
              a.title.localeCompare(b.title),
          )
          .map(
            (g) => `<details class="panel cgrp" data-g="${esc(g.k)}" ${cOpen.has(g.k) ? "open" : ""}><summary><span class="badge" style="--t:${g.color}">${g.kind}</span><b class="gt">${esc(g.title)}</b><span class="sp"></span><span class="small muted">${g.list.length} card${g.list.length === 1 ? "" : "s"}${g.due ? ` · ${g.due} due` : ""}</span>${g.due ? `<button class="btn sm pri" data-act="review" data-g="${esc(g.k)}">Review ${g.due}</button>` : ""}</summary>
      <div class="gacts">${g.url ? `<a href="${esc(safeUrl(g.url))}" target="_blank" rel="noopener">Open article</a>` : ""}${g.nid ? `<button class="btn sm" data-act="editNote" data-id="${g.nid}">Open note</button>` : ""}${g.did ? `<button class="btn sm" data-act="editDeck" data-id="${g.did}">Rename or delete</button>` : ""}<button class="btn sm" data-act="newCard" ${Object.entries(
              g.pre,
            )
              .map(([k, v]) => `data-${k}="${esc(v)}"`)
              .join(" ")}>+ Card</button></div>
      ${g.list
        .slice()
        .sort((a, b) => a.due.localeCompare(b.due))
        .map(
          (c) =>
            `<div class="crow"><div>${esc(c.front)}</div><div class="b">${esc(c.back)}</div><span class="small muted">${c.due <= today() ? "due" : fmt(c.due, { month: "short", day: "numeric" })}</span><button class="icon" data-act="editCard" data-id="${c.id}" title="Edit">✎</button></div>`,
        )
        .join("")}${g.list.length ? "" : '<div class="empty">No cards yet. Use + Card here, or pick this group when editing a card.</div>'}</details>`,
          )
          .join("");
        return `<div class="head"><h2>Flashcards</h2><span class="sp"></span><button class="btn" data-act="newDeck">+ Group</button><button class="btn pri" data-act="newCard">+ Card</button>
    <div class="sub">Review the cards due each day. Good and Easy push a card further out; Again shows it again in this session. In a note, a line like <b>question :: answer</b> becomes a card.</div></div>
    <div class="filters" style="margin-bottom:14px"><select id="cflt"><option value="">All projects</option>${projOpts(cProj)}</select><span class="small muted">${due.length} due · ${all.length} total</span></div>
    ${review}
    ${groups.size ? `<div class="ph">Card groups <span class="sp"></span><span class="small" style="text-transform:none;letter-spacing:0">${groups.size} group${groups.size === 1 ? "" : "s"}</span></div>${rows}` : ""}`;
      }

      function syncView() {
        const acts = (b) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${b}</div>`;
        const fileMsg =
          fileState === "on"
            ? "Every change is also written to the file you linked."
            : fileState === "needs"
              ? "Your save file is linked but paused. The browser needs one click to allow writing again."
              : "Keep a live copy of your data in a file on this computer (Chrome and Edge only).";
        return `<div class="head"><h2>Sync &amp; backup</h2>
    <div class="sub">${esc(statText())}</div></div>
    <div class="grid-today">
      ${
        sb
          ? `<div class="panel"><h3>Cloud sync</h3><p class="small muted">${
              cloudUser
                ? `Signed in as ${esc(cloudUser.email || "")}. Every change is saved to the cloud.`
                : "Sign in to keep your progress in the cloud and open it on any device."
            }</p>${acts(cloudUser ? '<button class="btn" data-act="signout">Sign out</button>' : '<button class="btn pri" data-act="cloud">Sign in</button>')}</div>`
          : ""
      }
      <div class="panel"><h3>Backup</h3><p class="small muted">Download all your data as a JSON file, or restore it from one.</p>
        ${acts('<button class="btn" data-act="export">Export</button><button class="btn" data-act="import">Import</button>')}</div>
      ${
        window.showSaveFilePicker
          ? `<div class="panel"><h3>Save to a file</h3><p class="small muted">${fileMsg}</p>${acts(
              fileState === "on"
                ? '<button class="btn" data-act="unlinkfile">Unlink file</button>'
                : `<button class="btn" data-act="linkfile">${fileState === "needs" ? "Reconnect file" : "Choose file"}</button>`,
            )}</div>`
          : ""
      }
    </div>${historyCard()}`;
      }

      // Snapshots written by the kanban_snapshot trigger. null = not loaded yet.
      let hist = null;
      async function loadHistory() {
        hist = "loading";
        const { data, error } = await sb
          .from("kanban_history")
          .select("id, created_at, tasks_done, log_days")
          .order("created_at", { ascending: false })
          .limit(50);
        hist = error ? { err: error.message } : data;
        if (view === "sync") render();
      }
      async function restoreSnapshot(id) {
        const { data, error } = await sb.from("kanban_history").select("data").eq("id", id).single();
        if (error) {
          hist = { err: error.message };
          return render();
        }
        cloudAdopt(data.data);
        // A changed restoredAt makes the trigger snapshot the current version, so a wrong restore can be undone.
        S.restoredAt = Date.now();
        save();
        render();
        setTimeout(() => {
          hist = null;
          if (view === "sync") render();
        }, 2500);
      }
      function historyCard() {
        if (!cloudUser) return "";
        if (hist === null) loadHistory();
        const rows =
          hist === null || hist === "loading"
            ? '<p class="small muted">Loading…</p>'
            : hist.err
              ? `<p class="small" style="color:var(--er)">Could not load history: ${esc(hist.err)}</p>`
              : !hist.length
                ? '<p class="small muted">No snapshots yet.</p>'
                : hist
                    .map(
                      (h) =>
                        `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--bd)"><span style="flex:1;min-width:140px">${esc(new Date(h.created_at).toLocaleString())}</span><span class="small muted">${h.tasks_done} tasks done · ${h.log_days} days logged</span><button class="btn sm" data-act="restore" data-hid="${h.id}">Restore</button></div>`,
                    )
                    .join("");
        return `<div class="panel" style="margin-top:14px"><h3>History</h3><p class="small muted">A copy of your data is saved automatically before it changes (at most every 10 minutes, the last 50 are kept). If your progress was overwritten, restore an earlier copy. Restoring first keeps a copy of what you have now.</p>${rows}</div>`;
      }

      function libraryView() {
        const tabs = [
          ["daily", "Daily reads"],
          ["weekly", "Weekly"],
          ["ref", "Reference"],
          ["plan", "From the plan"],
        ];
        let rows;
        if (libTab === "plan") {
          const m = new Map();
          S.tasks.forEach((t) =>
            t.links.forEach((l) => {
              if (libProj && t.pid !== libProj) return;
              const e = m.get(l.url) || { ...l, weeks: new Set(), pid: t.pid };
              if (t.cw) e.weeks.add(t.cw);
              m.set(l.url, e);
            }),
          );
          rows = [...m.values()]
            .sort((a, b) => Math.min(...a.weeks, 99) - Math.min(...b.weeks, 99))
            .map(
              (l) =>
                `<div class="lib-row"><span><span class="k k-${esc(l.kind)}">${esc(l.kind)}</span></span><div class="t"><a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a><div>${esc(proj(l.pid).name)}${l.weeks.size ? " · used in W" + [...l.weeks].join(", W") : ""}</div></div><span></span></div>`,
            );
        } else {
          rows = S.library
            .filter((l) => l.freq === libTab && (!libProj || l.pid === libProj))
            .map(
              (l) =>
                `<div class="lib-row"><span><span class="k k-${esc(l.kind)}">${esc(l.kind)}</span></span><div class="t"><a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.title)}</a><div>${l.pid ? esc(proj(l.pid).name) + (l.note ? " · " : "") : ""}${esc(l.note)}</div></div><button class="icon" data-act="editLib" data-id="${l.id}" title="Edit">✎</button></div>`,
            );
        }
        return `<div class="head"><h2>Library</h2><span class="sp"></span><button class="btn pri" data-act="newLib">+ Resource</button>
    <div class="sub">Websites to check daily and weekly, reference docs, and every article, video, paper and repo used in the plan.</div></div>
    <div class="filters" style="margin-bottom:14px"><div class="chips">${tabs.map(([k, n]) => `<button data-act="libTab" data-v="${k}" class="${libTab === k ? "on" : ""}">${n}</button>`).join("")}</div>
      <select id="lflt"><option value="">All projects</option>${S.projects.map((p) => `<option value="${p.id}" ${p.id === libProj ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></div>
    <div class="panel">${rows.join("") || '<div class="empty">Nothing here yet.</div>'}</div>`;
      }

      function learnView() {
        const N = CUR.length;
        const w = (learnW = Math.min(
          Math.max(learnW || weekAt(today()) || weekNo(today()), 1),
          N,
        ));
        const [pid, theme, goal] = CUR[w - 1],
          g = GUIDE[theme] || {},
          p = proj(pid);
        const wts = S.tasks
          .filter((t) => t.cw === w)
          .sort(
            (a, b) =>
              (a.date || "9").localeCompare(b.date || "9") || a.cd - b.cd,
          );
        const ds = wts.map((t) => t.date).filter(Boolean).sort();
        const groups = S.projects
          .map((pp) => {
            const list = CUR.map((c, i) => [c, i + 1]).filter(
              ([c]) => c[0] === pp.id,
            );
            return list.length
              ? `<optgroup label="${esc(pp.name)}">${list.map(([c, n]) => `<option value="${n}" ${n === w ? "selected" : ""}>W${n} · ${esc(c[1])}</option>`).join("")}</optgroup>`
              : "";
          })
          .join("");
        const range = ds.length
          ? `${fmt(ds[0], { month: "short", day: "numeric" })} – ${fmt(ds[ds.length - 1], { month: "short", day: "numeric" })}`
          : p.paused
            ? "Paused"
            : "Unscheduled";
        return `<div class="head"><h2>Study guide</h2><span class="sp"></span>
      <button class="btn" data-act="lprev" ${w <= 1 ? "disabled" : ""}>←</button><select id="lw">${groups}</select><button class="btn" data-act="lnext" ${w >= N ? "disabled" : ""}>→</button>
      <div class="sub">Read the key ideas first, do each day's task (open its step-by-step guide), then answer the self-check questions on Sunday without notes.</div></div>
    <details class="panel tips"><summary class="ph" style="margin:0;cursor:pointer">How to study from scratch</summary><ul>${TIPS.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>
    <div class="panel" style="border-top:3px solid ${p.color}">
      <div class="tmeta"><span class="dot" style="--c:${p.color}"></span>${esc(p.name)} · Week ${w} of ${N} · ${range}</div>
      <h1 style="margin:6px 0 2px;font-size:22px">${esc(theme)}</h1><div class="muted">${esc(goal)}</div>
      ${g.why ? `<div class="why"><b>Why this matters:</b> ${esc(g.why)}</div>` : ""}
    </div>
    ${g.learn ? `<div class="ph">Key ideas to understand this week</div><div class="concepts">${g.learn.map(([k, v]) => `<div class="concept"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>` : ""}
    <div class="ph">Day by day</div>
    ${wts.map((t) => `<div class="dayhdr">${t.date ? fmt(t.date) : p.paused ? "Paused" : "Unscheduled"}</div>${taskItem(t)}`).join("") || '<div class="panel empty">No tasks this week.</div>'}
    <div class="grid-today" style="margin-top:14px">
      ${g.check ? `<div class="panel"><h3>Check yourself (answer without notes)</h3><ol class="qlist">${g.check.map((q) => `<li>${esc(q)}</li>`).join("")}</ol></div>` : ""}
      ${g.done ? `<div class="panel"><h3>You're done with this week when</h3><ul class="qlist">${g.done.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></div>` : ""}
    </div>`;
      }

      /* ============================================================
   Interview prep: concepts, questions and a drill mode built from the CV.
   Content lives in prep-data.json, fetched after first render. Progress is kept in S.prep
   ({ [itemId]: { s: "known" | "review", t: date } }) so it syncs with the rest of the app.
   ============================================================ */
      let PREP = { concepts: [], questions: [] };
      let prepReady = false;
      fetch("prep-data.json")
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((d) => (PREP = d))
        .catch(() => {})
        .finally(() => {
          prepReady = true;
          render();
        });
      const PTRACKS = [
        ["oop", "OOP", "#7c9cff", "C#, TypeScript and C++ object-oriented design"],
        ["dotnet", ".NET & C#", "#a78bfa", "CLR, async, ASP.NET Core, EF Core"],
        ["sql", "SQL Server", "#22d3ee", "Indexes, stored procedures, pagination, transactions"],
        ["redis-ws", "Redis & WebSockets", "#f87171", "Caching, pub/sub, real-time updates"],
        ["node", "Node, TS & Mongo", "#34d399", "JavaScript core, event loop, Express, MongoDB"],
        ["react", "React & Next.js", "#38bdf8", "Hooks, rendering, state, Next.js"],
        ["platform", "APIs, Azure & Git", "#fbbf24", "REST, security, cloud, CI/CD, performance"],
        ["dsa", "DSA", "#fb923c", "Data structures and problem patterns"],
        ["sysdesign", "System design", "#f472b6", "Scaling, storage, case studies"],
        ["behavioral", "Resume & behavioral", "#94a3b8", "Walk through your CV and projects"],
      ];
      const PLVL = { 1: "Basic", 2: "Intermediate", 3: "Advanced" };
      const PLC = { 1: "var(--ok)", 2: "var(--wa)", 3: "var(--er)" };
      const prepMap = () => S.prep || (S.prep = {});
      const pTrackOf = (id) => PTRACKS.find((t) => t[0] === id);
      let pTrack = "",
        pTab = "questions",
        pLevel = 0,
        pTopic = "",
        pStat = "",
        pQuery = "",
        pDrill = null,
        pFlip = false;
      const pOpen = new Set();
      const pItems = () =>
        pTab === "concepts" ? PREP.concepts || [] : PREP.questions || [];
      function pFiltered(list = pItems()) {
        const q = pQuery.trim().toLowerCase(),
          pm = prepMap();
        return list.filter((x) => {
          if (pTrack && x.track !== pTrack) return false;
          if (pLevel && x.level !== pLevel) return false;
          if (pTopic && x.topic !== pTopic) return false;
          const s = pm[x.id]?.s || "";
          if (pStat === "new" ? s : pStat && s !== pStat) return false;
          if (q) {
            const hay = (
              (x.q || x.title) +
              " " +
              x.topic +
              " " +
              (x.tags || []).join(" ") +
              " " +
              (x.summary || "") +
              " " +
              (x.a || x.body || []).join(" ")
            ).toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
      }
      const pRich = (s) =>
        esc(s).replace(/`([^`\n]+)`/g, "<code>$1</code>");
      const pCode = (c) =>
        c && c.src
          ? `<div class="pcode"><span class="plang">${esc(c.lang || "")}</span><pre><code>${esc(c.src)}</code></pre></div>`
          : "";
      const pParas = (a) =>
        (a || []).map((p) => `<p>${pRich(p)}</p>`).join("");
      function pBody(x) {
        const isC = pTab === "concepts";
        if (isC)
          return `<div class="pbody"><p class="plead">${pRich(x.summary || "")}</p>${pParas(x.body)}
          ${x.points?.length ? `<div class="ph">Remember</div><ul class="qlist">${x.points.map((p) => `<li>${pRich(p)}</li>`).join("")}</ul>` : ""}
          ${pCode(x.code)}
          ${x.pitfalls?.length ? `<div class="ph">Interviewer traps</div><ul class="qlist">${x.pitfalls.map((p) => `<li>${pRich(p)}</li>`).join("")}</ul>` : ""}
          ${x.say ? `<div class="psay"><b>Say it in 30 seconds</b>${pRich(x.say)}</div>` : ""}</div>`;
        return `<div class="pbody">${pParas(x.a)}${pCode(x.code)}
          ${x.follow?.length ? `<div class="ph">Likely follow-ups</div><ul class="qlist">${x.follow.map((p) => `<li>${pRich(p)}</li>`).join("")}</ul>` : ""}</div>`;
      }
      function pActs(x) {
        const s = prepMap()[x.id]?.s || "";
        return `<div class="pacts"><button class="btn sm ${s === "known" ? "pri" : ""}" data-act="pmark" data-id="${esc(x.id)}" data-v="known">Got it</button>
          <button class="btn sm ${s === "review" ? "pri" : ""}" data-act="pmark" data-id="${esc(x.id)}" data-v="review">Review later</button>
          ${pTab === "questions" ? `<button class="btn sm" data-act="pcard" data-id="${esc(x.id)}">+ Flashcard</button>` : ""}</div>`;
      }
      function pRow(x) {
        const t = pTrackOf(x.track),
          s = prepMap()[x.id]?.s || "";
        return `<details class="panel prow" data-pid="${esc(x.id)}" ${pOpen.has(x.id) ? "open" : ""}>
          <summary><span class="pst ${s}" title="${s || "not started"}"></span><span class="ptitle">${esc(x.q || x.title)}</span>
          <span class="badge" style="--t:${PLC[x.level] || "var(--mu)"}">${PLVL[x.level] || ""}</span>
          <span class="badge" style="--t:${t ? t[2] : "var(--mu)"}">${esc(x.topic)}</span></summary>
          ${pOpen.has(x.id) ? pBody(x) + pActs(x) : ""}</details>`;
      }
      function pDrillView(all) {
        const pm = prepMap(),
          pool = pFiltered(PREP.questions || []).filter(
            (x) => pm[x.id]?.s !== "known",
          );
        let cur = pDrill && (PREP.questions || []).find((x) => x.id === pDrill);
        if (!cur || !pool.some((x) => x.id === cur.id))
          cur = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
        pDrill = cur ? cur.id : null;
        if (!cur)
          return `<div class="panel fc"><div class="q">Nothing left to drill here</div><div class="muted" style="margin-top:8px">Every question in this filter is marked Got it. Clear a filter or reset progress for the track.</div></div>`;
        return `<div class="panel fc"><div class="small muted">${pool.length} to go in this filter · ${esc(cur.topic)} · ${PLVL[cur.level] || ""}</div>
          <div class="q" style="margin-top:14px">${pRich(cur.q)}</div>
          ${
            pFlip
              ? `<div class="a pbody" style="text-align:left">${pParas(cur.a)}${pCode(cur.code)}</div>
                 <div class="acts"><button class="btn" data-act="pgrade" data-v="review">Review later</button><button class="btn pri" data-act="pgrade" data-v="known">Got it</button></div>`
              : `<div class="acts"><button class="btn pri" data-act="pflip">Show answer</button><button class="btn" data-act="pskip">Skip</button></div>`
          }
          <div class="small muted" style="margin-top:14px">Say your answer out loud first, then reveal. Keys: Space shows the answer, then 1 Review later, 2 Got it</div></div>`;
      }
      function prepView() {
        if (!prepReady) return `<div class="small muted">Loading interview prep…</div>`;
        const pm = prepMap(),
          Q = PREP.questions || [],
          C = PREP.concepts || [],
          all = [...Q, ...C],
          done = all.filter((x) => pm[x.id]?.s === "known").length;
        const trackCards = PTRACKS.map(([id, name, color, desc]) => {
          const its = all.filter((x) => x.track === id);
          if (!its.length) return "";
          const k = its.filter((x) => pm[x.id]?.s === "known").length;
          return `<button class="ptrack ${pTrack === id ? "on" : ""}" style="--c:${color}" data-act="ptrack" data-v="${id}"><b>${esc(name)}</b><span>${esc(desc)}</span>
            <i><u style="width:${Math.round((k / its.length) * 100)}%"></u></i><em>${k} / ${its.length} done</em></button>`;
        }).join("");
        const tabs = [
          ["questions", `Questions (${pFiltered(Q).length})`],
          ["concepts", `Concepts (${pFiltered(C).length})`],
          ["drill", "Drill"],
        ];
        const pool = (pTab === "concepts" ? C : Q).filter(
          (x) => !pTrack || x.track === pTrack,
        );
        const topics = [...new Set(pool.map((x) => x.topic))].sort();
        if (pTopic && !topics.includes(pTopic)) pTopic = "";
        const list = pTab === "drill" ? [] : pFiltered();
        const LIM = 80;
        const shown = list.slice(0, LIM);
        return `<div class="head"><h2>Interview prep</h2><span class="sp"></span><span class="small muted">${done} of ${all.length} marked Got it</span>
          <div class="sub">Built from your CV: C#/.NET, SQL Server, Redis, WebSockets, Node/TypeScript, React, MongoDB, APIs, Azure, DSA, system design, plus OOP in depth. Open a question, answer it out loud, then check.</div></div>
          <div class="ptracks">${trackCards}</div>
          <div class="filters" style="margin-bottom:14px"><div class="chips">${tabs.map(([k, n]) => `<button data-act="ptab" data-v="${k}" class="${pTab === k ? "on" : ""}">${n}</button>`).join("")}</div>
            <div class="chips">${[[0, "All levels"], [1, "Basic"], [2, "Intermediate"], [3, "Advanced"]].map(([k, n]) => `<button data-act="plevel" data-v="${k}" class="${pLevel === k ? "on" : ""}">${n}</button>`).join("")}</div>
            <select id="ptopic"><option value="">All topics</option>${topics.map((t) => `<option ${t === pTopic ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
            <select id="pstat"><option value="">Any status</option><option value="new" ${pStat === "new" ? "selected" : ""}>Not started</option><option value="review" ${pStat === "review" ? "selected" : ""}>Review later</option><option value="known" ${pStat === "known" ? "selected" : ""}>Got it</option></select>
            <input id="psearch" type="search" placeholder="Search questions, topics, tags" value="${esc(pQuery)}" style="min-width:200px;flex:1">
          </div>
          ${
            pTab === "drill"
              ? pDrillView()
              : `<div class="small muted" style="margin-bottom:8px">${list.length} item${list.length === 1 ? "" : "s"}${list.length > LIM ? ` (showing the first ${LIM}, narrow the filters to see the rest)` : ""}</div>
                 ${shown.map(pRow).join("") || '<div class="panel empty">Nothing matches these filters.</div>'}`
          }`;
      }
      function pCardFor(x) {
        const t = pTrackOf(x.track),
          name = "Prep: " + (t ? t[1] : x.track);
        let d = decks().find((z) => z.name === name);
        if (!d) {
          d = { id: uid(), name };
          decks().push(d);
        }
        if (cards().some((c) => c.gid === d.id && c.front === x.q)) return false;
        const back = (x.a || []).slice(0, 2).join("\n\n");
        cards().push(newCard({ front: x.q, back, gid: d.id }));
        return true;
      }

      function render() {
        const items = [
          ["today", "Today"],
          ["scratch", "Scratchpad"],
          ["learn", "Study guide"],
          ["board", "Board"],
          ["plan", "Plan"],
          ["ideas", "Ideas"],
          ["reads", "Reading list"],
          ["notes", "Notes"],
          ["cards", "Flashcards"],
          ["prep", "Interview prep"],
          ["library", "Library"],
          ["sync", "Sync"],
        ];
        $("#nav").innerHTML = items
          .map(
            ([k, n]) =>
              `<button data-act="view" data-v="${k}" class="${view === k ? "on" : ""}">${svg(k)}<span>${n}</span></button>`,
          )
          .join("");
        $("#stats").innerHTML =
          `<div class="stat"><b>${streak()}</b><span>day streak</span></div><div class="stat"><b>${pct(avg(S.tasks))}</b><span>plan done</span></div>`;
        const fb = $("#filebtn"),
          ss = $("#savestat");
        if (fb) {
          fb.hidden = !window.showSaveFilePicker;
          fb.textContent =
            fileState === "on"
              ? "Unlink file"
              : fileState === "needs"
                ? "Reconnect file"
                : "Save to file";
          fb.dataset.act = fileState === "on" ? "unlinkfile" : "linkfile";
        }
        if (ss) ss.textContent = statText();
        const cb = $("#cloudbtn");
        if (cb) {
          cb.hidden = !sb;
          cb.textContent = cloudUser ? "Cloud: on" : "Sign in to sync";
        }
        $("#app").innerHTML =
          saveBanner() +
          {
            today: todayView,
            learn: learnView,
            board: boardView,
            plan: planView,
            ideas: ideasView,
            reads: readsView,
            notes: notesView,
            scratch: scratchView,
            cards: cardsView,
            prep: prepView,
            library: libraryView,
            sync: syncView,
          }[view]();
      }

      /* ============================================================
   Dialogs
   ============================================================ */
      const dlg = $("#dlg");
      const subRow = (s) =>
        `<div class="row" data-sid="${s.id || ""}"><input type="checkbox" ${s.done ? "checked" : ""}><input class="grow" value="${esc(s.text || "")}" placeholder="Subtask"><button type="button" class="icon" data-act="rm">✕</button></div>`;
      const linkRow = (l) =>
        `<div class="row"><input class="lbl" value="${esc(l.label || "")}" placeholder="Label"><input class="grow" value="${esc(l.url || "")}" placeholder="https://…"><select>${KINDS.map((k) => `<option ${k === l.kind ? "selected" : ""}>${k}</option>`).join("")}</select><button type="button" class="icon" data-act="rm">✕</button></div>`;
      const projOpts = (sel) =>
        S.projects
          .map(
            (p) =>
              `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(p.name)}</option>`,
          )
          .join("");
      const dfoot = (del) =>
        `<div class="dfoot"><button class="btn pri" type="submit">Save</button><button type="button" class="btn" data-act="close">Cancel</button><span class="sp"></span>${del ? `<button type="button" class="btn danger" data-act="${del}">Delete</button>` : ""}</div>`;

      function openTask(id, pre = {}) {
        if (!S.projects.length) return openProject();
        const t = id
          ? S.tasks.find((x) => x.id === id)
          : {
              title: "",
              pid: pre.pid || bFilter || S.projects[0].id,
              status: pre.status || "todo",
              type: "study",
              date: pre.date || "",
              mins: 60,
              notes: "",
              subs: [],
              links: [],
            };
        dlg.innerHTML = `<form data-kind="task" data-id="${id || ""}"><h3>${id ? "Edit task" : "New task"}</h3>
    <label class="f">Title</label><input name="title" value="${esc(t.title)}" required>
    <div class="three">
      <div><label class="f">Project</label><select name="pid">${projOpts(t.pid)}</select></div>
      <div><label class="f">Type</label><select name="type">${Object.entries(
        TYPES,
      )
        .map(
          ([k, v]) =>
            `<option value="${k}" ${k === t.type ? "selected" : ""}>${v.n}</option>`,
        )
        .join("")}</select></div>
      <div><label class="f">Status</label><select name="status">${COLS.map((c) => `<option value="${c.k}" ${c.k === t.status ? "selected" : ""}>${c.n}</option>`).join("")}</select></div>
      <div><label class="f">Day</label><input type="date" name="date" value="${t.date || ""}"></div>
      <div><label class="f">Minutes</label><input type="number" name="mins" min="0" step="5" value="${t.mins || 0}"></div>
    </div>
    <label class="f">Subtasks</label><div id="subs">${t.subs.map(subRow).join("")}</div><button type="button" class="btn sm" data-act="addsub">+ Subtask</button>
    <label class="f">Resources: articles, videos, websites</label><div id="lnks">${t.links.map(linkRow).join("")}</div><button type="button" class="btn sm" data-act="addlink">+ Resource</button>
    <label class="f">Notes / expected output</label><textarea name="notes" rows="3">${esc(t.notes)}</textarea>
    ${dfoot(id && "del")}</form>`;
        dlg.showModal();
      }

      function openProject(id) {
        const p = id ? proj(id) : { name: "", color: "#7c9cff", weeks: "" };
        dlg.innerHTML = `<form data-kind="proj" data-id="${id || ""}"><h3>${id ? "Edit project" : "New project"}</h3>
    <label class="f">Name</label><input name="name" value="${esc(p.name)}" required>
    <div class="two"><div><label class="f">Label (e.g. weeks)</label><input name="weeks" value="${esc(p.weeks || "")}"></div><div><label class="f">Color</label><input type="color" name="color" value="${p.color}"></div></div>
    ${dfoot(id && "delp")}</form>`;
        dlg.showModal();
      }

      function openHabits() {
        dlg.innerHTML = `<form data-kind="habits"><h3>Daily routine</h3><p class="small muted">Small things you do every day. They count toward each day's progress.</p>
    <div id="hab">${S.habits.map((h) => `<div class="row" data-hid="${h.id}"><input class="grow" value="${esc(h.text)}"><input type="number" value="${h.mins}" min="0" style="width:80px"><button type="button" class="icon" data-act="rm">✕</button></div>`).join("")}</div>
    <button type="button" class="btn sm" data-act="addhab">+ Item</button>${dfoot()}</form>`;
        dlg.showModal();
      }

      function openIdea(id) {
        const i = id
          ? S.ideas.find((x) => x.id === id)
          : {
              pid: ideaProj || S.projects[0]?.id,
              title: "",
              level: 2,
              desc: "",
              steps: [],
            };
        dlg.innerHTML = `<form data-kind="idea" data-id="${id || ""}"><h3>${id ? "Edit idea" : "New idea"}</h3>
    <label class="f">Title</label><input name="title" value="${esc(i.title)}" required>
    <div class="two"><div><label class="f">Project</label><select name="pid">${projOpts(i.pid)}</select></div>
    <div><label class="f">Difficulty</label><select name="level">${[1, 2, 3].map((n) => `<option value="${n}" ${n == i.level ? "selected" : ""}>${["", "Starter", "Medium", "Hard"][n]}</option>`).join("")}</select></div></div>
    <label class="f">Description</label><textarea name="desc" rows="2">${esc(i.desc)}</textarea>
    <label class="f">Steps (one per line)</label><textarea name="steps" rows="5">${esc(i.steps.join("\n"))}</textarea>
    ${dfoot(id && "delIdea")}</form>`;
        dlg.showModal();
      }

      function openLib(id) {
        const l = id
          ? S.library.find((x) => x.id === id)
          : {
              title: "",
              url: "",
              kind: "site",
              freq: libTab === "plan" ? "daily" : libTab,
              pid: libProj,
              note: "",
            };
        dlg.innerHTML = `<form data-kind="lib" data-id="${id || ""}"><h3>${id ? "Edit resource" : "New resource"}</h3>
    <label class="f">Title</label><input name="title" value="${esc(l.title)}" required>
    <label class="f">URL</label><input name="url" value="${esc(l.url)}" placeholder="https://…" required>
    <div class="three"><div><label class="f">Kind</label><select name="kind">${KINDS.map((k) => `<option ${k === l.kind ? "selected" : ""}>${k}</option>`).join("")}</select></div>
    <div><label class="f">How often</label><select name="freq">${[
      ["daily", "Daily"],
      ["weekly", "Weekly"],
      ["ref", "Reference"],
    ]
      .map(
        ([k, n]) =>
          `<option value="${k}" ${k === l.freq ? "selected" : ""}>${n}</option>`,
      )
      .join("")}</select></div>
    <div><label class="f">Project</label><select name="pid"><option value="">General</option>${projOpts(l.pid)}</select></div></div>
    <label class="f">Note</label><input name="note" value="${esc(l.note)}">
    ${dfoot(id && "delLib")}</form>`;
        dlg.showModal();
      }

      function openNote(id, pre = {}) {
        const n = id
          ? notes().find((x) => x.id === id)
          : {
              title: pre.title || "",
              body: "",
              pid: pre.pid ?? nProj,
              tid: pre.tid || "",
            };
        const t = n.tid && S.tasks.find((x) => x.id === n.tid);
        dlg.innerHTML = `<form data-kind="note" data-id="${id || ""}" data-tid="${esc(n.tid || "")}"><h3>${id ? "Edit note" : "New note"}</h3>
    ${t ? `<div class="small muted">For task: ${esc(t.title)}</div>` : ""}
    <label class="f">Title</label><input name="title" value="${esc(n.title)}">
    <label class="f">Project</label><select name="pid"><option value="">General</option>${projOpts(n.pid)}</select>
    <label class="f">Note</label><textarea name="body" rows="14" placeholder="Write it in your own words…">${esc(n.body)}</textarea>
    <div class="small muted" style="margin-top:6px">A line like <b>What is a system call? :: A program asking the kernel to do something</b> becomes a flashcard when you save.</div>
    ${dfoot(id && "delNote")}</form>`;
        dlg.showModal();
      }

      const newCard = (o) => ({
        id: uid(),
        front: "",
        back: "",
        pid: "",
        nid: "",
        due: today(),
        ivl: 0,
        ease: 2.5,
        reps: 0,
        ...o,
      });
      // Lines written as "question :: answer" become cards attached to their source ({ nid } for a note, { aurl } for an article).
      // A card is matched to its line by the question, so editing the answer updates it.
      function cardsFromText(text, src, pid = "") {
        const [k, v] = Object.entries(src)[0];
        text.split("\n").forEach((line) => {
          const i = line.indexOf("::");
          if (i < 0) return;
          const front = line
              .slice(0, i)
              .replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "")
              .trim(),
            back = line.slice(i + 2).trim();
          if (!front || !back) return;
          const c = cards().find((x) => x[k] === v && x.front === front);
          if (c) Object.assign(c, { back, pid });
          else cards().push(newCard({ front, back, pid, ...src }));
        });
      }
      const cardSrc = (c) => {
        const n = c.nid && notes().find((x) => x.id === c.nid),
          r = c.aurl && article(c.aurl);
        return n
          ? `From note: ${esc(n.title || "Untitled")}`
          : c.aurl
            ? `From article: <a href="${esc(safeUrl(c.aurl))}" target="_blank" rel="noopener">${esc(r ? r[0] : c.aurl)}</a>`
            : "";
      };
      const cardHint =
        'A line like <b>question :: answer</b> becomes a flashcard attached to this article.';

      function openCard(id, pre = {}) {
        const c = id
          ? cards().find((x) => x.id === id)
          : {
              front: "",
              back: "",
              pid: pre.pid ?? (pre.aurl ? "" : cProj),
              aurl: pre.aurl || "",
              nid: pre.nid || "",
              gid: pre.gid || "",
            };
        const src = cardSrc(c);
        dlg.innerHTML = `<form data-kind="card" data-id="${id || ""}" data-aurl="${esc(c.aurl || "")}" data-nid="${esc(c.nid || "")}"><h3>${id ? "Edit card" : "New card"}</h3>
    ${src ? `<div class="small muted">${src}</div>` : ""}
    <label class="f">Front (question)</label><textarea name="front" rows="2" required>${esc(c.front)}</textarea>
    <label class="f">Back (answer)</label><textarea name="back" rows="4" required>${esc(c.back)}</textarea>
    <div class="two"><div><label class="f">Project</label><select name="pid"><option value="">General</option>${projOpts(c.pid)}</select></div>
    <div><label class="f">Group</label><select name="gid"><option value="">By source (article, note or project)</option>${decks()
      .map(
        (d) =>
          `<option value="${d.id}" ${d.id === c.gid ? "selected" : ""}>${esc(d.name)}</option>`,
      )
      .join("")}</select></div></div>
    ${id ? `<div class="small muted" style="margin-top:8px">Next review: ${fmt(c.due)}</div>` : ""}
    ${dfoot(id && "delCard")}</form>`;
        dlg.showModal();
      }

      function openDeck(id) {
        const d = id ? decks().find((x) => x.id === id) : { name: "" };
        dlg.innerHTML = `<form data-kind="deck" data-id="${id || ""}"><h3>${id ? "Edit group" : "New group"}</h3>
    <label class="f">Name</label><input name="name" value="${esc(d.name)}" required placeholder="e.g. Networking terms">
    <div class="small muted" style="margin-top:6px">Put a card in this group with + Card inside the group, or with the Group field when editing a card.${id ? " Deleting the group keeps its cards: they go back under their article, note or project." : ""}</div>
    ${dfoot(id && "delDeck")}</form>`;
        dlg.showModal();
      }

      function openTake(u) {
        const r = article(u);
        dlg.innerHTML = `<form data-kind="take" data-id="${esc(u)}"><h3>What I got from this article</h3>
    <div><a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(r ? r[0] : u)}</a></div>
    <label class="f">Takeaways</label><textarea name="text" rows="10" placeholder="Key points in your own words…">${esc(TK()[u]?.text || "")}</textarea>
    <div class="small muted" style="margin-top:6px">${cardHint}</div>
    ${dfoot()}</form>`;
        dlg.showModal();
      }

      dlg.addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target,
          fd = new FormData(f),
          id = f.dataset.id,
          kind = f.dataset.kind;
        if (kind === "cloud") {
          // On success onAuthStateChange (SIGNED_IN) starts the sync.
          sb.auth
            .signInWithPassword({
              email: fd.get("email").trim(),
              password: fd.get("password"),
            })
            .then(({ error }) => {
              if (error) $("#cloudmsg").textContent = error.message;
              else dlg.close();
            });
          return;
        }
        if (kind === "task") {
          const subs = [...f.querySelectorAll("#subs .row")]
            .map((r) => ({
              id: r.dataset.sid || uid(),
              done: r.children[0].checked,
              text: r.children[1].value.trim(),
            }))
            .filter((s) => s.text);
          const links = [...f.querySelectorAll("#lnks .row")]
            .map((r) => ({
              label: r.children[0].value.trim(),
              url: r.children[1].value.trim(),
              kind: r.children[2].value,
            }))
            .filter((l) => l.url);
          const t = id ? S.tasks.find((x) => x.id === id) : { id: uid() };
          Object.assign(t, {
            title: fd.get("title").trim(),
            pid: fd.get("pid"),
            type: fd.get("type"),
            status: fd.get("status"),
            date: fd.get("date"),
            mins: +fd.get("mins") || 0,
            notes: fd.get("notes"),
            subs,
            links,
          });
          if (t.status === "done") t.subs.forEach((s) => (s.done = true));
          if (!id) S.tasks.push(t);
        } else if (kind === "proj") {
          const p = id ? S.projects.find((x) => x.id === id) : { id: uid() };
          Object.assign(p, {
            name: fd.get("name").trim(),
            weeks: fd.get("weeks"),
            color: fd.get("color"),
          });
          if (!id) S.projects.push(p);
        } else if (kind === "habits") {
          S.habits = [...f.querySelectorAll("#hab .row")]
            .map((r) => ({
              id: r.dataset.hid || uid(),
              text: r.children[0].value.trim(),
              mins: +r.children[1].value || 0,
            }))
            .filter((h) => h.text);
        } else if (kind === "idea") {
          const i = id
            ? S.ideas.find((x) => x.id === id)
            : { id: uid(), status: "idea", tid: "" };
          Object.assign(i, {
            title: fd.get("title").trim(),
            pid: fd.get("pid"),
            level: +fd.get("level"),
            desc: fd.get("desc"),
            steps: fd
              .get("steps")
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          });
          if (!id) S.ideas.push(i);
        } else if (kind === "lib") {
          const l = id ? S.library.find((x) => x.id === id) : { id: uid() };
          Object.assign(l, {
            title: fd.get("title").trim(),
            url: fd.get("url").trim(),
            kind: fd.get("kind"),
            freq: fd.get("freq"),
            pid: fd.get("pid"),
            note: fd.get("note"),
          });
          if (!id) S.library.push(l);
        } else if (kind === "note") {
          const title = fd.get("title").trim(),
            body = fd.get("body");
          if (!id && !title && !body.trim()) return dlg.close();
          const n = id
            ? notes().find((x) => x.id === id)
            : { id: uid(), tid: f.dataset.tid || "" };
          Object.assign(n, {
            title,
            body,
            pid: fd.get("pid"),
            d: today(),
            upd: Date.now(),
          });
          if (!id) notes().push(n);
          cardsFromText(n.body, { nid: n.id }, n.pid);
        } else if (kind === "card") {
          const c = id
            ? cards().find((x) => x.id === id)
            : newCard({ aurl: f.dataset.aurl || "", nid: f.dataset.nid || "" });
          Object.assign(c, {
            front: fd.get("front").trim(),
            back: fd.get("back").trim(),
            pid: fd.get("pid"),
            gid: fd.get("gid"),
          });
          if (!id) cards().push(c);
        } else if (kind === "deck") {
          const d = id ? decks().find((x) => x.id === id) : { id: uid() };
          d.name = fd.get("name").trim();
          if (!id) {
            decks().push(d);
            cOpen.add("d:" + d.id);
          }
        } else if (kind === "take") {
          const text = fd.get("text");
          cardsFromText(text, { aurl: id });
          if (text.trim()) TK()[id] = { text, d: today() };
          else delete TK()[id];
        }
        save();
        dlg.close();
        render();
      });

      /* ============================================================
   Events
   ============================================================ */
      function confirmTwice(el) {
        if (el.dataset.sure) return true;
        el.dataset.sure = 1;
        el.textContent = "Click again to confirm";
        return false;
      }

      document.addEventListener("click", (e) => {
        const el = e.target.closest("[data-act]");
        if (!el) return;
        // A button inside a <summary> should not also open/close its group.
        if (el.closest("summary")) e.preventDefault();
        const a = el.dataset.act,
          id = el.dataset.id,
          task = id && S.tasks.find((t) => t.id === id);
        const fid = el.closest("form")?.dataset.id;
        switch (a) {
          case "view":
            view = el.dataset.v;
            hist = null;
            revQ = null;
            window.scrollTo(0, 0);
            break;
          case "taskNote": {
            const n = notes().find((x) => x.tid === id);
            return n
              ? openNote(n.id)
              : openNote(null, { title: task.title, pid: task.pid, tid: id });
          }
          case "newNote":
            return openNote();
          case "editNote":
            return openNote(id);
          case "delNote":
            if (!confirmTwice(el)) return;
            S.notes = notes().filter((n) => n.id !== fid);
            cards().forEach((c) => c.nid === fid && (c.nid = ""));
            dlg.close();
            break;
          case "newCard":
            return openCard(null, {
              aurl: el.dataset.u,
              nid: el.dataset.nid,
              pid: el.dataset.pid,
              gid: el.dataset.gid,
            });
          case "newDeck":
            return openDeck();
          case "editDeck":
            return openDeck(id);
          case "delDeck":
            if (!confirmTwice(el)) return;
            S.decks = decks().filter((d) => d.id !== fid);
            cards().forEach((c) => c.gid === fid && (c.gid = ""));
            dlg.close();
            break;
          case "editCard":
            return openCard(id);
          case "delCard":
            if (!confirmTwice(el)) return;
            S.cards = cards().filter((c) => c.id !== fid);
            dlg.close();
            break;
          case "take":
            return openTake(el.dataset.u);
          case "nTab":
            nTab = el.dataset.v;
            return render();
          case "review":
            if (el.dataset.all) cProj = "";
            revQ = dueCards()
              .filter((c) => !el.dataset.g || cardGroup(c).k === el.dataset.g)
              .sort((a, b) => a.due.localeCompare(b.due))
              .map((c) => c.id);
            revFlip = false;
            revDone = 0;
            view = "cards";
            window.scrollTo(0, 0);
            return render();
          case "flip":
            revFlip = true;
            return render();
          case "grade": {
            const c = revQ && cards().find((x) => x.id === revQ[0]);
            if (!c) return;
            grade(c, el.dataset.v);
            break;
          }
          case "restore":
            if (!confirmTwice(el)) return;
            restoreSnapshot(+el.dataset.hid);
            return;
          case "new":
            return openTask(null, {
              status: el.dataset.st,
              date: el.dataset.d,
              pid: el.dataset.pid,
            });
          case "edit":
            if (e.target.closest("input,a,select")) return;
            return openTask(id);
          case "newp":
            return openProject();
          case "editp":
            return openProject(id);
          case "editHabits":
            return openHabits();
          case "newIdea":
            return openIdea();
          case "editIdea":
            return openIdea(id);
          case "newLib":
            return openLib();
          case "editLib":
            return openLib(id);
          case "close":
            return dlg.close();
          case "rm":
            return el.closest(".row").remove();
          case "addsub":
            return $("#subs").insertAdjacentHTML("beforeend", subRow({}));
          case "addlink":
            return $("#lnks").insertAdjacentHTML(
              "beforeend",
              linkRow({ kind: "article" }),
            );
          case "addhab":
            return $("#hab").insertAdjacentHTML(
              "beforeend",
              `<div class="row"><input class="grow" placeholder="Routine item"><input type="number" value="10" min="0" style="width:80px"><button type="button" class="icon" data-act="rm">✕</button></div>`,
            );
          case "del":
            if (!confirmTwice(el)) return;
            S.tasks = S.tasks.filter((t) => t.id !== fid);
            dlg.close();
            break;
          case "delp":
            if (!confirmTwice(el)) return;
            S.projects = S.projects.filter((p) => p.id !== fid);
            S.tasks = S.tasks.filter((t) => t.pid !== fid);
            S.ideas = S.ideas.filter((i) => i.pid !== fid);
            if (bFilter === fid) bFilter = "";
            dlg.close();
            break;
          case "delIdea":
            if (!confirmTwice(el)) return;
            S.ideas = S.ideas.filter((i) => i.id !== fid);
            dlg.close();
            break;
          case "delLib":
            if (!confirmTwice(el)) return;
            S.library = S.library.filter((l) => l.id !== fid);
            dlg.close();
            break;
          case "tdone":
            task.status = task.status === "done" ? "todo" : "done";
            if (task.status === "done")
              task.subs.forEach((s) => (s.done = true));
            break;
          case "sdone": {
            const s = task.subs.find((x) => x.id === el.dataset.sid);
            s.done = !s.done;
            autoStatus(task);
            break;
          }
          case "habit": {
            const l = (S.log[day] = logOf(day));
            const i = l.indexOf(el.dataset.hid);
            i < 0 ? l.push(el.dataset.hid) : l.splice(i, 1);
            break;
          }
          case "goto":
            day = el.dataset.d;
            break;
          case "openday":
            day = el.dataset.d;
            view = "today";
            window.scrollTo(0, 0);
            break;
          case "guide":
            learnW = +el.dataset.w;
            view = "learn";
            window.scrollTo(0, 0);
            break;
          case "lprev":
            learnW--;
            window.scrollTo(0, 0);
            break;
          case "lnext":
            learnW++;
            window.scrollTo(0, 0);
            break;
          case "prev":
            day = addDays(day, -1);
            break;
          case "next":
            day = addDays(day, 1);
            break;
          case "todayb":
            day = today();
            break;
          case "sched":
            task.date = day;
            break;
          case "scope":
            bScope = el.dataset.v;
            break;
          case "ideaP":
            ideaProj = el.dataset.v;
            break;
          case "libTab":
            libTab = el.dataset.v;
            break;
          case "linkfile":
            linkFile();
            return;
          case "unlinkfile":
            unlinkFile();
            return;
          case "cloud":
            return openCloud();
          case "signout":
            dlg.close();
            sb.auth.signOut();
            return;
          case "rmark":
            RD()[el.dataset.u] = today();
            save();
            render();
            document
              .querySelector(`textarea[data-take="${CSS.escape(el.dataset.u)}"]`)
              ?.focus();
            return;
          case "rtoggle": {
            const rd = RD();
            if (rd[el.dataset.u]) delete rd[el.dataset.u];
            else {
              rd[el.dataset.u] = today();
              save();
              render();
              return openTake(el.dataset.u);
            }
            break;
          }
          case "rundo":
            delete RD()[el.dataset.u];
            break;
          case "rnext":
            pickFor(el.dataset.k === "x" ? XSEQ : SEQ, el.dataset.k, true);
            break;
          case "rtab":
            rTab = el.dataset.v;
            rLevel = rTopic = rStat = "";
            view = "reads";
            window.scrollTo(0, 0);
            break;
          case "rlvl":
            rLevel = el.dataset.v;
            break;
          case "startIdea": {
            const i = S.ideas.find((x) => x.id === id);
            const t = {
              id: uid(),
              pid: i.pid,
              title: "Project: " + i.title,
              type: "implement",
              status: "todo",
              date: "",
              mins: 240,
              notes:
                i.desc +
                (i.learn?.length ? "\nLearn first: " + i.learn.join("; ") : ""),
              subs: i.steps.map((text) => ({ id: uid(), text, done: false })),
              links: [],
            };
            S.tasks.push(t);
            i.tid = t.id;
            i.status = "building";
            save();
            render();
            return openTask(t.id);
          }
          case "restart": {
            const v = $("#startDate").value;
            if (!v) return;
            S.start = monday(v);
            S.tasks.forEach((t) => {
              if (t.cw) t.date = addDays(S.start, (t.cw - 1) * 7 + t.cd);
              else if (t.pdate) t.date = t.pdate;
              delete t.pdate;
            });
            S.projects.forEach((p) => delete p.paused);
            break;
          }
          case "qnOpen":
            return qnToggle();
          case "qnClose":
            return qnToggle(false);
          case "qnSave":
            return qnSave();
          case "pstart":
            startProject(id);
            break;
          case "ppause":
            pauseProject(id);
            break;
          case "newScr":
            scratch().push({
              id: uid(),
              title: "",
              body: "",
              cat: scrNewCat(),
              upd: Date.now(),
            });
            scrQuery = "";
            save();
            render();
            return $(".scr-title")?.focus();
          case "scrCat":
            scrCat = el.dataset.v;
            return render();
          case "scrManage":
            scrManage = !scrManage;
            render();
            return scrManage && $("#scrNewCat")?.focus();
          case "addScrCat":
            return addScrCat();
          case "delScrCat":
            if (!confirmTwice(el)) return;
            S.scrCats = scrCats().filter((c) => c.id !== id);
            scratch().forEach((x) => {
              if (x.cat === id) x.cat = "";
            });
            break;
          case "delScr":
            if (!confirmTwice(el)) return;
            S.scratch = scratch().filter((x) => x.id !== id);
            break;
          case "shift": {
            const n = parseInt($("#shiftN").value, 10);
            if (!n) return;
            S.tasks.forEach((t) => {
              if (t.date && t.status !== "done" && t.date >= today())
                t.date = addDays(t.date, n);
            });
            el.textContent = `Shifted ${n} days`;
            save();
            setTimeout(render, 900);
            return;
          }
          case "reset":
            if (!confirmTwice(el)) return;
            S = seed();
            day = today();
            break;
          case "export": {
            const l = document.createElement("a");
            l.href = URL.createObjectURL(
              new Blob([JSON.stringify(S, null, 2)], {
                type: "application/json",
              }),
            );
            l.download = `learning-kanban-${today()}.json`;
            l.click();
            return;
          }
          case "ptrack":
            pTrack = pTrack === el.dataset.v ? "" : el.dataset.v;
            pTopic = "";
            pDrill = null;
            pFlip = false;
            return render();
          case "ptab":
            pTab = el.dataset.v;
            pTopic = "";
            pDrill = null;
            pFlip = false;
            return render();
          case "plevel":
            pLevel = +el.dataset.v;
            pDrill = null;
            return render();
          case "pmark": {
            const pm = prepMap();
            if (pm[id]?.s === el.dataset.v) delete pm[id];
            else pm[id] = { s: el.dataset.v, t: today() };
            break;
          }
          case "pcard": {
            const x = (PREP.questions || []).find((z) => z.id === id);
            if (!x) return;
            const made = pCardFor(x);
            save();
            el.textContent = made ? "Added to flashcards" : "Already a flashcard";
            el.disabled = true;
            return;
          }
          case "pflip":
            pFlip = true;
            return render();
          case "pskip":
            pDrill = null;
            pFlip = false;
            return render();
          case "pgrade": {
            if (pDrill) prepMap()[pDrill] = { s: el.dataset.v, t: today() };
            pDrill = null;
            pFlip = false;
            break;
          }
          case "import":
            return $("#file").click();
          default:
            return;
        }
        save();
        render();
      });

      document.addEventListener("change", (e) => {
        const t = e.target;
        // Category edits redraw the page so chips, colors and filters update.
        if (t.dataset.scrcatF || t.dataset.scrF === "cat") {
          save();
          return render();
        }
        if (t.id === "bflt") {
          bFilter = t.value;
          render();
        } else if (t.id === "lflt") {
          libProj = t.value;
          render();
        } else if (t.dataset.take) {
          // Cards are made when the box loses focus, not per keystroke, so half-typed lines do not become cards.
          cardsFromText(t.value, { aurl: t.dataset.take });
          save();
          t.closest(".take").lastElementChild.outerHTML = articleCards(
            t.dataset.take,
          );
        } else if (t.id === "nflt") {
          nProj = t.value;
          render();
        } else if (t.id === "ptopic") {
          pTopic = t.value;
          render();
        } else if (t.id === "pstat") {
          pStat = t.value;
          pDrill = null;
          render();
        } else if (t.id === "cflt") {
          cProj = t.value;
          revQ = null;
          render();
        } else if (t.id === "rtopic") {
          rTopic = t.value;
          render();
        } else if (t.id === "rstat") {
          rStat = t.value;
          render();
        } else if (t.id === "dpick" && t.value) {
          day = t.value;
          render();
        } else if (t.id === "lw") {
          learnW = +t.value;
          render();
        } else if (t.dataset.ideaStatus) {
          const i = S.ideas.find((x) => x.id === t.dataset.ideaStatus);
          i.status = t.value;
          save();
          render();
        } else if (t.id === "file" && t.files[0]) {
          t.files[0].text().then((txt) => {
            try {
              const d = JSON.parse(txt);
              if (!Array.isArray(d.projects) || !Array.isArray(d.tasks))
                throw 0;
              const base = seed();
              d.tasks.forEach((x) => {
                x.subs = x.subs || [];
                x.links = x.links || [];
                x.pid = x.pid || x.projectId;
              });
              S =
                d.cv === CV
                  ? {
                      ...base,
                      ...d,
                      v: 2,
                      start: d.start || base.start,
                      habits: d.habits || base.habits,
                      log: d.log || {},
                      ideas: d.ideas || base.ideas,
                      library: d.library || base.library,
                    }
                  : migrate(d);
              save();
              render();
            } catch (_) {
              $("#app").insertAdjacentHTML(
                "afterbegin",
                '<div class="panel" style="color:var(--er)">Import failed: not a valid backup file.</div>',
              );
            }
            t.value = "";
          });
        }
      });

      // Takeaway boxes write into S as you type; the save itself is debounced.
      let takeTimer = 0,
        scrTimer = 0;
      document.addEventListener("input", (e) => {
        const t = e.target;
        if (t.id === "psearch") {
          pQuery = t.value;
          const pos = t.selectionStart;
          render();
          const s = $("#psearch");
          s.focus();
          s.setSelectionRange(pos, pos);
        } else if (t.id === "nsearch") {
          nQuery = t.value;
          const pos = t.selectionStart;
          render();
          const s = $("#nsearch");
          s.focus();
          s.setSelectionRange(pos, pos);
        } else if (t.id === "scrsearch") {
          scrQuery = t.value;
          const pos = t.selectionStart;
          render();
          const s = $("#scrsearch");
          s.focus();
          s.setSelectionRange(pos, pos);
        } else if (t.dataset.scrcatF) {
          const c = scrCats().find(
            (y) => y.id === t.closest("[data-cid]").dataset.cid,
          );
          if (c && (t.dataset.scrcatF !== "name" || t.value.trim()))
            c[t.dataset.scrcatF] = t.value;
          clearTimeout(scrTimer);
          scrTimer = setTimeout(() => {
            scrTimer = 0;
            save();
          }, 600);
        } else if (t.dataset.scrF) {
          const x = scratch().find(
            (y) => y.id === t.closest("[data-scr]").dataset.scr,
          );
          if (x) {
            x[t.dataset.scrF] = t.value;
            x.upd = Date.now();
          }
          clearTimeout(scrTimer);
          scrTimer = setTimeout(() => {
            scrTimer = 0;
            save();
          }, 600);
        } else if (t.dataset.take) {
          const u = t.dataset.take;
          if (t.value.trim()) TK()[u] = { text: t.value, d: today() };
          else delete TK()[u];
          clearTimeout(takeTimer);
          takeTimer = setTimeout(() => {
            takeTimer = 0;
            save();
          }, 600);
        }
      });
      window.addEventListener("pagehide", () => takeTimer && save());
      // Remember which card groups are open across re-renders ("toggle" does not bubble).
      document.addEventListener(
        "toggle",
        (e) => {
          const g = e.target.dataset?.g;
          if (g) e.target.open ? cOpen.add(g) : cOpen.delete(g);
        },
        true,
      );

      document.addEventListener("keydown", (e) => {
        if (e.target.id === "scrNewCat" && e.key === "Enter") {
          e.preventDefault();
          return addScrCat();
        }
        if (e.target.closest && e.target.closest("#qn")) {
          if (e.key === "Escape") qnToggle(false);
          else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            qnSave();
          }
          return;
        }
        if (
          view !== "cards" ||
          !revQ?.length ||
          dlg.open ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          e.target.closest("input,textarea,select,button")
        )
          return;
        const c = cards().find((x) => x.id === revQ[0]);
        if (!c) return;
        if (!revFlip && (e.key === " " || e.key === "Enter")) {
          e.preventDefault();
          revFlip = true;
          render();
        } else if (revFlip && ["1", "2", "3"].includes(e.key)) {
          grade(c, ["again", "good", "easy"][e.key - 1]);
          save();
          render();
        }
      });

      document.addEventListener(
        "toggle",
        (e) => {
          const d = e.target;
          if (!d.matches || !d.matches("details.prow")) return;
          const id = d.dataset.pid,
            x = pItems().find((i) => i.id === id);
          if (d.open) {
            pOpen.add(id);
            if (x && !d.querySelector(".pbody"))
              d.insertAdjacentHTML("beforeend", pBody(x) + pActs(x));
          } else {
            pOpen.delete(id);
            d.querySelectorAll(".pbody,.pacts").forEach((n) => n.remove());
          }
        },
        true,
      );
      document.addEventListener("keydown", (e) => {
        if (view !== "prep" || pTab !== "drill" || !pDrill) return;
        if (e.target.closest("input,textarea,select") || e.metaKey || e.ctrlKey) return;
        if (!pFlip && e.key === " ") {
          e.preventDefault();
          pFlip = true;
          render();
        } else if (pFlip && (e.key === "1" || e.key === "2")) {
          prepMap()[pDrill] = { s: e.key === "1" ? "review" : "known", t: today() };
          pDrill = null;
          pFlip = false;
          save();
          render();
        }
      });
      let dragId = null;
      document.addEventListener("dragstart", (e) => {
        const c = e.target.closest(".card");
        if (c) {
          dragId = c.dataset.id;
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", dragId);
        }
      });
      document.addEventListener("dragover", (e) => {
        const c = e.target.closest(".col");
        if (c && dragId) {
          e.preventDefault();
          document
            .querySelectorAll(".col.over")
            .forEach((x) => x !== c && x.classList.remove("over"));
          c.classList.add("over");
        }
      });
      document.addEventListener("dragend", () => {
        dragId = null;
        document
          .querySelectorAll(".col.over")
          .forEach((x) => x.classList.remove("over"));
      });
      document.addEventListener("drop", (e) => {
        const c = e.target.closest(".col");
        if (!c || !dragId) return;
        e.preventDefault();
        const t = S.tasks.find((x) => x.id === dragId);
        dragId = null;
        if (t) {
          t.status = c.dataset.st;
          if (t.status === "done") t.subs.forEach((s) => (s.done = true));
          save();
          render();
        }
      });

      if (!loadError) save(false);
      render();
      initFile();
      initCloud();
      let lastToday = today();
      function dayRolled() {
        if (today() === lastToday) return;
        if (day === lastToday) day = today();
        lastToday = today();
        render();
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) return;
        dayRolled();
      });
      window.addEventListener("focus", dayRolled);
      setInterval(dayRolled, 60000);
