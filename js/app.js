/**
 * collage-builder MVP — GridStack 870×1080 / 10×10 / cell 87×108 / margin 0
 * State v1 → localStorage `collage-builder:v1`
 * { version, canvas: { w, h, cols, rows }, items: [{ id, type, x, y, w, h }] }
 */
(function () {
  "use strict";

  var STORAGE_KEY = "collage-builder:v1";
  var COLS = 10;
  var ROWS = 10;
  var CELL_W = 87;
  var CELL_H = 108;
  var CANVAS_W = 870;
  var CANVAS_H = 1080;
  var TG_BOT_NAME = "Monitoring Bot";

  var PANEL_META = {};
  var canvasTheme = "dark";
  var selectedEl = null;

  function rebuildPanelMeta() {
    PANEL_META = {};
    var catalog = (window.CollagePanelMocks && window.CollagePanelMocks.catalog) || [];
    catalog.forEach(function (item) {
      PANEL_META[item.type] = {
        defaultW: item.defaultW,
        defaultH: item.defaultH,
        title: item.title,
        hint: item.hint,
      };
    });
  }
  rebuildPanelMeta();

  var TG_MOCK =
    "<b>Results:</b>\n" +
    "<b>Environment:</b> reference-app\n" +
    "<b>Comment:</b> collage preview\n" +
    "<b>Duration:</b> 00:01:23.450\n" +
    "<b>Total scenarios:</b> 34\n" +
    "<b>Total passed:</b> 30 (88.2%)\n" +
    "<b>Total failed:</b> 2 (5.9%)\n" +
    "<b>Total broken:</b> 1\n" +
    "<b>Total skipped:</b> 1\n" +
    "<b>Report</b> · <b>Dashboard</b> · <b>Build</b>";

  /* Default: pie + pyramid top row, durations full-width bottom */
  var DEFAULT_ITEMS = [
    { id: "p1", type: "pie", x: 0, y: 0, w: 5, h: 5 },
    { id: "p2", type: "testingPyramid", x: 5, y: 0, w: 5, h: 5 },
    { id: "p3", type: "durations", x: 0, y: 5, w: 10, h: 5 },
  ];

  var grid = null;
  var seq = 1;
  var suppressSave = false;
  var Mocks = window.CollagePanelMocks;

  function uid(type) {
    return "p-" + type + "-" + seq++ + "-" + Date.now().toString(36);
  }

  function clampItem(p) {
    var type = (Mocks && Mocks.resolveType ? Mocks.resolveType(p.type) : p.type) || p.type;
    var meta = PANEL_META[type];
    if (!meta) return null;
    var w = Math.max(1, Math.min(COLS, Math.round(p.w) || meta.defaultW));
    var h = Math.max(1, Math.min(ROWS, Math.round(p.h) || meta.defaultH));
    var x = Math.max(0, Math.min(COLS - w, Math.round(p.x) || 0));
    var y = Math.max(0, Math.min(ROWS - h, Math.round(p.y) || 0));
    return {
      id: String(p.id || uid(type)),
      type: type,
      x: x,
      y: y,
      w: w,
      h: h,
    };
  }

  function rectsOverlap(a, b) {
    return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  }

  /** Drop overlapping items (keep first) — collision-safe load/import */
  function dedupeCollisions(items) {
    var kept = [];
    items.forEach(function (raw) {
      var item = clampItem(raw);
      if (!item) return;
      var hit = kept.some(function (k) {
        return rectsOverlap(k, item);
      });
      if (!hit) kept.push(item);
    });
    return kept;
  }

  function buildState(items) {
    return {
      version: 1,
      canvas: {
        w: CANVAS_W,
        h: CANVAS_H,
        cols: COLS,
        rows: ROWS,
      },
      items: items.map(function (p) {
        return { id: p.id, type: p.type, x: p.x, y: p.y, w: p.w, h: p.h };
      }),
      theme: canvasTheme,
    };
  }

  function readItemsFromGrid() {
    if (!grid) return [];
    return Array.prototype.map
      .call(document.querySelectorAll("#grid > .grid-stack-item"), function (el) {
        var node = el.gridstackNode || {};
        return clampItem({
          id: el.dataset.id || node.id,
          type: el.dataset.type || node.type || "pie",
          x: node.x,
          y: node.y,
          w: node.w,
          h: node.h,
        });
      })
      .filter(Boolean);
  }

  function updateEmptyState() {
    var empty = document.getElementById("empty-state");
    if (!empty) return;
    var count = document.querySelectorAll("#grid > .grid-stack-item").length;
    empty.hidden = count > 0;
  }

  function updateSelectionUi() {
    var copyBtn = document.getElementById("btn-copy");
    var delBtn = document.getElementById("btn-delete");
    var on = !!selectedEl && selectedEl.parentNode;
    if (copyBtn) copyBtn.disabled = !on;
    if (delBtn) delBtn.disabled = !on;
    Array.prototype.forEach.call(
      document.querySelectorAll("#grid > .grid-stack-item"),
      function (el) {
        el.classList.toggle("is-selected", el === selectedEl);
      }
    );
  }

  function selectItem(el) {
    selectedEl = el && el.parentNode ? el : null;
    updateSelectionUi();
  }

  function clearSelection() {
    selectedEl = null;
    updateSelectionUi();
  }

  function applyTheme(theme) {
    canvasTheme = theme === "light" ? "light" : "dark";
    var canvas = document.getElementById("canvas");
    if (canvas) {
      canvas.dataset.theme = canvasTheme;
      canvas.classList.toggle("cb-canvas--dark", canvasTheme === "dark");
      canvas.classList.toggle("cb-canvas--light", canvasTheme === "light");
    }
    var sel = document.getElementById("canvas-theme");
    if (sel && sel.value !== canvasTheme) sel.value = canvasTheme;

    var full = document.getElementById("preview-full");
    var tgPhoto = document.getElementById("preview-tg-photo");
    [full, tgPhoto].forEach(function (stage) {
      if (!stage) return;
      stage.classList.toggle("cb-canvas--dark", canvasTheme === "dark");
      stage.classList.toggle("cb-canvas--light", canvasTheme === "light");
      stage.style.background = canvasTheme === "light" ? "#f0f2f5" : "#1c1c1e";
    });
    var frame = document.querySelector(".cb-preview-frame");
    if (frame) {
      frame.style.background = canvasTheme === "light" ? "#f0f2f5" : "#1c1c1e";
    }
  }

  function formatTgTime(d) {
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    return hh + ":" + mm;
  }

  function wireTgBubble() {
    var nameEl = document.getElementById("tg-bot-name");
    var timeEl = document.getElementById("tg-time");
    var textEl = document.getElementById("tg-mock-text");
    if (nameEl) nameEl.textContent = TG_BOT_NAME;
    if (timeEl) timeEl.textContent = formatTgTime(new Date());
    if (textEl) textEl.innerHTML = TG_MOCK;
  }

  function saveState() {
    if (suppressSave) return;
    var state = buildState(readItemsFromGrid());
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    renderPreviews(state.items);
    updateEmptyState();
  }

  function extractItems(parsed) {
    if (!parsed || parsed.version !== 1) return null;
    var list = parsed.items || parsed.panels;
    if (!Array.isArray(list)) return null;
    return dedupeCollisions(list.map(clampItem).filter(Boolean));
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.theme) {
        applyTheme(parsed.theme);
      } else if (parsed && parsed.canvas && parsed.canvas.theme) {
        applyTheme(parsed.canvas.theme);
      }
      return extractItems(parsed);
    } catch (_) {
      return null;
    }
  }

  function makeWidgetEl(item) {
    var el = document.createElement("div");
    el.className = "grid-stack-item";
    el.setAttribute("gs-id", item.id);
    el.setAttribute("gs-x", String(item.x));
    el.setAttribute("gs-y", String(item.y));
    el.setAttribute("gs-w", String(item.w));
    el.setAttribute("gs-h", String(item.h));
    el.setAttribute("gs-min-w", "1");
    el.setAttribute("gs-min-h", "1");
    el.dataset.type = item.type;
    el.dataset.id = item.id;

    var content = document.createElement("div");
    content.className =
      "grid-stack-item-content cb-panel cb-panel--" + item.type;
    content.innerHTML = Mocks.panelHtml(item.type, { editable: true });
    el.appendChild(content);
    return el;
  }

  function findFreeSpot(w, h, preferX, preferY, excludeId) {
    var occupied = readItemsFromGrid().filter(function (p) {
      return !excludeId || p.id !== excludeId;
    });
    function overlaps(x, y) {
      return occupied.some(function (p) {
        return rectsOverlap({ x: x, y: y, w: w, h: h }, p);
      });
    }
    var startX = preferX != null ? preferX : 0;
    var startY = preferY != null ? preferY : 0;
    if (startX + w <= COLS && startY + h <= ROWS && !overlaps(startX, startY)) {
      return { x: startX, y: startY };
    }
    var y, x;
    for (y = 0; y <= ROWS - h; y++) {
      for (x = 0; x <= COLS - w; x++) {
        if (!overlaps(x, y)) return { x: x, y: y };
      }
    }
    return null;
  }

  function addItem(type, opts) {
    var meta = PANEL_META[type];
    if (!meta || !grid) return;
    opts = opts || {};
    var w = Math.max(1, opts.w || meta.defaultW);
    var h = Math.max(1, opts.h || meta.defaultH);
    var preferX = opts.preferX != null ? opts.preferX : opts.x;
    var preferY = opts.preferY != null ? opts.preferY : opts.y;
    var spot = findFreeSpot(w, h, preferX, preferY);
    if (!spot) {
      window.alert("Нет места для " + type + " (" + w + "×" + h + ")");
      return;
    }
    var item = clampItem({
      id: opts.id || uid(type),
      type: type,
      x: spot.x,
      y: spot.y,
      w: w,
      h: h,
    });
    var el = makeWidgetEl(item);
    grid.makeWidget(el);
    if (el.gridstackNode) {
      el.gridstackNode.type = item.type;
      el.gridstackNode.minW = 1;
      el.gridstackNode.minH = 1;
    }
    selectItem(el);
    saveState();
  }

  function copyItem(el) {
    var node = el && el.gridstackNode;
    if (!node) return;
    var type = el.dataset.type || node.type;
    if (!PANEL_META[type]) return;
    addItem(type, {
      w: Math.max(1, node.w),
      h: Math.max(1, node.h),
      preferX: Math.min(COLS - node.w, node.x + 1),
      preferY: Math.min(ROWS - node.h, node.y + 1),
    });
  }

  function deleteItem(el) {
    if (!grid || !el) return;
    if (selectedEl === el) clearSelection();
    grid.removeWidget(el, true, true);
    saveState();
  }

  function previewItemHtml(item) {
    var left = item.x * CELL_W;
    var top = item.y * CELL_H;
    var width = item.w * CELL_W;
    var height = item.h * CELL_H;
    return (
      '<div class="cb-panel cb-panel--' +
      item.type +
      '" style="left:' +
      left +
      "px;top:" +
      top +
      "px;width:" +
      width +
      "px;height:" +
      height +
      'px">' +
      Mocks.panelHtml(item.type, { editable: false }) +
      "</div>"
    );
  }

  function renderPreviews(items) {
    var html = items.map(previewItemHtml).join("");
    var full = document.getElementById("preview-full");
    var tgPhoto = document.getElementById("preview-tg-photo");
    if (full) {
      full.innerHTML = html;
      full.classList.toggle("cb-canvas--dark", canvasTheme === "dark");
      full.classList.toggle("cb-canvas--light", canvasTheme === "light");
    }
    if (tgPhoto) {
      tgPhoto.innerHTML = html;
      tgPhoto.classList.toggle("cb-canvas--dark", canvasTheme === "dark");
      tgPhoto.classList.toggle("cb-canvas--light", canvasTheme === "light");
      requestAnimationFrame(function () {
        var box = tgPhoto.parentElement;
        var boxW = box && box.clientWidth ? box.clientWidth : 385;
        var scale = boxW / CANVAS_W;
        tgPhoto.style.transform = "scale(" + scale + ")";
        if (box) box.style.height = Math.round(CANVAS_H * scale) + "px";
      });
    }
  }

  function downloadJson(obj, filename) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], {
      type: "application/json",
    });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function exportJson() {
    downloadJson(buildState(readItemsFromGrid()), "collage-layout-v1.json");
  }

  /**
   * Free-grid items → jar ChartConfig (layout free, lossless x,y,w,h).
   * Also attaches `_panelsRowsLossy` for older jars that only read chart.panels rows.
   */
  function itemsToJarPanels(items) {
    var sorted = items.slice().sort(function (a, b) {
      return a.y - b.y || a.x - b.x;
    });
    var rows = [];
    var cur = null;
    var curMaxY = -1;
    sorted.forEach(function (item) {
      if (!cur || item.y >= curMaxY) {
        cur = [];
        rows.push(cur);
        curMaxY = item.y + item.h;
      } else {
        curMaxY = Math.max(curMaxY, item.y + item.h);
      }
      cur.push(item);
    });
    return rows.map(function (row) {
      return row
        .slice()
        .sort(function (a, b) {
          return a.x - b.x;
        })
        .map(function (p) {
          return p.type;
        });
    });
  }

  function buildJarChart(items) {
    return {
      mode: "collage",
      layout: "free",
      width: CANVAS_W,
      height: CANVAS_H,
      headerHeight: 68,
      gridCols: COLS,
      gridRows: ROWS,
      items: items.map(function (p) {
        return { type: p.type, x: p.x, y: p.y, w: p.w, h: p.h };
      }),
      _panelsRowsLossy: itemsToJarPanels(items),
      _note:
        "Generated by collage-builder. layout=free is lossless. _panelsRowsLossy is for older jars (equal columns per row).",
    };
  }

  function exportJarChart() {
    var items = readItemsFromGrid();
    if (!items.length) {
      window.alert("Canvas empty — add panels before Export jar chart");
      return;
    }
    downloadJson(buildJarChart(items), "chart-snippet.json");
  }

  function importJsonFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ""));
        var items = extractItems(parsed);
        if (!items) {
          window.alert("Invalid JSON: need version:1 and items[] (or legacy panels[])");
          return;
        }
        if (parsed.theme) {
          applyTheme(parsed.theme);
        } else if (parsed.canvas && parsed.canvas.theme) {
          applyTheme(parsed.canvas.theme);
        }
        loadItems(items);
      } catch (err) {
        window.alert("Import failed: " + (err && err.message ? err.message : err));
      }
    };
    reader.readAsText(file);
  }

  function resetToDefault() {
    applyTheme("dark");
    loadItems(DEFAULT_ITEMS.slice());
  }

  function clearAll() {
    if (!grid) return;
    clearSelection();
    suppressSave = true;
    grid.removeAll(true);
    suppressSave = false;
    saveState();
  }

  function loadItems(items) {
    if (!grid) return;
    clearSelection();
    suppressSave = true;
    grid.removeAll(true);
    dedupeCollisions(items).forEach(function (p) {
      var item = clampItem(p);
      if (!item) return;
      var el = makeWidgetEl(item);
      grid.makeWidget(el);
      if (el.gridstackNode) {
        el.gridstackNode.type = item.type;
        el.gridstackNode.minW = 1;
        el.gridstackNode.minH = 1;
      }
    });
    seq = Math.max(seq, items.length + 1);
    suppressSave = false;
    saveState();
  }

  function fitEditorScale() {
    var wrap = document.querySelector(".cb-editor-wrap");
    if (!wrap) return;
    var pad = 36;
    var availW = Math.max(320, wrap.clientWidth - pad);
    var availH = Math.max(320, wrap.clientHeight - pad);
    var s = Math.min(availW / CANVAS_W, availH / CANVAS_H, 0.92);
    s = Math.max(0.42, Math.round(s * 100) / 100);
    document.documentElement.style.setProperty("--cb-scale", String(s));
    if (grid && typeof grid.onParentResize === "function") {
      grid.onParentResize();
    } else if (grid && typeof grid.onResize === "function") {
      grid.onResize();
    }
  }

  function wirePalette() {
    var palette = document.getElementById("palette");
    var catalog = Mocks.catalog || [];
    palette.innerHTML = catalog
      .map(function (item) {
        return (
          '<button type="button" class="cb-palette__item" data-type="' +
          item.type +
          '" data-testid="palette-' +
          item.type +
          '" draggable="true">' +
          '<div class="cb-thumb-host" data-thumb="' +
          item.type +
          '"></div>' +
          '<span class="cb-palette__label">' +
          item.type +
          "</span>" +
          '<span class="cb-palette__hint">click / drag · ' +
          item.hint +
          "</span></button>"
        );
      })
      .join("");

    Array.prototype.forEach.call(
      palette.querySelectorAll("[data-thumb]"),
      function (host) {
        var type = host.getAttribute("data-thumb");
        host.innerHTML = Mocks.thumbHtml(type);
      }
    );

    palette.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-type]");
      if (!btn) return;
      addItem(btn.getAttribute("data-type"));
    });

    palette.addEventListener("dragstart", function (e) {
      var btn = e.target.closest("[data-type]");
      if (!btn || !e.dataTransfer) return;
      e.dataTransfer.setData("text/cb-panel-type", btn.getAttribute("data-type"));
      e.dataTransfer.effectAllowed = "copy";
    });

    var canvas = document.getElementById("canvas");
    canvas.addEventListener("dragover", function (e) {
      if (e.dataTransfer && e.dataTransfer.types.indexOf("text/cb-panel-type") !== -1) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }
    });
    canvas.addEventListener("drop", function (e) {
      e.preventDefault();
      var type = e.dataTransfer && e.dataTransfer.getData("text/cb-panel-type");
      if (!type || !PANEL_META[type]) return;
      var rect = canvas.getBoundingClientRect();
      var cellW = rect.width / COLS;
      var cellH = rect.height / ROWS;
      var x = Math.floor((e.clientX - rect.left) / cellW);
      var y = Math.floor((e.clientY - rect.top) / cellH);
      var meta = PANEL_META[type];
      addItem(type, {
        preferX: x,
        preferY: y,
        w: meta.defaultW,
        h: meta.defaultH,
      });
    });
  }

  function wirePanelActions() {
    var gridEl = document.getElementById("grid");
    gridEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        var item = btn.closest(".grid-stack-item");
        if (!item) return;
        var action = btn.getAttribute("data-action");
        selectItem(item);
        if (action === "copy") copyItem(item);
        if (action === "delete") deleteItem(item);
        return;
      }
      var hit = e.target.closest(".grid-stack-item");
      if (hit && gridEl.contains(hit)) {
        selectItem(hit);
      }
    });

    document.getElementById("canvas").addEventListener("mousedown", function (e) {
      if (e.target.closest(".grid-stack-item")) return;
      clearSelection();
    });
  }

  function wireSelectionKeys() {
    document.addEventListener("keydown", function (e) {
      if (!selectedEl) return;
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable) {
        return;
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteItem(selectedEl);
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === "c" || e.key === "C")) {
        e.preventDefault();
        copyItem(selectedEl);
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        copyItem(selectedEl);
      }
    });
  }

  function wireCanvasPresets() {
    var root = document.getElementById("canvas-presets");
    if (!root) return;
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-preset]");
      if (!btn || btn.disabled) return;
      /* Only 870×1080 is live; others are disabled stubs */
    });
  }

  function init() {
    if (!Mocks) {
      console.error("CollagePanelMocks missing");
      return;
    }
    rebuildPanelMeta();
    wireTgBubble();
    applyTheme("dark");
    fitEditorScale();
    window.addEventListener("resize", fitEditorScale);

    grid = GridStack.init(
      {
        column: COLS,
        row: ROWS,
        cellHeight: CELL_H,
        margin: 0,
        float: false,
        animate: true,
        disableOneColumnMode: true,
        minRow: ROWS,
        maxRow: ROWS,
        acceptWidgets: false,
        alwaysShowResizeHandle: true,
        resizable: {
          handles: "e,se,s,w,n,sw,ne,nw",
          autoHide: false,
        },
        draggable: {
          scroll: true,
          cancel: ".cb-panel__action,input,textarea,button",
        },
      },
      "#grid"
    );

    grid.on("change", function () {
      saveState();
    });
    grid.on("resizestop", function (_ev, el) {
      if (!el || !el.gridstackNode) return;
      var n = el.gridstackNode;
      if (n.w < 1 || n.h < 1) {
        grid.update(el, { w: Math.max(1, n.w), h: Math.max(1, n.h) });
      }
    });

    wirePalette();
    wirePanelActions();
    wireSelectionKeys();
    wireCanvasPresets();

    document.getElementById("btn-export").addEventListener("click", exportJson);
    document.getElementById("btn-export-jar").addEventListener("click", exportJarChart);
    document.getElementById("btn-reset").addEventListener("click", resetToDefault);
    document.getElementById("btn-clear").addEventListener("click", clearAll);
    document.getElementById("btn-copy").addEventListener("click", function () {
      if (selectedEl) copyItem(selectedEl);
    });
    document.getElementById("btn-delete").addEventListener("click", function () {
      if (selectedEl) deleteItem(selectedEl);
    });

    var importBtn = document.getElementById("btn-import");
    var importFile = document.getElementById("import-file");
    importBtn.addEventListener("click", function () {
      importFile.click();
    });
    importFile.addEventListener("change", function () {
      var file = importFile.files && importFile.files[0];
      importJsonFile(file);
      importFile.value = "";
    });

    document.getElementById("canvas-theme").addEventListener("change", function (e) {
      applyTheme(e.target.value);
      saveState();
      renderPreviews(readItemsFromGrid());
    });

    var saved = loadState();
    /* Migrate away from bloated / non-MVP localStorage drafts */
    var mvpOk =
      saved &&
      saved.length > 0 &&
      saved.every(function (p) {
        return PANEL_META[p.type];
      });
    loadItems(mvpOk ? saved : DEFAULT_ITEMS.slice());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
