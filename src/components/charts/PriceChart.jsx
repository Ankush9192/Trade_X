import React, { useState, useMemo, useRef } from 'react';
import { formatINR } from '../../utils/formatters';

export const PriceChart = ({
  history = {},
  initialRange = '1D',
  height = 280,
  showRangeSelector = true,
  onRangeChange,
}) => {
  const [selectedRange, setSelectedRange] = useState(initialRange);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const ranges = ['1D', '1W', '1M', '1Y'];

  const currentData = useMemo(() => {
    return history[selectedRange] || history['1D'] || [];
  }, [history, selectedRange]);

  const { min, max, isGain, svgPath, areaPath, pointsWithCoords } = useMemo(() => {
    if (!currentData || currentData.length === 0) {
      return { min: 0, max: 0, isGain: true, svgPath: '', areaPath: '', pointsWithCoords: [] };
    }

    const prices = currentData.map((d) => d.price);
    const minVal = Math.min(...prices);
    const maxVal = Math.max(...prices);
    const priceDiff = maxVal - minVal;
    const paddingY = priceDiff > 0 ? priceDiff * 0.1 : minVal * 0.05 || 10;
    const effectiveMin = Math.max(0, minVal - paddingY);
    const effectiveMax = maxVal + paddingY;
    const effectiveRange = effectiveMax - effectiveMin || 1;

    const firstPrice = prices[0];
    const lastPrice = prices[prices.length - 1];
    const gain = lastPrice >= firstPrice;

    // Relative SVG coordinate space: 1000 width x 300 height
    const svgWidth = 1000;
    const svgHeight = 300;
    const padX = 20;
    const padTop = 20;
    const padBottom = 30;
    const usableWidth = svgWidth - 2 * padX;
    const usableHeight = svgHeight - padTop - padBottom;

    const coords = currentData.map((item, index) => {
      const x = padX + (index / Math.max(1, currentData.length - 1)) * usableWidth;
      const y = padTop + usableHeight - ((item.price - effectiveMin) / effectiveRange) * usableHeight;
      return { ...item, x, y };
    });

    const pathD = coords.reduce((acc, pt, idx) => {
      if (idx === 0) return `M ${pt.x},${pt.y}`;
      // Smooth cubic bezier or straight lines
      const prev = coords[idx - 1];
      const cx1 = prev.x + (pt.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (pt.x - prev.x) / 2;
      const cy2 = pt.y;
      return `${acc} C ${cx1},${cy1} ${cx2},${cy2} ${pt.x},${pt.y}`;
    }, '');

    const lastPt = coords[coords.length - 1];
    const firstPt = coords[0];
    const areaD = `${pathD} L ${lastPt.x},${svgHeight - padBottom} L ${firstPt.x},${svgHeight - padBottom} Z`;

    return {
      min: minVal,
      max: maxVal,
      isGain: gain,
      svgPath: pathD,
      areaPath: areaD,
      pointsWithCoords: coords,
    };
  }, [currentData]);

  const handleRangeSelect = (r) => {
    setSelectedRange(r);
    setHoveredPoint(null);
    if (onRangeChange) onRangeChange(r);
  };

  const handleMouseMove = (e) => {
    if (!containerRef.current || pointsWithCoords.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const percentX = Math.max(0, Math.min(1, mouseX / rect.width));

    // Find closest data point
    const closestIdx = Math.round(percentX * (pointsWithCoords.length - 1));
    const point = pointsWithCoords[closestIdx];
    if (point) {
      setHoveredPoint(point);
      setHoverPosition({
        x: (point.x / 1000) * rect.width,
        y: (point.y / 300) * rect.height,
      });
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  const strokeColor = isGain ? '#10B981' : '#EF4444';
  const gradientId = `chart-gradient-${selectedRange}`;

  return (
    <div className="w-full">
      {showRangeSelector && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs text-slate-400 font-medium">
            Time Range: <span className="text-slate-200">{selectedRange}</span>
          </div>
          <div className="inline-flex p-1 bg-slate-900/80 rounded-lg border border-border">
            {ranges.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRangeSelect(r)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  selectedRange === r
                    ? 'bg-slate-800 text-white shadow-sm border border-slate-700/60'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SVG Canvas Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full cursor-crosshair select-none bg-slate-900/40 rounded-xl p-2 border border-slate-800/60"
        style={{ height }}
      >
        <svg
          viewBox="0 0 1000 300"
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.30" />
              <stop offset="70%" stopColor={strokeColor} stopOpacity="0.05" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal grid lines */}
          <line x1="20" y1="50" x2="980" y2="50" stroke="#1E293B" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="20" y1="140" x2="980" y2="140" stroke="#1E293B" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="20" y1="230" x2="980" y2="230" stroke="#1E293B" strokeDasharray="3 3" strokeWidth="1" />

          {/* Filled Area */}
          <path d={areaPath} fill={`url(#${gradientId})`} />

          {/* Line Stroke */}
          <path
            d={svgPath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active hover cross line and circle */}
          {hoveredPoint && (
            <>
              <line
                x1={hoveredPoint.x}
                y1="20"
                x2={hoveredPoint.x}
                y2="270"
                stroke="#64748B"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle
                cx={hoveredPoint.x}
                cy={hoveredPoint.y}
                r="6"
                fill="#0F172A"
                stroke={strokeColor}
                strokeWidth="3"
              />
            </>
          )}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full transform bg-slate-900 border border-slate-700/80 px-3 py-1.5 rounded-lg shadow-xl"
            style={{
              left: `${hoverPosition.x}px`,
              top: `${Math.max(30, hoverPosition.y - 12)}px`,
            }}
          >
            <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
              {hoveredPoint.time}
            </div>
            <div className="text-sm font-bold text-white font-mono">
              {formatINR(hoveredPoint.price)}
            </div>
          </div>
        )}
      </div>

      {/* Time labels below chart */}
      <div className="flex justify-between items-center px-3 pt-2 text-[11px] text-slate-500 font-mono">
        {pointsWithCoords.map((pt, idx) => {
          if (idx % 2 === 0 || idx === pointsWithCoords.length - 1) {
            return <span key={idx}>{pt.time}</span>;
          }
          return null;
        })}
      </div>
    </div>
  );
};
