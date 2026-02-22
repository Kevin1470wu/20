import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import { Eraser, Pencil, Trash2, Undo } from 'lucide-react';

interface WhiteboardProps {
  width: number;
  height: number;
}

export const Whiteboard: React.FC<WhiteboardProps> = ({ width, height }) => {
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [lines, setLines] = useState<any[]>([]);
  const isDrawing = useRef(false);

  const handleMouseDown = (e: any) => {
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { tool, points: [pos.x, pos.y] }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    let lastLine = lines[lines.length - 1];
    // add point
    lastLine.points = lastLine.points.concat([point.x, point.y]);

    // replace last
    lines.splice(lines.length - 1, 1, lastLine);
    setLines(lines.concat());
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  const clearCanvas = () => setLines([]);
  const undo = () => setLines(lines.slice(0, -1));

  return (
    <div className="flex flex-col h-full bg-white rounded-[32px] shadow-xl border border-black/5 overflow-hidden">
      <div className="p-4 border-bottom border-black/5 flex items-center justify-between bg-gray-50">
        <div className="flex gap-2">
          <button
            onClick={() => setTool('pen')}
            className={`p-2 rounded-lg transition-colors ${tool === 'pen' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-200 text-gray-600'}`}
            title="画笔"
          >
            <Pencil className="w-5 h-5" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-2 rounded-lg transition-colors ${tool === 'eraser' ? 'bg-emerald-600 text-white' : 'hover:bg-gray-200 text-gray-600'}`}
            title="橡皮擦"
          >
            <Eraser className="w-5 h-5" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={undo}
            className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 transition-colors"
            title="撤销"
          >
            <Undo className="w-5 h-5" />
          </button>
          <button
            onClick={clearCanvas}
            className="p-2 rounded-lg hover:bg-rose-100 text-rose-600 transition-colors"
            title="清空"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="flex-1 bg-[#fafafa] cursor-crosshair relative">
        <Stage
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMousemove={handleMouseMove}
          onMouseup={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        >
          <Layer>
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line.points}
                stroke="#1a1a1a"
                strokeWidth={line.tool === 'eraser' ? 20 : 3}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
                globalCompositeOperation={
                  line.tool === 'eraser' ? 'destination-out' : 'source-over'
                }
              />
            ))}
          </Layer>
        </Stage>
        {lines.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <span className="text-xl font-medium text-gray-400">草稿区域</span>
          </div>
        )}
      </div>
    </div>
  );
};
