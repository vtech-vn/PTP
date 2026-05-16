import React from 'react';
import './PTPChart.css';
import { getX, getY } from '../utils';

const GRID_DATA = [
  ['TÙY THUẬN', 'TỈNH THỨC', 'TỰ DO TÀI CHÍNH', 'AN NHIÊN', 'TÙY ĐỨC ĐỂ ĐỘ'],
  ['SINH HOẠT CÂN BẰNG', 'TRI THỨC', 'DƯ THỪA VẬT CHẤT', 'TĨNH TẠI', 'LO CHO CỘNG ĐỒNG'],
  ['ĂN SẠCH, SỐNG KỶ LUẬT', 'KIẾN THỨC QUẢN TRỊ', 'ĐỦ ĐẦY VẬT CHẤT', 'TỰ HÀO', 'LO CHO NGƯỜI QUEN'],
  ['ĂN NGON, MẶC ĐẸP', 'KIẾN THỨC QUẢN LÝ', 'THU NHẬP CÓ TÍCH LŨY', 'TỰ ÁI', 'LO CHO GIA TỘC'],
  ['ĂN NO, MẶC ẤM', 'KIẾN THỨC NGHỀ', 'THU NHẬP ĐỦ SỐNG', 'TỰ TI', 'LO CHO GIA ĐÌNH']
];

const COLUMNS = [
  { id: 'life', name: 'SINH MẠNG', sub: 'NHÂN' },
  { id: 'intellect', name: 'TRÍ TUỆ', sub: 'DUYÊN' },
  { id: 'material', name: 'VẬT CHẤT', sub: 'QUẢ' },
  { id: 'emotion', name: 'CẢM XÚC', sub: '' },
  { id: 'karma', name: 'NGHIỆP LỰC', sub: 'NGHIỆP' }
];

const Y_LABELS = [60, 50, 40, 30, 20];

// Dot positions:
// - Guide dots: at right edge of each column (X = col center + 7)
// - Line anchor: at column center (getX)
// Both use same Y from getY()
const getDotX = (colIdx) => getX(colIdx) + 7;

const PTPChart = ({ employees = [], intersections = [], selectedIds = [] }) => {
  const isSelected = (id) => selectedIds.length === 0 || selectedIds.includes(id);

  // Precompute all 75 guide dot positions (5 cols × 5 boxes × 3 levels)
  const guideDots = [];
  for (let cIdx = 0; cIdx < 5; cIdx++) {
    for (let boxIdx = 0; boxIdx < 5; boxIdx++) {
      for (let levelIdx = 0; levelIdx < 3; levelIdx++) {
        guideDots.push({
          cx: getDotX(cIdx),
          cy: getY(boxIdx * 3 + levelIdx),
          key: `g-${cIdx}-${boxIdx}-${levelIdx}`
        });
      }
    }
  }

  return (
    <div className="card">
      <div className="chart-container">
        <div className="chart-title">
          <h2>BIỂU ĐỒ PTP - ĐỊNH VỊ VÀ CHUYỂN HÓA CON NGƯỜI</h2>
          <h3>(POSITIONING AND TRANSFORMING PEOPLE)</h3>
        </div>

        <div className="chart-body">
          {/* Y Axis Labels */}
          <div className="y-axis">
            {Y_LABELS.slice().reverse().map(label => (
              <div key={label} className="y-axis-label">{label} TUỔI</div>
            ))}
          </div>

          <div className="y-axis-line"></div>
          <div className="x-axis-line"></div>

          {/* Grid Background — no CSS marker dots, they are in SVG now */}
          <div className="grid-overlay">
            {COLUMNS.map((col, cIdx) => (
              <div key={col.id} className={`grid-col col-${cIdx}`}>
                {GRID_DATA.slice().reverse().map((row, rIdx) => (
                  <div key={rIdx} className="grid-cell">
                    <div className="cell-content">{GRID_DATA[4 - rIdx][cIdx]}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* SVG Overlay */}
          <svg className="svg-layer" viewBox="0 0 100 100" preserveAspectRatio="none">

            {/* Guide dots: 3 per box, at right side of each column, in SVG space */}
            {guideDots.map(dot => (
              <circle
                key={dot.key}
                cx={dot.cx}
                cy={dot.cy}
                r="0.36"
                fill="#ef4444"
                opacity="0.85"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {/* Employee lines + their node dots — all using getDotX() to match guide dot positions */}
            {employees.map(emp => {
              const points = emp.values.map((val, idx) => `${getDotX(idx)},${getY(val)}`).join(' ');
              const opacity = isSelected(emp.id) ? 1 : 0.15;

              return (
                <g key={emp.id} style={{ opacity }}>
                  <polyline
                    points={points}
                    stroke={emp.color || '#ef4444'}
                    className="employee-line"
                    vectorEffect="non-scaling-stroke"
                  />
                  {/* Node dots at each selected guide dot position */}
                  {emp.values.map((val, idx) => (
                    <circle
                      key={idx}
                      cx={getDotX(idx)}
                      cy={getY(val)}
                      r="0.9"
                      fill={emp.color}
                      stroke="white"
                      strokeWidth="0.4"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </g>
              );
            })}

          </svg>
        </div>

        {/* X Axis Labels */}
        <div className="x-axis">
          {COLUMNS.map((col, idx) => (
            <div key={col.id} className={`x-axis-label label-c${idx}`}>
              {col.name}<br/>
              <small style={{color: 'var(--text-muted)'}}>{col.sub}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PTPChart;
