import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as Blockly from 'blockly/core';
import 'blockly/blocks';
import * as En from 'blockly/msg/en';

Blockly.setLocale(En);

/**
 * BlocklyComponent
 *
 * Thin React wrapper around Blockly.inject(). It creates the workspace once,
 * resizes it on window/container resize, and disposes it on unmount.
 *
 * Exposes the underlying Blockly.WorkspaceSvg via the forwarded ref so
 * parent components can read/generate code, clear the workspace, run the
 * program, etc.
 */
const BlocklyComponent = forwardRef(function BlocklyComponent(
  { toolbox, initialXml, onWorkspaceChange, options = {} },
  ref
) {
  const blocklyDiv = useRef(null);
  const workspaceRef = useRef(null);

  useImperativeHandle(ref, () => ({
    getWorkspace: () => workspaceRef.current,
  }));

  useEffect(() => {
    if (!blocklyDiv.current) return;

    const workspace = Blockly.inject(blocklyDiv.current, {
      toolbox,
      grid: {
        spacing: 20,
        length: 3,
        colour: '#ccc',
        snap: true,
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 3,
        minScale: 0.3,
        scaleSpeed: 1.2,
      },
      trashcan: true,
      ...options,
    });

    workspaceRef.current = workspace;

    if (initialXml) {
      try {
        const dom = Blockly.utils.xml.textToDom(initialXml);
        Blockly.Xml.domToWorkspace(dom, workspace);
      } catch (e) {
        console.error('Failed to load initial workspace XML', e);
      }
    }

    const changeListener = () => {
      if (onWorkspaceChange) onWorkspaceChange(workspace);
    };
    workspace.addChangeListener(changeListener);

    const resize = () => Blockly.svgResize(workspace);
    window.addEventListener('resize', resize);
    resize();

    return () => {
      window.removeEventListener('resize', resize);
      workspace.removeChangeListener(changeListener);
      workspace.dispose();
      workspaceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={blocklyDiv}
      style={{ height: '100%', width: '100%' }}
    />
  );
});

export default BlocklyComponent;
