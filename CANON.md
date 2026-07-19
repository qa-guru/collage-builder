# Canon + wiring

## Canon preset — `CB-870-grid`

| | |
|--|--|
| Id | **CB-870-grid** |
| Editor canvas | **870×1080** · grid **10×10** · cell **87×108** |
| Panels | `pie` · `testingPyramid` · `durations` |
| Default layout | pie (0,0 5×5) · pyramid (5,0 5×5) · durations (0,5 **10×5** full-width) |
| Float / overlap | off · min **1×1** |
| Builder state | `{ version:1, canvas:{w,h,cols,rows}, items:[{id,type,x,y,w,h}] }` |

### Related sizes (не путать)

| Контур | Size | Role |
|--------|------|------|
| collage-builder (этот MVP) | **870×1080** | Editor + jar `chart.width/height` из Export |
| design-system widget-mosaic post | **1024×1280** | TG `sendPhoto` export SSOT (длинная сторона ≤1280) |
| jar legacy preview grid | **1000×600** | `config.preview-grid.json` до CB-870 |

## Wiring → allure-notifications jar

### Free path (lossless) — `layout: "free"`

Jar читает `chart.items` с `{type,x,y,w,h}` на сетке `gridCols×gridRows` (default **10×10**). Произвольные размеры ячеек из editor сохраняются.

| Builder | Jar |
|---------|-----|
| `type: pie` | `pie` (`PiePanel`) |
| `type: testingPyramid` | `testingPyramid` (`TestingPyramidPanel`) |
| `type: durations` | `durations` (`DurationsPanel`) |
| `items[].x,y,w,h` | те же ячейки на `gridCols×gridRows` |
| canvas w/h | `chart.width` / `chart.height` |

**Export jar chart (free)** → `chart-snippet.json` с `"layout":"free"` + `items` → вставить в `base.chart`.

### Пример free (default CB-870-grid)

```json
{
  "mode": "collage",
  "layout": "free",
  "width": 870,
  "height": 1080,
  "headerHeight": 68,
  "gridCols": 10,
  "gridRows": 10,
  "items": [
    {"type": "pie", "x": 0, "y": 0, "w": 5, "h": 5},
    {"type": "testingPyramid", "x": 5, "y": 0, "w": 5, "h": 5},
    {"type": "durations", "x": 0, "y": 5, "w": 10, "h": 5}
  ]
}
```

### Rows path (lossy fallback) — `layout: "grid"|"stacked"|"row"`

Jar `CollageRenderer` для legacy layouts читает `chart.panels` как **rows** + `layout: grid|stacked|row`. В строке — **равные** колонки; произвольные `w` из editor **не** сохраняются.

| Builder | Jar |
|---------|-----|
| items → y-band rows | `panels: [["pie","testingPyramid"],["durations"]]` |
| canvas w/h | `chart.width` / `chart.height` |

**Export jar chart (rows)** — fallback, если нужен старый jar без free.

### Пример rows (lossy CB-870 default)

```json
{
  "mode": "collage",
  "layout": "grid",
  "width": 870,
  "height": 1080,
  "headerHeight": 68,
  "panels": [
    ["pie", "testingPyramid"],
    ["durations"]
  ]
}
```
