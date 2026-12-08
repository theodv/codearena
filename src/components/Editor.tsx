import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { oneDark } from "@codemirror/theme-one-dark";
export function Editor({
  value,
  onChange,
  readOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  readOnly?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null),
    change = useRef(onChange);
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
        EditorView.editable.of(!readOnly),
        EditorView.contentAttributes.of({
          "aria-label": readOnly
            ? "Flawed Python solution"
            : "Python code editor",
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change.current(u.state.doc.toString());
        }),
        EditorView.theme({
          "&": { fontSize: "13px", backgroundColor: "#182d3c" },
          ".cm-scroller": { overflow: "auto", minHeight: "290px" },
          ".cm-gutters": { backgroundColor: "#182d3c", border: "none" },
          ".cm-content": { padding: "20px 0" },
        }),
      ],
    });
    return () => {
      view.current?.destroy();
      view.current = null;
    };
    // Editor remounts when mode changes; value updates below preserve cursor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readOnly]);
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value)
      v.dispatch({
        changes: { from: 0, to: v.state.doc.length, insert: value },
      });
  }, [value]);
  return <div ref={root} className="editor" />;
}
