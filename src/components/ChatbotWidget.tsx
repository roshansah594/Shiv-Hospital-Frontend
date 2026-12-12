import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageCircle,
  X,
  Minus,
  Maximize2,
  Send,
  Trash2,
  History,
  Plus,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  CalendarCheck,
  ExternalLink,
  Phone,
  Stethoscope,
} from 'lucide-react';
import {
  chatApi,
  type ChatConversationSummary,
  type ChatMessageItem,
  type ChatUsageSummary,
} from '../api/chat';
import { useAuth } from '../context/AuthContext';
import './ChatbotWidget.css';

const QUICK_STARTERS = [
  'What are your hospital hours and address?',
  'I want to book an appointment',
  'Find a Cardiologist',
  'How do I access the Patient Portal?',
];

const ACTIVE_CONVERSATION_KEY = 'shiv_chat_active_conversation';

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatResetTime(iso?: string): string {
  if (!iso) return 'tomorrow';
  const date = new Date(iso);
  if (isNaN(date.getTime())) return 'tomorrow';
  return `tomorrow at ${date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

/** Safe text formatter supporting **bold**, *italic*, and line breaks without innerHTML */
function renderSafeMessageText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return <em key={partIdx}>{part.slice(1, -1)}</em>;
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export default function ChatbotWidget() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [usage, setUsage] = useState<ChatUsageSummary | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(() => {
    try {
      return sessionStorage.getItem(ACTIVE_CONVERSATION_KEY) || undefined;
    } catch {
      return undefined;
    }
  });
  const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedbackGiven, setFeedbackGiven] = useState<Record<number, 'up' | 'down'>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const refreshUsageAndHistory = async () => {
    try {
      const [usageData, convList] = await Promise.all([
        chatApi.getUsage(),
        chatApi.listConversations().catch(() => [] as ChatConversationSummary[]),
      ]);
      setUsage(usageData);
      setConversations(convList);
    } catch {
      // Keep UI functional even if backend is temporarily unreachable
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    refreshUsageAndHistory();
  }, [isOpen, isAuthenticated, user?.id]);

  // Restore active conversation when opening widget
  useEffect(() => {
    if (!isOpen || !conversationId || messages.length > 0) return;
    setLoadingHistory(true);
    chatApi
      .getConversation(conversationId)
      .then((detail) => {
        setMessages(detail.messages);
      })
      .catch(() => {
        setConversationId(undefined);
        try {
          sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);
        } catch {
          // ignore
        }
      })
      .finally(() => setLoadingHistory(false));
  }, [isOpen, conversationId]);

  // Reset active conversation if user signs in/out so guest/auth scopes never mix
  useEffect(() => {
    setConversationId(undefined);
    setMessages([]);
    setErrorMsg(null);
    try {
      sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, isOpen, isMinimized]);

  const selectConversation = async (id: string) => {
    setLoadingHistory(true);
    setErrorMsg(null);
    try {
      const detail = await chatApi.getConversation(id);
      setConversationId(detail.id);
      setMessages(detail.messages);
      setShowHistory(false);
      try {
        sessionStorage.setItem(ACTIVE_CONVERSATION_KEY, detail.id);
      } catch {
        // ignore
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load conversation.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleNewConversation = () => {
    setConversationId(undefined);
    setMessages([]);
    setErrorMsg(null);
    setShowHistory(false);
    try {
      sessionStorage.removeItem(ACTIVE_CONVERSATION_KEY);
    } catch {
      // ignore
    }
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await chatApi.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (conversationId === id) {
        handleNewConversation();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete conversation.');
    }
  };

  const handleClearCurrentConversation = async () => {
    if (conversationId) {
      try {
        await chatApi.deleteConversation(conversationId);
        setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      } catch {
        // Still clear local view cleanly
      }
    }
    handleNewConversation();
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    const maxLen = usage?.maxMessageLength ?? 1000;
    if (text.length > maxLen) {
      setErrorMsg(`Please keep messages under ${maxLen} characters.`);
      return;
    }

    if (usage && usage.remainingToday <= 0) {
      setErrorMsg(
        `You have reached your daily chat limit. Your chat access will reset ${formatResetTime(usage.resetAt)}. You can still explore our hospital services and book appointments through the website.`
      );
      return;
    }

    setErrorMsg(null);
    if (!overrideText) setInput('');
    setSending(true);

    const optimisticUser: ChatMessageItem = {
      id: -Date.now(),
      sender: 'USER',
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await chatApi.sendMessage(text, conversationId);
      setConversationId(res.conversationId);
      try {
        sessionStorage.setItem(ACTIVE_CONVERSATION_KEY, res.conversationId);
      } catch {
        // ignore
      }
      setUsage(res.usage);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        res.userMessage,
        res.assistantMessage,
      ]);
      chatApi.listConversations().then(setConversations).catch(() => {});
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach Shiv Hospital Assistant right now. Please try again shortly.'
      );
      if (!overrideText) setInput(text);
      refreshUsageAndHistory();
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFeedback = async (msg: ChatMessageItem, isHelpful: boolean) => {
    if (!conversationId || msg.id <= 0) return;
    setFeedbackGiven((prev) => ({ ...prev, [msg.id]: isHelpful ? 'up' : 'down' }));
    try {
      await chatApi.submitFeedback({
        conversationId,
        messageId: msg.id,
        isHelpful,
      });
    } catch {
      // ignore non-critical feedback error
    }
  };

  const dailyLimitReached = Boolean(usage && usage.remainingToday <= 0);
  const maxLen = usage?.maxMessageLength ?? 1000;
  const welcomeText =
    usage?.welcomeMessage ||
    'Hello! Welcome to Shiv Hospital Pvt. Ltd. How can I help you find doctors, book appointments, or navigate our services today?';

  if (!isOpen) {
    return (
      <button
        type="button"
        className="shiv-chat-launcher"
        onClick={() => {
          setIsOpen(true);
          setIsMinimized(false);
        }}
        aria-label="Open Shiv Hospital Virtual Assistant"
      >
        <span className="shiv-chat-launcher__badge" />
        <MessageCircle size={20} />
        <span>Ask Shiv Hospital</span>
      </button>
    );
  }

  if (isMinimized) {
    return (
      <div className="shiv-chat-minimized" role="region" aria-label="Minimized Shiv Hospital Assistant">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Stethoscope size={18} />
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>Shiv Hospital Assistant</div>
            {usage && (
              <div style={{ fontSize: '11px', opacity: 0.85 }}>
                {usage.remainingToday}/{usage.dailyLimit} messages left today
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={() => setIsMinimized(false)}
            aria-label="Restore chat"
            title="Restore"
          >
            <Maximize2 size={15} />
          </button>
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Close chat"
            title="Close"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="shiv-chat-window" role="dialog" aria-label="Shiv Hospital Virtual Assistant">
      {/* Header */}
      <div className="shiv-chat-header">
        <div className="shiv-chat-header__title">
          <div className="shiv-chat-header__avatar">
            <Stethoscope size={19} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="shiv-chat-header__name">Shiv Hospital Assistant</div>
            <div className="shiv-chat-header__sub">
              {usage?.userType === 'PATIENT'
                ? 'Patient Portal Session'
                : usage?.userType === 'STAFF' || usage?.userType === 'ADMIN'
                  ? 'Hospital Staff Session'
                  : '24/7 Virtual Helpdesk'}
            </div>
          </div>
        </div>

        <div className="shiv-chat-header__actions">
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={() => setShowHistory((prev) => !prev)}
            title="Conversation History"
            aria-label="Toggle conversation history"
          >
            <History size={15} />
          </button>
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={handleClearCurrentConversation}
            title="Clear / New Conversation"
            aria-label="Clear conversation"
          >
            <Trash2 size={15} />
          </button>
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={() => setIsMinimized(true)}
            title="Minimize"
            aria-label="Minimize chat"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            className="shiv-chat-icon-btn"
            onClick={() => setIsOpen(false)}
            title="Close"
            aria-label="Close chat"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Quota & Status Bar */}
      <div className="shiv-chat-status-bar">
        <span>
          {usage
            ? `${usage.remainingToday} of ${usage.dailyLimit} daily messages remaining`
            : 'Connecting to Shiv Hospital...'}
        </span>
        {conversationId && (
          <button
            type="button"
            onClick={handleNewConversation}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--brand-teal)',
              fontWeight: 700,
              fontSize: '11.5px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Plus size={12} /> New Chat
          </button>
        )}
      </div>

      {/* History Drawer OR Messages */}
      {showHistory ? (
        <div className="shiv-chat-history-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '13px', color: 'var(--gray-800)' }}>
              Recent Conversations ({conversations.length})
            </strong>
            <button
              type="button"
              className="shiv-chat-chip"
              onClick={handleNewConversation}
            >
              <Plus size={12} /> New Chat
            </button>
          </div>
          {conversations.length === 0 ? (
            <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginTop: '12px' }}>
              No saved conversations yet. Start chatting below!
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`shiv-chat-history-item ${conv.id === conversationId ? 'active' : ''}`}
                onClick={() => selectConversation(conv.id)}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--gray-800)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {conv.title || 'Hospital Inquiry'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
                    {conv.messageCount} msgs · {new Date(conv.lastMessageAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleDeleteConversation(conv.id, e)}
                  title="Delete conversation"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--gray-400)',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="shiv-chat-messages">
          {/* Welcome Message */}
          <div className="shiv-chat-msg shiv-chat-msg--assistant">
            <div className="shiv-chat-bubble shiv-chat-bubble--assistant">
              {welcomeText}
              {messages.length === 0 && (
                <div className="shiv-chat-chips">
                  {QUICK_STARTERS.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      className="shiv-chat-chip"
                      onClick={() => handleSend(starter)}
                      disabled={sending || dailyLimitReached}
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="shiv-chat-meta">
              <span>Shiv Hospital Assistant</span>
            </div>
          </div>

          {loadingHistory && (
            <div style={{ fontSize: '12px', color: 'var(--gray-400)', textAlign: 'center' }}>
              Loading conversation history...
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.sender === 'USER';
            const meta = msg.metadata;
            const fbState = feedbackGiven[msg.id];
            return (
              <div
                key={msg.id}
                className={`shiv-chat-msg ${isUser ? 'shiv-chat-msg--user' : 'shiv-chat-msg--assistant'}`}
              >
                <div
                  className={`shiv-chat-bubble ${
                    isUser
                      ? 'shiv-chat-bubble--user'
                      : meta?.isEmergency
                        ? 'shiv-chat-bubble--assistant shiv-chat-bubble--emergency'
                        : 'shiv-chat-bubble--assistant'
                  }`}
                >
                  {renderSafeMessageText(msg.content)}

                  {/* Emergency Call Action */}
                  {meta?.isEmergency && (
                    <div className="shiv-chat-chips">
                      <a
                        href="tel:+9779111111111"
                        className="shiv-chat-chip"
                        style={{ background: '#dc2626', color: '#fff', borderColor: '#dc2626' }}
                      >
                        <Phone size={12} /> Call Emergency (+977-9111111111)
                      </a>
                    </div>
                  )}

                  {/* Doctor Discovery Cards */}
                  {meta?.doctors && meta.doctors.length > 0 && (
                    <div className="shiv-chat-card-list">
                      {meta.doctors.map((doc) => (
                        <div key={doc.id} className="shiv-chat-mini-card">
                          <div style={{ fontWeight: 700, color: 'var(--gray-900)' }}>{doc.name}</div>
                          <div style={{ color: 'var(--gray-500)', fontSize: '11.5px' }}>
                            {doc.specialty}
                            {doc.consultationFee ? ` · Fee: ₹${doc.consultationFee}` : ''}
                            {doc.accepting ? ' · Accepting Patients' : ' · Not Accepting'}
                          </div>
                          {doc.accepting && (
                            <div style={{ marginTop: '5px' }}>
                              <button
                                type="button"
                                className="shiv-chat-chip"
                                onClick={() =>
                                  handleSend(`Check available slots for ${doc.name} (ID ${doc.id}) tomorrow`)
                                }
                                disabled={sending || dailyLimitReached}
                              >
                                Check Slots
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Available Slot Chips */}
                  {meta?.availableSlots && meta.availableSlots.slots.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gray-600)' }}>
                        Tap a slot for {meta.availableSlots.doctorName} ({meta.availableSlots.date}):
                      </div>
                      <div className="shiv-chat-chips">
                        {meta.availableSlots.slots.slice(0, 8).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            className="shiv-chat-chip shiv-chat-chip--slot"
                            onClick={() => handleSend(`I prefer ${slot}`)}
                            disabled={sending || dailyLimitReached}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Persisted Booking Confirmation Card */}
                  {meta?.appointmentConfirmation && (
                    <div className="shiv-chat-booking-confirm">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                        <CalendarCheck size={15} /> Appointment Confirmed
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <strong>ID:</strong> {meta.appointmentConfirmation.appointmentNumber}
                        {meta.appointmentConfirmation.tokenNumber && (
                          <> · <strong>Token:</strong> {meta.appointmentConfirmation.tokenNumber}</>
                        )}
                      </div>
                      <div>
                        <strong>Doctor:</strong> {meta.appointmentConfirmation.doctorName}
                      </div>
                      <div>
                        <strong>When:</strong> {meta.appointmentConfirmation.dateTime}
                      </div>
                    </div>
                  )}

                  {/* Verified Internal Navigation Links */}
                  {meta?.links && meta.links.length > 0 && (
                    <div className="shiv-chat-chips">
                      {meta.links.map((lnk) => (
                        <button
                          key={lnk.path}
                          type="button"
                          className="shiv-chat-chip"
                          onClick={() => navigate(lnk.path)}
                        >
                          <ExternalLink size={11} /> {lnk.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shiv-chat-meta">
                  <span>{formatMessageTime(msg.createdAt)}</span>
                  {!isUser && msg.id > 0 && conversationId && (
                    <>
                      <button
                        type="button"
                        className={`shiv-chat-feedback-btn ${fbState === 'up' ? 'selected' : ''}`}
                        onClick={() => handleFeedback(msg, true)}
                        title="Helpful"
                        aria-label="Mark response helpful"
                      >
                        <ThumbsUp size={12} />
                      </button>
                      <button
                        type="button"
                        className={`shiv-chat-feedback-btn ${fbState === 'down' ? 'selected' : ''}`}
                        onClick={() => handleFeedback(msg, false)}
                        title="Not helpful"
                        aria-label="Mark response not helpful"
                      >
                        <ThumbsDown size={12} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="shiv-chat-msg shiv-chat-msg--assistant">
              <div className="shiv-chat-typing" aria-label="Assistant is typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Daily Limit Banner */}
      {dailyLimitReached && (
        <div className="shiv-chat-alert shiv-chat-alert--limit">
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <div>
            You have reached your daily chat limit. Access resets {formatResetTime(usage?.resetAt)}.{' '}
            <button
              type="button"
              onClick={() => navigate('/appointments')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--brand-teal-dark)',
                fontWeight: 700,
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Book on Website
            </button>
          </div>
        </div>
      )}

      {/* Friendly Error Notification */}
      {errorMsg && !dailyLimitReached && (
        <div className="shiv-chat-alert shiv-chat-alert--error">
          <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
          <div style={{ flex: 1 }}>{errorMsg}</div>
        </div>
      )}

      {/* Input Area */}
      <div className="shiv-chat-input-area">
        <div className="shiv-chat-input-row">
          <textarea
            className="shiv-chat-textarea"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              dailyLimitReached
                ? 'Daily chat limit reached — resets tomorrow'
                : usage && !usage.chatbotEnabled
                  ? 'Assistant is currently paused for maintenance'
                  : 'Ask about doctors, hours, or appointments...'
            }
            disabled={sending || dailyLimitReached || Boolean(usage && !usage.chatbotEnabled)}
            aria-label="Type your message"
          />
          <button
            type="button"
            className="shiv-chat-send-btn"
            onClick={() => handleSend()}
            disabled={
              sending ||
              !input.trim() ||
              dailyLimitReached ||
              Boolean(usage && !usage.chatbotEnabled)
            }
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </div>
        <div className="shiv-chat-footer-meta">
          <span>General info only — not medical advice</span>
          <span>
            {input.length}/{maxLen}
          </span>
        </div>
      </div>
    </div>
  );
}
