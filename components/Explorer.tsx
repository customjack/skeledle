'use client';

import { useState } from 'react';
import { AnatomyDatabase, type Catalog } from '@/lib/services/AnatomyDatabase';
import type { AnatomicalPart } from '@/lib/models/AnatomicalPart';
import BodyDiagramSVG from './BodyDiagramSVG';
import Link from 'next/link';

export default function Explorer({ catalog }: { catalog: Catalog }) {
  const [database] = useState(() => new AnatomyDatabase(catalog));
  const [diagram, setDiagram] = useState(database.diagrams[0]);
  const [hoveredPart, setHoveredPart] = useState<AnatomicalPart | null>(null);
  const [clickedPart, setClickedPart] = useState<AnatomicalPart | null>(null);
  const diagramParts = diagram.parts;
  const displayPart = clickedPart || hoveredPart;

  const handlePartClick = (part: AnatomicalPart) => {
    setClickedPart(part === clickedPart ? null : part);
    setHoveredPart(null);
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-blue-600 mb-2">Explorer Mode</h1>
            <p className="text-gray-600">
              Hover over bones to see their names, click to pin them, and use the diagram picker to cycle through each asset.
            </p>
          </div>
          <Link
            href="/"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Game
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* SVG Diagram - Takes up 2 columns */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold mb-2">
                Interactive Anatomy Viewer
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Current Diagram:{' '}
                <span className="font-semibold text-gray-900">{diagram.label}</span>
              </p>
              {database.diagrams.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {database.diagrams.map(option => (
                    <button
                      key={option.file}
                      onClick={() => {
                        setDiagram(option);
                        setHoveredPart(null);
                        setClickedPart(null);
                      }}
                      className={`px-3 py-1 rounded-full border text-sm transition-colors ${
                        diagram === option
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {option.label}
                      <span className="ml-2 text-xs opacity-80">
                        ({option.parts.length})
                      </span>
                    </button>
                  ))}
                </div>
              )}
              <div className="bg-gray-50 rounded-lg p-4">
                <BodyDiagramSVG
                  diagram={diagram}
                  highlightedPart={displayPart}
                  pinned={!!clickedPart}
                  onHover={setHoveredPart}
                  onSelect={handlePartClick}
                />
              </div>
              <div className="mt-4 text-sm text-gray-600">
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-400 rounded"></div>
                    <span>Hover</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-400 rounded"></div>
                    <span>Clicked/Pinned</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Panel - Takes up 1 column */}
          <div className="space-y-6">
            {/* Current Part Info */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-bold mb-4">
                {displayPart ? 'Part Information' : 'Hover over a bone'}
              </h2>
              {displayPart ? (
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-gray-500">Medical Name</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {displayPart.name}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Common Name</div>
                    <div className="text-lg font-semibold">
                      {displayPart.commonName}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                    <div>
                      <div className="text-sm text-gray-500">System</div>
                      <div className="font-medium capitalize">
                        {displayPart.system}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Region</div>
                      <div className="font-medium capitalize">
                        {displayPart.region.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                  {displayPart.aliases.length > 0 && (
                    <div className="pt-3 border-t">
                      <div className="text-sm text-gray-500 mb-1">Also known as</div>
                      <div className="text-sm">
                        {displayPart.aliases.join(', ')}
                      </div>
                    </div>
                  )}
                  {clickedPart && (
                    <button
                      onClick={() => setClickedPart(null)}
                      className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
                    >
                      Unpin
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">
                  Move your mouse over the skeleton to explore different bones and see their information.
                </p>
              )}
            </div>

            {/* All Parts List */}
            <div className="bg-white p-6 rounded-lg shadow-lg max-h-96 overflow-y-auto">
              <h2 className="text-xl font-bold mb-2">
                Parts in Diagram ({diagramParts.length})
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Switch diagrams above to review other annotations.
              </p>
              <div className="space-y-1">
                {diagramParts.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No parts are associated with this diagram yet.
                  </p>
                ) : (
                  diagramParts.map((part) => (
                    <button
                      key={part.id}
                      onClick={() => handlePartClick(part)}
                      className={`w-full text-left px-3 py-2 rounded transition-colors ${
                        clickedPart?.id === part.id
                          ? 'bg-green-100 text-green-800'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium">{part.name}</div>
                      <div className="text-xs text-gray-600">{part.commonName}</div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
