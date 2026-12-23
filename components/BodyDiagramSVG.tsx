'use client';

import { useEffect, useRef, useState } from 'react';
import type { AnatomicalPart } from '@/lib/models/AnatomicalPart';
import type { Diagram } from '@/lib/models/Diagram';

interface Props {
  diagram: Diagram;
  highlightedPart?: AnatomicalPart | null;
  pinned?: boolean;
  onHover?: (part: AnatomicalPart | null) => void;
  onSelect?: (part: AnatomicalPart) => void;
}

export default function BodyDiagramSVG(props: Props) {
  return <DiagramObject key={props.diagram.file} {...props} />;
}

function DiagramObject({ diagram, highlightedPart, pinned, onHover, onSelect }: Props) {
  const [doc, setDoc] = useState<Document | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const object = useRef<HTMLObjectElement>(null);

  // A cached object may have loaded before React hydrated the Explorer.
  useEffect(() => {
    setDoc(object.current?.contentDocument ?? null);
  }, []);

  useEffect(() => {
    if (!doc || !onSelect || !onHover) return;
    const root = doc.documentElement;
    const hover = (event: Event) => onHover(diagram.partAt(event.target as Element) ?? null);
    const leave = () => onHover(null);
    const click = (event: Event) => {
      const part = diagram.partAt(event.target as Element);
      if (part) onSelect(part);
    };
    root.addEventListener('mouseover', hover);
    root.addEventListener('mouseleave', leave);
    root.addEventListener('click', click);
    return () => {
      root.removeEventListener('mouseover', hover);
      root.removeEventListener('mouseleave', leave);
      root.removeEventListener('click', click);
    };
  }, [doc, diagram, onHover, onSelect]);

  useEffect(() => {
    if (!doc) return;
    // Remove the stylesheet on change to preserve the artist's original fills and strokes.
    const style = doc.createElementNS('http://www.w3.org/2000/svg', 'style');
    const color = !onSelect ? '#ef4444' : pinned ? '#22c55e' : '#3b82f6';
    const selector = `[data-part="${highlightedPart?.id}"]`;
    style.textContent = `
      [data-part] { cursor: ${onSelect ? 'pointer' : 'default'}; }
      [data-part] .region { opacity: 0; pointer-events: all; cursor: inherit; }
      ${selector}, ${selector} * {
        fill: ${color} !important;
        stroke: ${color} !important;
        stroke-width: 1.5px !important;
        vector-effect: non-scaling-stroke;
        opacity: 1 !important;
      }
      ${selector} .region { fill-opacity: .65; }
    `;
    doc.documentElement.appendChild(style);
    return () => style.remove();
  }, [doc, highlightedPart, pinned, onSelect]);

  const caption = onSelect ? highlightedPart?.name : diagram.label;
  return (
    <div className="min-w-0">
      <div className="max-h-[75vh] overflow-auto">
        <object
          ref={object}
          data={process.env.NEXT_PUBLIC_BASE_PATH + diagram.file}
          onLoad={event => setDoc(event.currentTarget.contentDocument)}
          type="image/svg+xml"
          className={zoomed ? 'block w-[200%] h-auto' : 'block w-full h-auto max-h-[75vh]'}
          aria-label={diagram.label}
        >
          Could not load {diagram.label}.
        </object>
      </div>
      <div className="flex items-center justify-between gap-3 mt-3 text-sm text-gray-600">
        <span>{caption || (zoomed ? 'Scroll to inspect' : 'Choose a bone')}</span>
        <button type="button" className="shrink-0 rounded border px-3 py-1 text-blue-700"
          aria-pressed={zoomed} onClick={() => setZoomed(value => !value)}>
          {zoomed ? 'Fit diagram' : 'Zoom in'}
        </button>
      </div>
    </div>
  );
}
