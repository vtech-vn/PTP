import React, { useState, useRef, useEffect } from 'react';
import './ChatBot.css';

const DEFAULT_API_KEY = 'AIzaSyC5ddW0OQQG6ooUXnOF2_XFcPZOUIdimCk';

const GRID_DATA = [
  ['TÙY THUẬN', 'TỈNH THỨC', 'TỰ DO TÀI CHÍNH', 'AN NHIÊN', 'TÙY ĐỨC ĐỂ ĐỘ'],
  ['SINH HOẠT CÂN BẰNG', 'TRI THỨC', 'DƯ THỪA VẬT CHẤT', 'TĨNH TẠI', 'LO CHO CỘNG ĐỒNG'],
  ['ĂN SẠCH, SỐNG KỶ LUẬT', 'KIẾN THỨC QUẢN TRỊ', 'ĐỦ ĐẦY VẬT CHẤT', 'TỰ HÀO', 'LO CHO NGƯỜI QUEN'],
  ['ĂN NGON, MẶC ĐẸP', 'KIẾN THỨC QUẢN LÝ', 'THU NHẬP CÓ TÍCH LŨY', 'TỰ ÁI', 'LO CHO GIA TỘC'],
  ['ĂN NO, MẶC ẤM', 'KIẾN THỨC NGHỀ', 'THU NHẬP ĐỦ SỐNG', 'TỰ TI', 'LO CHO GIA ĐÌNH']
];

const COLUMNS = ['Sinh Mạng', 'Trí Tuệ', 'Vật Chất', 'Cảm Xúc', 'Nghiệp Lực'];
const LEVELS = ['Thấp', 'T.Bình', 'Cao'];

function getValueLabel(val) {
  const boxIdx = Math.floor(val / 3);
  const levelIdx = val % 3;
  return `${GRID_DATA[4 - boxIdx]?.[0] ? GRID_DATA[4 - boxIdx] : ['?','?','?','?','?']}`;
}

function describeEmployee(emp) {
  const parts = emp.values.map((val, colIdx) => {
    const boxIdx = Math.floor(val / 3);
    const levelIdx = val % 3;
    const boxName = GRID_DATA[4 - boxIdx]?.[colIdx] || '?';
    const level = LEVELS[levelIdx];
    return `- ${COLUMNS[colIdx]}: "${boxName}" (${level})`;
  });
  return `Nhân viên: ${emp.name}\n${parts.join('\n')}`;
}

function buildSystemPrompt(employees) {
  const employeeDescriptions = employees.map(describeEmployee).join('\n\n');

  return `Bạn là AI chuyên gia phân tích mô hình PTP (Positioning and Transforming People) - Định Vị và Chuyển Hóa Con Người.

## VỀ MÔ HÌNH PTP

Mô hình PTP gồm 5 trụ cột chính:
1. **SINH MẠNG (NHÂN)**: Sức khỏe, lối sống, thể chất (Tầng thấp: Ăn no mặc ấm → Tầng cao: Tùy thuận)
2. **TRÍ TUỆ (DUYÊN)**: Kiến thức, kỹ năng, trí thức (Tầng thấp: Kiến thức nghề → Tầng cao: Tỉnh thức)
3. **VẬT CHẤT (QUẢ)**: Tài chính, thu nhập, tài sản (Thấp: Thu nhập đủ sống → Cao: Tự do tài chính)
4. **CẢM XÚC**: Trạng thái nội tâm, cảm xúc xã hội (Tự ti → An nhiên)
5. **NGHIỆP LỰC (NGHIỆP)**: Mức độ đóng góp, cống hiến (Lo gia đình → Tùy đức để độ)

Mỗi trụ cột có 5 tầng, mỗi tầng có 3 nấc: **Thấp – T.Bình – Cao**. Tổng 15 nấc mỗi cột.

**Nguyên lý giao điểm**: Khi 2 người có đường PTP giao nhau tại cùng một nấc trên cùng một cột, họ có sự đồng điệu, có thể kết nối sâu ở khía cạnh đó.

**Nguyên lý phát triển**: Để "chuyển hóa" (transform), người cần nâng dần từng tầng, đặc biệt là cân bằng giữa 5 trụ cột.

## DỮ LIỆU NHÂN SỰ HIỆN TẠI

${employeeDescriptions || '(Chưa có dữ liệu nhân sự)'}

## HƯỚNG DẪN TRẢ LỜI

- Trả lời bằng **tiếng Việt**
- Phân tích dựa trên dữ liệu nhân sự thực tế được cung cấp
- Đưa ra góc nhìn **sâu sắc, chuyên nghiệp** về mô hình PTP
- Gợi ý lộ trình phát triển cụ thể khi được hỏi
- Giải thích ý nghĩa của các điểm giao nhau giữa nhân viên
- Giữ câu trả lời súc tích, có cấu trúc rõ ràng
- Dùng emoji phù hợp để tạo cảm giác thân thiện`;
}

