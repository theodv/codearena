import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { Compartment, EditorState, EditorSelection } from "@codemirror/state";
import {
  indentMore,
  indentLess,
  undo,
  redo,
  isolateHistory,
} from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
function editingOptions(readOnly: boolean) {
  return [
    EditorState.readOnly.of(readOnly),
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({
      "aria-label": readOnly ? "Flawed Python solution" : "Python code editor",
      spellcheck: "false",
      autocapitalize: "off",
      autocorrect: "off",
      inputmode: "text",
      enterkeyhint: "enter",
      translate: "no",
    }),
  ];
}
export function Editor({
  value,
  onChange,
  readOnly = false,
  showTools = true,
}: {
  value: string;
  onChange: (v: string) => void;
  readOnly?: boolean;
  showTools?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null),
    change = useRef(onChange),
    settings = useRef(new Compartment());
  change.current = onChange;
  useEffect(() => {
    if (!root.current) return;
    view.current = new EditorView({
      doc: value,
      parent: root.current,
      extensions: [
        basicSetup,
        python(),
        oneDark,
        indentUnit.of("    "),
        EditorView.lineWrapping,
        settings.current.of(editingOptions(readOnly)),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change.current(u.state.doc.toString());
        }),
        EditorView.theme({
          "&": { fontSize: "13px", backgroundColor: "#172a42" },
          ".cm-scroller": { overflow: "auto", minHeight: "290px" },
          ".cm-gutters": { backgroundColor: "#172a42", border: "none" },
          ".cm-content": { padding: "20px 0" },
        }),
      ],
    });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // Keep the view, selection, and undo history when execution temporarily locks editing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    view.current?.dispatch({
      effects: settings.current.reconfigure(editingOptions(readOnly)),
    });
  }, [readOnly]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value)
      v.dispatch({
        changes: { from: 0, to: v.state.doc.length, insert: value },
      });
  }, [value]);
  const command = (fn: (v: EditorView) => boolean) => {
    const v = view.current;
    if (!v || readOnly) return;
    fn(v);
    v.focus();
  };
  const insert = (before: string, after = "") => {
    const v = view.current;
    if (!v || readOnly) return;
    const { from, to } = v.state.selection.main,
      selected = v.state.sliceDoc(from, to);
    v.dispatch({
      changes: { from, to, insert: before + selected + after },
      selection: EditorSelection.cursor(from + before.length + selected.length),
      scrollIntoView: true,
      annotations: isolateHistory.of("full"),
    });
    v.focus();
  };
  const tools = [
    { label: "Indent", text: "Tab", action: () => command(indentMore) },
    { label: "Outdent", text: "⇤", action: () => command(indentLess) },
    {
      label: "Insert parentheses",
      text: "( )",
      action: () => insert("(", ")"),
    },
    { label: "Insert brackets", text: "[ ]", action: () => insert("[", "]") },
    { label: "Insert colon", text: ":", action: () => insert(":") },
    { label: "Insert quotes", text: '" "', action: () => insert('"', '"') },
    { label: "Undo edit", text: "Undo", action: () => command(undo) },
    { label: "Redo edit", text: "Redo", action: () => command(redo) },
  ];
  return (
    <div className="editor">
      {showTools && (
        <div className="editor-tools-slot">
          <div
            className="editor-tools"
            role="toolbar"
            aria-label="Python editing shortcuts"
          >
            {tools.map((t) => (
              <button
                key={t.label}
                type="button"
                aria-label={t.label}
                title={t.label}
                disabled={readOnly}
                onPointerDown={(e) => e.preventDefault()}
                onClick={t.action}
              >
                {t.text}
              </button>
            ))}
          </div>
        </div>
      )}
      <div ref={root} className="editor-mount" />
    </div>
  );
}
