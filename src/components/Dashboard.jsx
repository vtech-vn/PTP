import React, { useState, useEffect } from 'react';
import PTPChart from './PTPChart';
import EmployeeForm from './EmployeeForm';
import AnalysisPanel from './AnalysisPanel';
import ChatBot from './ChatBot';
import { calculateIntersections } from '../utils';

const DEFAULT_EMPLOYEES = [
  { id: 1, name: 'Nhân viên A (Đường Đỏ)', color: '#ef4444', values: [6, 8, 2, 5, 13] },
  { id: 2, name: 'Nhân viên B (Đường Vàng)', color: '#f59e0b', values: [2, 5, 6, 0, 1] }
];

const loadEmployees = () => {
  try {
    const saved = localStorage.getItem('ptp-employees');
    if (!saved) return DEFAULT_EMPLOYEES;
    const parsed = JSON.parse(saved);
    // Migration check: old data had values 20-65 (ages). New data uses 0-14 (indices).
    // If any value > 14, it's legacy data — reset it.
    const isLegacy = parsed.some(e => e.values.some(v => v > 14));
    if (isLegacy) {
      localStorage.removeItem('ptp-employees');
      return DEFAULT_EMPLOYEES;
    }
    return parsed;
  } catch {
    return DEFAULT_EMPLOYEES;
  }
};

const Dashboard = () => {
  const [employees, setEmployees] = useState(loadEmployees);

  const [editingId, setEditingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    localStorage.setItem('ptp-employees', JSON.stringify(employees));
  }, [employees]);

  const handleSaveEmployee = (emp) => {
    const exists = employees.find(e => e.id === emp.id);
    if (exists) {
      setEmployees(employees.map(e => e.id === emp.id ? emp : e));
    } else {
      setEmployees([...employees, emp]);
    }
    setEditingId(null);
  };

  const handleDelete = (id) => {
    setEmployees(employees.filter(e => e.id !== id));
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(selected => selected !== id));
    }
  };

  const toggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(sel => sel !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Only calculate intersections for those that are visible/selected
  const visibleEmployees = employees.filter(e => selectedIds.length === 0 || selectedIds.includes(e.id));
  const intersections = calculateIntersections(visibleEmployees);

  const editingEmployee = employees.find(e => e.id === editingId) || null;

  return (
    <>
      <div className="dashboard-layout">
      <div className="sidebar flex-col gap-6">
        <EmployeeForm 
          employeeToEdit={editingEmployee} 
          onSave={handleSaveEmployee} 
          onCancel={() => setEditingId(null)}
        />

        <div className="card">
          <h3 className="mb-4">Danh sách nhân sự ({employees.length})</h3>
          {employees.length === 0 && (
            <p style={{ color: 'var(--text-muted)' }}>Chưa có dữ liệu</p>
          )}
          <div className="flex-col gap-2">
             {employees.map(emp => (
               <div key={emp.id} className="flex justify-between items-center" style={{ padding: '0.75rem', backgroundColor: 'var(--bg-dark)', borderRadius: 'var(--radius-md)' }}>
                 <div 
                   className="flex items-center gap-2" 
                   style={{ cursor: 'pointer', flex: 1, opacity: (selectedIds.length === 0 || selectedIds.includes(emp.id)) ? 1 : 0.4 }}
                   onClick={() => toggleSelect(emp.id)}
                 >
                   <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: emp.color }}></div>
                   <span style={{ fontWeight: '500' }}>{emp.name}</span>
                 </div>
                 <div className="flex gap-2">
                   <button className="icon-btn ghost" onClick={() => setEditingId(emp.id)}>✎</button>
                   <button className="icon-btn ghost" onClick={() => handleDelete(emp.id)} style={{ color: '#ef4444' }}>✕</button>
                 </div>
               </div>
             ))}
          </div>
        </div>
        
        <AnalysisPanel 
          employees={employees} 
          selectedIds={selectedIds}
          onSelectPair={(ids) => setSelectedIds(ids)} 
        />
      </div>

      <div className="main-content">
        <PTPChart 
          employees={employees} 
          intersections={intersections}
          selectedIds={selectedIds}
        />
      </div>
    </div>
      <ChatBot employees={employees} />
    </>
  );
};

export default Dashboard;
