# Icons

Source: [`icons.tsx`](../../src/components/icons.tsx).

| Light | Dark |
| --- | --- |
| ![Icon set, light](../screenshots/icon-light.png) | ![Icon set, dark](../screenshots/icon-dark.png) |

`ICON_NAMES` lists the 28 icons; `IconName` is their union type. Icons are inline SVG on a 24 by 24 canvas and follow `currentColor`, so there is no icon font and no network fetch.

<!-- props:IconProps -->
| Prop | Type | Required | Notes |
| --- | --- | --- | --- |
| `name` | `IconName` | yes |  |
| `size` | `number` | no |  |
| `className` | `string` | no |  |
| `title` | `string` | no | Without a title the icon is decorative (`aria-hidden`), for use inside a control that already has a name. With one it becomes an image with that accessible name. |
<!-- /props -->

Accessibility: without `title` an icon is `aria-hidden`, for use inside a control that already has a name. With `title` it is an image with that accessible name.

## Icon sets

The inline SVG shapes are the default set under Folio and Nordic. Under `data-palette="adwaita"` the Adwaita symbolic set is on by itself; for any other palette it can be switched on for the whole page:

```html
<html data-icon-set="adwaita">
```

Leoforma then shows 18 of the 28 icons (`close`, `chevronDown`, `chevronRight`, `menu`, `search`, `plus`, `moreHorizontal`, `check`, `folder`, `fileText`, `settings`, `helpCircle`, `warningTriangle`, `alertCircle`, `panelRight`, `columns`, `eye`, `task`) from the GNOME Adwaita symbolic icons. The other ten (`bookmark`, `bookmarkFilled`, `tag`, `graph`, `command`, `spinner`, `code`, `collections`, `outline`, `swapGroups`) have no Adwaita counterpart and keep their inline shape, so a page never shows a missing icon. `data-icon-set` always wins: with the Adwaita palette, any value other than `adwaita` (for example `data-icon-set="inline"`) keeps the inline shapes. Folio and Nordic output is unchanged.

How it works: `Icon` renders `data-icon="<name>"`; `dist/icons.css` (also part of `styles.css`, and importable as `@leonardschwier/leoforma/icons.css`) hides the inline shape of a mapped icon and paints the set's file through a CSS mask in `currentColor`, so colour, size, `title` and `aria-hidden` behave as before. Forced colours show the icon in `CanvasText`. The files are loaded from `dist/icons/<set>/` relative to the stylesheet, so a bundler such as Vite copies or inlines them.

To add or swap a set, add an entry to `ICON_SETS` in `src/icons/sets.ts` (a folder under `src/icons/` and a map from `IconName` to file name), put the licence files in that folder and list them in `THIRD-PARTY-NOTICES.md`; the build generates the rules.

Licence: the Adwaita files are copied unmodified from adwaita-icon-theme 50.0 (LGPL-3.0 or CC-BY-SA-3.0-US, used here under CC-BY-SA-3.0-US, attribution "GNOME Project"). They stay under that licence, separate from the MIT licence of the code; see [THIRD-PARTY-NOTICES.md](../../THIRD-PARTY-NOTICES.md) and `src/icons/adwaita/NOTICE.md`.
