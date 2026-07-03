# Blocks Demo — React + Vite

A recreation of the classic Google Blockly "Code" demo (relabeled here as
"Blocks"), built with React and the official `blockly` npm package.

## Features
- Drag-and-drop block editor with the standard categories: Logic, Loops, Math,
  Text, Lists, Colour, Variables, Functions.
- Tabs to view generated **JavaScript**, **Python**, **PHP**, **Lua**, **Dart**,
  or the raw **XML** for your blocks.
- **Run** button executes the generated JavaScript and shows `console.log` /
  `alert` output in an on-page console panel.
- **Trash** button clears the workspace (with confirmation).

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (typically http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  BlocklyComponent.jsx   # Reusable React wrapper around Blockly.inject()
  toolbox.js             # Toolbox XML (categories + default blocks)
  App.jsx                # Tabs, run/trash controls, code panel, console
  main.jsx               # React entry point
  index.css              # Base page styles
```

## Notes
- The `blockly` package ships its own CSS/SVG rendering — no extra stylesheet
  is required for the workspace itself.
- To add more languages/generators, import them from `blockly/<lang>` (e.g.
  `blockly/php`) and add them to the `GENERATORS` map in `App.jsx`.
- To customize which blocks appear in the toolbox, edit `src/toolbox.js`.
