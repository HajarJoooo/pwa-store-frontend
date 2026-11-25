import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { PwaItem } from '../types/api';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Star,
  Download,
  Lightbulb,
  ExternalLink,
  ChevronLeft,
  RotateCcw,
  Search,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { processAiDiscoveryRequest, type AiResponse, type AiRecommendation } from '../lib/aiDiscoveryEngine';

interface ChatTurn {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  recommendations?: AiRecommendation[];
  followUpQuestion?: string;
  suggestedChips?: string[];
}

export const AiDiscoveryAssistant: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [inputPrompt, setInputPrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // أمثلة مقترحة رسمية كما هو مطلوب تماماً في متطلبات المشروع
  const examplePrompts = [
    { text: 'أريد تطبيقاً لتنظيم مهامي اليومية', icon: '🎯' },
    { text: 'أبحث عن أداة لتصميم الصور', icon: '🎨' },
    { text: 'أريد تطبيقاً لإدارة مصاريفي', icon: '💰' },
    { text: 'أحتاج إلى تطبيق تعليمي للأطفال', icon: '📚' },
  ];

  // التمرير التلقائي لأسفل المحادثة عند وصول رد جديد
  useEffect(() => {
    if (isExpanded && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isExpanded]);

  const handleSendPrompt = async (promptToSend: string) => {
    const text = promptToSend.trim();
    if (!text || loading) return;

    setIsExpanded(true);
    setInputPrompt('');

    const userMsgId = 'user_' + Date.now();
    const newMessages: ChatTurn[] = [
      ...messages,
      {
        id: userMsgId,
        sender: 'user',
        text,
      },
    ];
    setMessages(newMessages);
    setLoading(true);

    try {
      const history = newMessages.map((m) => ({
        role: m.sender,
        text: m.text,
      }));

      const aiRes: AiResponse = await processAiDiscoveryRequest(text, history);

      const assistantMsgId = 'assistant_' + Date.now();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          sender: 'assistant',
          text: aiRes.answerText,
          recommendations: aiRes.recommendations,
          followUpQuestion: aiRes.followUpQuestion,
          suggestedChips: aiRes.suggestedChips,
        },
      ]);
    } catch (err) {
      console.error('AI Discovery error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: 'error_' + Date.now(),
          sender: 'assistant',
          text: 'عذراً، حدث خطأ مؤقت أثناء تحليل الطلب. يمكنك تكرار المحاولة أو الانتقال مباشرة للبحث التقليدي.',
          suggestedChips: ['تصفح كافة التطبيقات', 'الانتقال للبحث الشامل'],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetConversation = () => {
    setMessages([]);
    setIsExpanded(false);
    setInputPrompt('');
  };

  return (
    <section className="ai-assistant-wrapper" aria-label="مساعد اكتشاف التطبيقات الذكي">
      {/* بطاقة الواجهة الرئيسية الذكية */}
      <div className="ai-assistant-card">
        {/* شريط العنوان والهوية الذكية */}
        <div className="ai-header-strip">
          <div className="ai-badge-pill">
            <Sparkles size={15} color="var(--primary)" />
            <span>AI Discovery Assistant</span>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleResetConversation}
              className="ai-reset-btn"
              title="بدء محادثة جديدة"
            >
              <RotateCcw size={13} />
              <span>محادثة جديدة</span>
            </button>
          )}
        </div>

        <div className="ai-hero-content">
          <h2 className="ai-main-title">ما التطبيق الذي تبحث عنه؟</h2>
          <p className="ai-sub-description">
            أخبرنا بما تحتاج إليه وسنساعدك في العثور على التطبيق المناسب بدقة وتوضيح سبب الترشيح.
          </p>
        </div>

        {/* حقل الإدخال الذكي */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(inputPrompt);
          }}
          className="ai-input-form-bar"
        >
          <div className="ai-input-field-wrap">
            <Sparkles size={18} color="var(--primary)" className="ai-sparkle-input-icon" />
            <input
              ref={inputRef}
              type="text"
              placeholder="اكتب بلغتك الطبيعية (مثال: أحتاج تطبيقاً يساعدني في تنظيم وقتي ومصاريفي)..."
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              className="ai-natural-text-input"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={!inputPrompt.trim() || loading}
            className="btn btn-primary ai-send-action-btn"
            title="إرسال للمساعد الذكي"
          >
            <Send size={16} />
            <span className="send-btn-label">اكتشف</span>
          </button>
        </form>

        {/* أمثلة مقترحة سريعة عند عدم بدء محادثة */}
        {messages.length === 0 && (
          <div className="ai-prompts-suggestions-row">
            <span className="suggestions-lead-label">أمثلة مقترحة للبدء:</span>
            <div className="prompts-grid">
              {examplePrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendPrompt(item.text)}
                  className="ai-prompt-chip-btn"
                >
                  <span className="chip-icon">{item.icon}</span>
                  <span className="chip-text">{item.text}</span>
                  <ChevronLeft size={14} className="chip-arrow" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* مساحة المحادثة التفاعلية وتوصيات التطبيقات */}
        {messages.length > 0 && (
          <div className="ai-conversation-stream">
            {messages.map((turn) => (
              <div key={turn.id} className={`ai-chat-bubble-turn ${turn.sender}`}>
                <div className="bubble-avatar-icon">
                  {turn.sender === 'assistant' ? <Bot size={18} /> : <User size={16} />}
                </div>

                <div className="bubble-content-block">
                  <div className="bubble-text-msg">{turn.text}</div>

                  {/* بطاقات التطبيقات الموصى بها مع سبب الترشيح */}
                  {turn.recommendations && turn.recommendations.length > 0 && (
                    <div className="ai-recommendations-list">
                      {turn.recommendations.map((rec) => (
                        <div key={rec.app.id} className="ai-rec-app-card">
                          <div className="rec-card-top-row">
                            <img
                              src={rec.app.icon_url || '/logo-icon.png'}
                              alt={rec.app.name}
                              className="rec-app-avatar"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/logo-icon.png';
                              }}
                            />

                            <div className="rec-app-title-area">
                              <div className="rec-title-header">
                                <h3 className="rec-app-name">{rec.app.name}</h3>
                                <span className="rec-app-category-badge">
                                  {rec.app.category?.name_ar || 'عام'}
                                </span>
                              </div>

                              <p className="rec-app-desc">
                                {rec.app.short_description || 'تطبيق ويب تقدمي عالي الأداء معتمد في المتجر.'}
                              </p>
                            </div>
                          </div>

                          {/* سبب الترشيح الذكي (Smart Recommendation Rationale) */}
                          <div className="ai-reason-highlight-box">
                            <Lightbulb size={16} color="var(--primary)" className="reason-icon" />
                            <div className="reason-text-content">
                              <strong>سبب الترشيح:</strong>
                              <span>{rec.reason}</span>
                            </div>
                          </div>

                          {/* الميزات البارزة في التطبيق */}
                          {rec.highlightedFeatures && rec.highlightedFeatures.length > 0 && (
                            <div className="rec-features-chips">
                              {rec.highlightedFeatures.map((feat, fIdx) => (
                                <span key={fIdx} className="feature-mini-pill">
                                  <CheckCircle size={12} color="#10b981" />
                                  <span>{feat}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* أزرار الإجراء السريع للبطاقة */}
                          <div className="rec-card-actions">
                            <Link
                              to={`/pwas/${rec.app.slug}`}
                              className="btn btn-primary btn-sm rec-action-btn"
                            >
                              <span>عرض وتثبيت التطبيق</span>
                              <ChevronLeft size={15} />
                            </Link>

                            <Link
                              to={`/pwas/${rec.app.slug}`}
                              className="btn btn-outline btn-sm rec-details-btn"
                            >
                              <span>التفاصيل</span>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* سؤال المتابعة والخيارات التفاعلية */}
                  {turn.followUpQuestion && (
                    <div className="ai-followup-container">
                      <div className="followup-question-text">
                        <HelpCircle size={15} color="var(--primary)" />
                        <span>{turn.followUpQuestion}</span>
                      </div>

                      {turn.suggestedChips && turn.suggestedChips.length > 0 && (
                        <div className="followup-chips-strip">
                          {turn.suggestedChips.map((chip, cIdx) => (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => handleSendPrompt(chip)}
                              className="followup-reply-chip"
                              disabled={loading}
                            >
                              <span>{chip}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* حالة التحميل والتفكير الذكي */}
            {loading && (
              <div className="ai-thinking-indicator-row">
                <div className="bubble-avatar-icon thinking">
                  <Sparkles size={16} className="sparkle-spin" />
                </div>
                <div className="thinking-bubble">
                  <div className="typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="thinking-text">جاري فحص التطبيقات ومطابقة احتياجك مع قاعدة البيانات...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}

        {/* تذييل المساعد: رابط مباشر للبحث التقليدي */}
        <div className="ai-footer-note-row">
          <span>تفضل البحث بنفسك؟</span>
          <Link to="/search" className="switch-to-classic-search-btn">
            <Search size={14} />
            <span>الانتقال إلى محرك البحث والتصفية الشامل</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
