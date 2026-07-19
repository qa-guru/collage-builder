/**
 * Collage-builder MVP panel mocks — pie · testingPyramid · durations.
 * Colours: ChartTheme / layer hex (no design-system tokens).
 */
(function (global) {
  "use strict";

  var STATUS = {
    passed: "#94ca66",
    failed: "#ff5744",
    broken: "#ffce57",
    skipped: "#aaaaaa",
  };

  var LAYERS = [
    { k: "manual", n: 2, c: "#61b6fb" },
    { k: "e2e", n: 3, c: "#ff574f" },
    { k: "api", n: 4, c: "#ffd833" },
    { k: "integration", n: 5, c: "#a65ac4" },
    { k: "component", n: 8, c: "#ffa833" },
    { k: "unit", n: 12, c: "#31bd58" },
  ];

  var FONT = "IBM Plex Sans, Segoe UI, sans-serif";
  var TEXT = "#e8eef4";
  var MUTED = "#9aa7b5";
  var INFO = "#61b6fb";
  var RX = 4;

  function svgOpen(label) {
    return (
      '<svg class="cb-chart" viewBox="0 0 240 240" role="img" preserveAspectRatio="xMidYMid meet" aria-label="' +
      label +
      '">'
    );
  }

  function pieSvg() {
    var r = 92;
    var cx = 120;
    var cy = 118;
    var sw = 22;
    var gapDeg = 3.5;
    var segs = [
      { c: STATUS.passed, n: 30 },
      { c: STATUS.failed, n: 2 },
      { c: STATUS.broken, n: 1 },
      { c: STATUS.skipped, n: 1 },
    ];
    var total = 34;
    var perUnit = (360 - gapDeg * segs.length) / total;
    var capDeg = (sw / 2 / r) * (180 / Math.PI);

    function pt(deg) {
      var rad = ((deg - 90) * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    }

    function arc(a0, a1, color) {
      var p0 = pt(a0);
      var p1 = pt(a1);
      var large = a1 - a0 > 180 ? 1 : 0;
      return (
        '<path d="M' +
        p0[0].toFixed(2) +
        " " +
        p0[1].toFixed(2) +
        " A" +
        r +
        " " +
        r +
        " 0 " +
        large +
        " 1 " +
        p1[0].toFixed(2) +
        " " +
        p1[1].toFixed(2) +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="' +
        sw +
        '" stroke-linecap="round"/>'
      );
    }

    var cursor = 0;
    var ring = segs
      .map(function (seg) {
        var nominal = seg.n * perUnit;
        var drawn = Math.max(0.01, nominal - capDeg * 2);
        var start = cursor + (nominal - drawn) / 2;
        cursor += nominal + gapDeg;
        return arc(start, start + drawn, seg.c);
      })
      .join("");

    return (
      svgOpen("Pie") +
      ring +
      '<text x="' +
      cx +
      '" y="' +
      (cy + 4) +
      '" text-anchor="middle" font-family="' +
      FONT +
      '" font-size="34" font-weight="800" fill="' +
      TEXT +
      '">88.24%</text>' +
      '<text x="' +
      cx +
      '" y="' +
      (cy + 28) +
      '" text-anchor="middle" font-family="' +
      FONT +
      '" font-size="14" fill="' +
      MUTED +
      '">of 34</text></svg>'
    );
  }

  function pyramidSvg() {
    var W = 240;
    var H = 240;
    var padY = 14;
    var gap = 6;
    var n = LAYERS.length;
    var bandH = (H - padY * 2 - gap * (n - 1)) / n;
    var cx = W / 2;
    var minFrac = 0.28;
    var parts = [svgOpen("Testing pyramid")];
    LAYERS.forEach(function (layer, i) {
      var frac = minFrac + (1 - minFrac) * (i / (n - 1));
      var w = (W - 28) * frac;
      var y = padY + i * (bandH + gap);
      var fillText = layer.k === "api" || i <= 2 ? "#1a1a1a" : "rgba(255,255,255,0.88)";
      parts.push(
        '<rect x="' +
          (cx - w / 2).toFixed(1) +
          '" y="' +
          y.toFixed(1) +
          '" width="' +
          w.toFixed(1) +
          '" height="' +
          bandH.toFixed(1) +
          '" rx="6" fill="' +
          layer.c +
          '"/>'
      );
      parts.push(
        '<text x="' +
          cx +
          '" y="' +
          (y + bandH / 2 + 4).toFixed(1) +
          '" text-anchor="middle" font-family="' +
          FONT +
          '" font-size="12" font-weight="700" fill="' +
          fillText +
          '">' +
          layer.k +
          " (" +
          layer.n +
          ")</text>"
      );
    });
    parts.push("</svg>");
    return parts.join("");
  }

  function durationsSvg() {
    var heights = [150, 96, 92, 55, 0, 0, 40, 0, 0, 78];
    var labels = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
    var W = 240;
    var H = 240;
    var padT = 12;
    var padB = 28;
    var padX = 10;
    var plotH = H - padT - padB;
    var n = heights.length;
    var slot = (W - padX * 2) / n;
    var barW = slot * 0.7;
    var maxH = Math.max.apply(null, heights.concat([1]));
    var parts = [svgOpen("Durations")];
    heights.forEach(function (h, i) {
      if (h <= 0) return;
      var barH = (h / maxH) * plotH;
      var x = padX + i * slot + (slot - barW) / 2;
      var y = padT + plotH - barH;
      parts.push(
        '<rect x="' +
          x.toFixed(1) +
          '" y="' +
          y.toFixed(1) +
          '" width="' +
          barW.toFixed(1) +
          '" height="' +
          barH.toFixed(1) +
          '" rx="' +
          RX +
          '" fill="' +
          INFO +
          '"/>'
      );
    });
    labels.forEach(function (lab, i) {
      if (i % 2 !== 0) return;
      var tx = padX + i * slot + slot / 2;
      parts.push(
        '<text x="' +
          tx.toFixed(1) +
          '" y="' +
          (H - 8) +
          '" text-anchor="middle" font-family="' +
          FONT +
          '" font-size="11" fill="' +
          MUTED +
          '">' +
          lab +
          "</text>"
      );
    });
    parts.push("</svg>");
    return parts.join("");
  }

  var CATALOG = [
    { type: "pie", title: "Pie", hint: "5×5", defaultW: 5, defaultH: 5 },
    {
      type: "testingPyramid",
      title: "Testing pyramid",
      hint: "5×5",
      defaultW: 5,
      defaultH: 5,
    },
    {
      type: "durations",
      title: "Durations",
      hint: "10×5",
      defaultW: 10,
      defaultH: 5,
    },
  ];

  var CHART_FN = {
    pie: pieSvg,
    testingPyramid: pyramidSvg,
    durations: durationsSvg,
  };

  /* Import aliases from earlier drafts / jar naming */
  var ALIASES = { currentStatus: "pie", pieChart: "pie" };

  var TITLES = {};
  var META = {};
  CATALOG.forEach(function (item) {
    TITLES[item.type] = item.title;
    META[item.type] = item;
  });

  function resolveType(type) {
    return ALIASES[type] || type;
  }

  function panelHtml(type, opts) {
    opts = opts || {};
    var resolved = resolveType(type);
    var title = TITLES[resolved] || resolved;
    var chart = CHART_FN[resolved] ? CHART_FN[resolved]() : "";
    var actions = opts.editable
      ? '<div class="cb-panel__actions">' +
        '<button type="button" class="cb-panel__action" data-action="copy" title="Copy" aria-label="Copy">⎘</button>' +
        '<button type="button" class="cb-panel__action" data-action="delete" title="Delete" aria-label="Delete">×</button>' +
        "</div>"
      : "";
    return (
      '<div class="cb-panel__bar">' +
      '<span class="cb-panel__traffic" aria-hidden="true">' +
      '<i class="cb-tl cb-tl--r"></i><i class="cb-tl cb-tl--y"></i><i class="cb-tl cb-tl--g"></i>' +
      "</span>" +
      '<span class="cb-panel__title">' +
      title +
      "</span>" +
      actions +
      "</div>" +
      '<div class="cb-panel__body">' +
      chart +
      "</div>"
    );
  }

  function thumbHtml(type) {
    return (
      '<div class="cb-thumb cb-panel cb-panel--' +
      type +
      '">' +
      panelHtml(type, { editable: false }) +
      "</div>"
    );
  }

  global.CollagePanelMocks = {
    catalog: CATALOG,
    aliases: ALIASES,
    resolveType: resolveType,
    panelHtml: panelHtml,
    thumbHtml: thumbHtml,
    titles: TITLES,
    meta: META,
  };
})(typeof window !== "undefined" ? window : this);
