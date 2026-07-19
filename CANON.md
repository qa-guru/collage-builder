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
| collage-builder (этот MVP) | **870×1080** | Editor + jar `chart.width/height` из Export jar |
| design-system widget-mosaic post | **1024×1280** | TG `sendPhoto` export SSOT (длинная сторона ≤1280) |
| jar legacy preview grid | **1000×600** | `config.preview-grid.json` до CB-870 |

## Wiring → allure-notifications jar

Jar `CollageRenderer` **не** читает free `x,y,w,h`. Модель — `chart.panels` как **rows** + `layout: grid|stacked|row`.

| Builder | Jar |
|---------|-----|
| `type: pie` | `pie` (`PiePanel`) |
| `type: testingPyramid` | `testingPyramid` (`TestingPyramidPanel`) |
| `type: durations` | `durations` (`DurationsPanel`) |
| items → y-band rows | `panels: [["pie","testingPyramid"],["durations"]]` |
| canvas w/h | `chart.width` / `chart.height` |

**Export jar chart** в UI → `chart-snippet.json` → вставить в `base.chart` конфига notifications.

Lossy: в строке jar **равные** колонки; произвольные `w` из editor не сохраняются. Free-grid в Java — отдельный PR.

### Пример (default CB-870-grid)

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
