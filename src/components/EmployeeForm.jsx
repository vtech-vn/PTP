import React, { useState, useEffect } from 'react';

const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#14b8a6'];

const GRID_DATA = [
  ['TÙY THUẬN', 'TỈNH THỨC', 'TỰ DO TÀI CHÍNH', 'AN NHIÊN', 'TÙY ĐỨC ĐỂ ĐỘ'], // 12,13,14
  ['SINH HOẠT CÂN BẰNG', 'TRI THỨC', 'DƯ THỪA VẬT CHẤT', 'TĨNH TẠI', 'LO CHO CỘNG ĐỒNG'], // 9,10,11
  ['ĂN SẠCH, SỐNG KỶ LUẬT', 'KIẾN THỨC QUẢN TRỊ', 'ĐỦ ĐẦY VẬT CHẤT', 'TỰ HÀO', 'LO CHO NGƯỜI QUEN'], // 6,7,8
  ['ĂN NGON, MẶC ĐẸP', 'KIẾN THỨC QUẢN LÝ', 'THU NHẬP CÓ TÍCH LŨY', 'TỰ ÁI', 'LO CHO GIA TỘC'], // 3,4,5
  ['ĂN NO, MẶC ẤM', 'KIẾN THỨC NGHỀ', 'THU NHẬP ĐỦ SỐNG', 'TỰ TI', 'LO CHO GIA ĐÌNH'] // 0,1,2
];

const EmployeeForm = ({ employeeToEdit, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    id: Date.now(),
    name: '',
    color: COLORS[0],
    values: [3, 6, 1, 4, 12] // Default indices (0-14)
  });

  useEffect(() => {
    if (employeeToEdit) {
      setFormData(employeeToEdit);
    }
  }, [employeeToEdit]);

  const LABELS = ['Sinh mạng', 'Trí tuệ', 'Vật chất', 'Cảm xúc', 'Nghiệp lực'];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateValue = (index, boxIdx, levelIdx) => {
    const newVals = [...formData.values];
    newVals[index] = boxIdx * 3 + levelIdx;
    setFormData({ ...formData, values: newVals });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onSave(formData);
    setFormData({
      id: Date.now(),
      name: '',
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      values: [3, 6, 1, 4, 12]
    });
  };

  return (
    <div className="card">
      <h3 className="mb-4">
        {employeeToEdit ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
      </h3>
      <form onSubmit={handleSubmit} className="flex-col gap-4">
        <div>
          <label>Tên nhân viên</label>
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange} 
            placeholder="VD: Nguyen Van A" 
            required 
          />
        </div>

        <div>
          <label>Màu sắc</label>
          <div className="flex gap-2">
            {COLORS.map(c => (
              <div 
                key={c}
                onClick={() => setFormData({ ...formData, color: c })}
                style={{ 
                  backgroundColor: c, 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '50%',
                  cursor: 'pointer',
                  border: formData.color === c ? '2px solid white' : '1px solid transparent'
                }}
              />
            ))}
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-4">Định vị thông số (5 Cột x 15 Nấc)</label>
          <div className="flex-col gap-4">
            {LABELS.map((label, colIdx) => {
              const currentVal = formData.values[colIdx];
              const currentBoxIdx = Math.floor(currentVal / 3);
              const currentLevelIdx = currentVal % 3;

              return (
                <div key={colIdx} style={{ padding: '0.75rem', backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)' }}>
                  <div className="flex justify-between items-center mb-2">
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{label}</span>
                  </div>
                  
                  <div className="flex-col gap-2">
                    <select 
                      value={currentBoxIdx} 
                      onChange={(e) => updateValue(colIdx, parseInt(e.target.value), currentLevelIdx)}
                      style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                    >
                      {GRID_DATA.slice().reverse().map((rows, rIdx) => (
                        <option key={rIdx} value={rIdx}>{GRID_DATA[4-rIdx][colIdx]}</option>
                      ))}
                    </select>

                    <div className="flex gap-1">
                      {['Thấp', 'T.Bình', 'Cao'].map((levelName, lIdx) => (
                        <button
                          key={lIdx}
                          type="button"
                          className={currentLevelIdx === lIdx ? 'primary' : 'ghost'}
                          style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem' }}
                          onClick={() => updateValue(colIdx, currentBoxIdx, lIdx)}
                        >
                          {levelName}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button type="submit" className="primary w-full">Lưu</button>
          {employeeToEdit && (
            <button type="button" className="ghost w-full" onClick={onCancel}>Hủy</button>
          )}
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
