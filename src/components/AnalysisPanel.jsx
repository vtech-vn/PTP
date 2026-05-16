import React, { useMemo } from 'react';
import { calculateIntersections } from '../utils';

const AnalysisPanel = ({ employees, onSelectPair, selectedIds }) => {
  // Group intersections by pair of employees
  const pairsStats = useMemo(() => {
    if (employees.length < 2) return [];

    const allIntersections = calculateIntersections(employees);
    
    // Map like: "idA_idB" -> { empA, empB, points: [] }
    const pairMap = new Map();

    for (let pt of allIntersections) {
      const id1 = Math.min(pt.employees[0].id, pt.employees[1].id);
      const id2 = Math.max(pt.employees[0].id, pt.employees[1].id);
      const key = `${id1}_${id2}`;

      if (!pairMap.has(key)) {
        pairMap.set(key, {
          empA: id1 === pt.employees[0].id ? pt.employees[0] : pt.employees[1],
          empB: id1 === pt.employees[0].id ? pt.employees[1] : pt.employees[0],
          points: []
        });
      }
      pairMap.get(key).points.push(pt);
    }

    // Convert map to array and sort by descending points
    return Array.from(pairMap.values())
      .filter(p => p.points.length > 0)
      .sort((a, b) => b.points.length - a.points.length);

  }, [employees]);

  if (employees.length < 2) {
    return (
      <div className="card">
        <h3>Phân tích sự đồng điệu</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>
          Cần ít nhất 2 nhân viên để tìm giao điểm.
        </p>
      </div>
    );
  }

  return (
    <div className="card">
       <div className="flex justify-between items-center mb-4">
        <h3>Các cặp nhiều giao điểm nhất</h3>
        {selectedIds.length > 0 && (
          <button className="ghost" style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }} onClick={() => onSelectPair([])}>
            Bỏ chọn
          </button>
        )}
      </div>
      
      {pairsStats.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Không tìm thấy nhân viên nào có điểm giao nhau.</p>
      ) : (
        <div className="flex-col gap-2">
          {pairsStats.map((pair) => {
            const isSelected = selectedIds.includes(pair.empA.id) && selectedIds.includes(pair.empB.id) && selectedIds.length === 2;
            
            return (
              <div 
                key={`${pair.empA.id}_${pair.empB.id}`}
                style={{
                  padding: '1rem',
                  border: `1px solid ${isSelected ? '#3b82f6' : 'var(--border-subtle)'}`,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onClick={() => onSelectPair([pair.empA.id, pair.empB.id])}
              >
                <div className="flex justify-between items-center mb-2">
                  <div className="flex gap-2 items-center">
                    <span style={{ color: pair.empA.color, fontWeight: 'bold' }}>{pair.empA.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>&</span>
                    <span style={{ color: pair.empB.color, fontWeight: 'bold' }}>{pair.empB.name}</span>
                  </div>
                  <div style={{ backgroundColor: '#ef4444', color: 'white', fontWeight: 'bold', padding: '0.1rem 0.5rem', borderRadius: '1rem', fontSize: '0.85rem' }}>
                    {pair.points.length} giao điểm
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Giao tại: {pair.points.map(pt => {
                    const cols = ['Sinh mạng - Trí tuệ', 'Trí tuệ - Vật chất', 'Vật chất - Cảm xúc', 'Cảm xúc - Nghiệp lực'];
                    return cols[pt.segment];
                  }).join(', ')}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AnalysisPanel;
