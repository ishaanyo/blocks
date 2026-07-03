import React, { useCallback, useRef, useState } from 'react';
import * as Blockly from 'blockly/core';
import { javascriptGenerator } from 'blockly/javascript';
import { pythonGenerator } from 'blockly/python';
import { phpGenerator } from 'blockly/php';
import { luaGenerator } from 'blockly/lua';
import { dartGenerator } from 'blockly/dart';

import BlocklyComponent from './BlocklyComponent.jsx';
import toolbox from './toolbox.js';

const TABS = ['Blocks', 'JavaScript', 'Python', 'PHP', 'Lua', 'Dart', 'XML'];

const GENERATORS = {
  JavaScript: javascriptGenerator,
  Python: pythonGenerator,
  PHP: phpGenerator,
  Lua: luaGenerator,
  Dart: dartGenerator,
};

// A couple of starter blocks so the workspace isn't empty on first load.
const STARTER_XML = `
<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="controls_repeat_ext" x="70" y="60">
    <value name="TIMES">
      <shadow type="math_number">
        <field name="NUM">5</field>
      </shadow>
    </value>
    <statement name="DO">
      <block type="text_print">
        <value name="TEXT">
          <shadow type="text">
            <field name="TEXT">Hello, Blocks!</field>
          </shadow>
        </value>
      </block>
    </statement>
  </block>
</xml>
`;

export default function App() {
  const blocklyRef = useRef(null);
  const [activeTab, setActiveTab] = useState('Blocks');
  const [code, setCode] = useState('');
  const [consoleLines, setConsoleLines] = useState([]);
  const [showConsole, setShowConsole] = useState(false);

  const getWorkspace = () => blocklyRef.current && blocklyRef.current.getWorkspace();

  const regenerateCode = useCallback((tabName) => {
    const workspace = getWorkspace();
    if (!workspace) return;

    if (tabName === 'Blocks') {
      setCode('');
      return;
    }

    if (tabName === 'XML') {
      const dom = Blockly.Xml.workspaceToDom(workspace);
      setCode(Blockly.Xml.domToPrettyText(dom));
      return;
    }

    const generator = GENERATORS[tabName];
    if (!generator) return;
    try {
      const generated = generator.workspaceToCode(workspace);
      setCode(generated);
    } catch (e) {
      setCode(`// Error generating code: ${e.message}`);
    }
  }, []);

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
    regenerateCode(tabName);
  };

  const handleWorkspaceChange = useCallback(() => {
    // Keep the code panel live-updated if a code tab is currently active.
    if (activeTab !== 'Blocks') {
      regenerateCode(activeTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleTrash = () => {
    const workspace = getWorkspace();
    if (!workspace) return;
    if (window.confirm('Delete all blocks?')) {
      workspace.clear();
      if (activeTab !== 'Blocks') regenerateCode(activeTab);
    }
  };

  const handleRun = () => {
    const workspace = getWorkspace();
    if (!workspace) return;
    const jsCode = javascriptGenerator.workspaceToCode(workspace);

    const lines = [];
    const fakeConsole = {
      log: (...args) => lines.push(args.map(String).join(' ')),
    };

    try {
      // eslint-disable-next-line no-new-func
      const fn = new Function(
        'alert',
        'prompt',
        'console',
        `${jsCode}`
      );
      fn(
        (msg) => lines.push(`[alert] ${msg}`),
        (msg) => {
          const val = window.prompt(msg);
          lines.push(`[prompt] ${msg} -> ${val}`);
          return val;
        },
        fakeConsole
      );
    } catch (e) {
      lines.push(`Error: ${e.message}`);
    }

    setConsoleLines(lines.length ? lines : ['(program produced no output)']);
    setShowConsole(true);
  };

  const isCodeView = activeTab !== 'Blocks';

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.breadcrumb}>
          <span style={styles.breadcrumbLink}>Blocks</span>
          <span style={styles.breadcrumbSep}>›</span>
          <span style={styles.breadcrumbLink}>Demos</span>
          <span style={styles.breadcrumbSep}>›</span>
          <span>Code (React)</span>
        </div>

        <nav style={styles.tabs}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabClick(tab)}
              style={{
                ...styles.tab,
                ...(activeTab === tab ? styles.tabActive : {}),
              }}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div style={styles.actions}>
          <button style={styles.iconButton} title="Delete all blocks" onClick={handleTrash}>
            🗑
          </button>
          <button style={styles.runButton} title="Run program" onClick={handleRun}>
            ▶ Run
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <div
          style={{
            ...styles.workspaceWrap,
            display: isCodeView ? 'none' : 'block',
          }}
        >
          <BlocklyComponent
            ref={blocklyRef}
            toolbox={toolbox}
            initialXml={STARTER_XML}
            onWorkspaceChange={handleWorkspaceChange}
          />
        </div>

        {isCodeView && (
          <pre style={styles.codePanel}>
            <code>{code || '// (empty workspace)'}</code>
          </pre>
        )}

        {showConsole && (
          <div style={styles.console}>
            <div style={styles.consoleHeader}>
              <span>Console output</span>
              <button style={styles.consoleClose} onClick={() => setShowConsole(false)}>
                ✕
              </button>
            </div>
            <div style={styles.consoleBody}>
              {consoleLines.map((line, i) => (
                <div key={i} style={styles.consoleLine}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  app: {
    height: '100vh',
    width: '100vw',
    display: 'flex',
    flexDirection: 'column',
    background: '#fff',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '10px 16px',
    borderBottom: '1px solid #e0e0e0',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  breadcrumb: {
    fontSize: 14,
    color: '#555',
    whiteSpace: 'nowrap',
  },
  breadcrumbLink: {
    color: '#1a73e8',
    cursor: 'default',
  },
  breadcrumbSep: {
    margin: '0 6px',
    color: '#999',
  },
  tabs: {
    display: 'flex',
    gap: 2,
    flex: 1,
    flexWrap: 'wrap',
  },
  tab: {
    padding: '8px 16px',
    fontSize: 14,
    background: '#f1f3f4',
    border: '1px solid #e0e0e0',
    borderBottom: 'none',
    cursor: 'pointer',
    color: '#444',
  },
  tabActive: {
    background: '#fff',
    fontWeight: 600,
    color: '#1a73e8',
    borderBottom: '2px solid #1a73e8',
  },
  actions: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  iconButton: {
    padding: '8px 12px',
    fontSize: 16,
    background: '#fff',
    border: '1px solid #ddd',
    borderRadius: 4,
    cursor: 'pointer',
  },
  runButton: {
    padding: '8px 16px',
    fontSize: 14,
    fontWeight: 600,
    background: '#34a853',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  workspaceWrap: {
    position: 'absolute',
    inset: 0,
  },
  codePanel: {
    position: 'absolute',
    inset: 0,
    margin: 0,
    padding: 20,
    background: '#1e1e1e',
    color: '#d4d4d4',
    fontFamily: "'Fira Code', 'Consolas', monospace',",
    fontSize: 14,
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
  },
  console: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 360,
    maxHeight: 260,
    background: '#202124',
    color: '#e8eaed',
    borderRadius: 8,
    boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  consoleHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    background: '#111',
    fontSize: 13,
    fontWeight: 600,
  },
  consoleClose: {
    background: 'transparent',
    border: 'none',
    color: '#e8eaed',
    cursor: 'pointer',
    fontSize: 14,
  },
  consoleBody: {
    padding: 10,
    overflowY: 'auto',
    fontFamily: 'Consolas, monospace',
    fontSize: 13,
  },
  consoleLine: {
    padding: '2px 0',
    borderBottom: '1px solid #333',
  },
};