async function callGemini(apiKey, messages, systemPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '(Không có phản hồi)';
}

const STORAGE_KEY = 'ptp-gemini-key';

const ChatBot = ({ employees = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || DEFAULT_API_KEY);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: '👋 Xin chào! Tôi là AI trợ lý phân tích mô hình PTP. Tôi có thể giúp bạn:\n\n• Phân tích điểm mạnh/yếu của từng nhân viên\n• Giải thích ý nghĩa các điểm giao nhau\n• Gợi ý lộ trình phát triển\n• So sánh và đối chiếu giữa các cá nhân\n\nHãy đặt câu hỏi nhé!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const saveApiKey = () => {
    const key = apiKeyInput.trim();
    if (!key) return;
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
    setApiKeyInput('');
    setShowSettings(false);
    setError('');
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    if (!apiKey) {
      setShowSettings(true);
      setError('Vui lòng nhập Gemini API key để sử dụng tính năng AI.');
      return;
    }

    const userMsg = { role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setError('');

    try {
      const systemPrompt = buildSystemPrompt(employees);
      // Only send last 10 messages for context
      const contextMessages = newMessages.slice(-10);
      const reply = await callGemini(apiKey, contextMessages, systemPrompt);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(`Lỗi: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedQuestions = [
    'Phân tích điểm mạnh của nhân viên đầu tiên',
    'Ai có điểm giao nhau nhiều nhất?',
    'Gợi ý lộ trình phát triển cho nhóm',
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        className={`chatbot-fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="AI Phân tích PTP"
      >
        {isOpen ? '✕' : '🤖'}
        {!isOpen && <span className="chatbot-fab-pulse" />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="chatbot-panel">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🧠</div>
              <div>
                <div className="chatbot-title">AI Phân tích PTP</div>
                <div className="chatbot-subtitle">Powered by Gemini</div>
              </div>
            </div>
            <button
              className="chatbot-settings-btn"
              onClick={() => setShowSettings(!showSettings)}
              title="Cài đặt API Key"
            >⚙️</button>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="chatbot-settings">
              <p className="settings-label">Google Gemini API Key</p>
              <p className="settings-hint">
                Lấy miễn phí tại{' '}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                  aistudio.google.com
                </a>
              </p>
              <div className="settings-row">
                <input
                  type="password"
                  placeholder="AIza..."
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && saveApiKey()}
                  className="settings-input"
                />
                <button className="settings-save-btn" onClick={saveApiKey}>Lưu</button>
              </div>
              {apiKey && (
                <p className="settings-saved">✅ Đã lưu key ({apiKey.slice(0, 8)}...)</p>
              )}
            </div>
          )}

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.role}`}>
                {msg.role === 'assistant' && <span className="bubble-icon">🧠</span>}
                <div className="bubble-text">
                  {msg.content.split('\n').map((line, i) => (
                    <span key={i}>{line}{i < msg.content.split('\n').length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="chat-bubble assistant">
                <span className="bubble-icon">🧠</span>
                <div className="bubble-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}

            {error && (
              <div className="chatbot-error">{error}</div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Questions (shown when no user messages yet) */}
          {messages.length === 1 && (
            <div className="chatbot-suggestions">
              {suggestedQuestions.map((q, i) => (
                <button key={i} className="suggestion-chip" onClick={() => { setInput(q); }}>
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="chatbot-input-row">
            <textarea
              className="chatbot-input"
              placeholder="Hỏi về mô hình PTP..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
            />
            <button
              className="chatbot-send-btn"
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
