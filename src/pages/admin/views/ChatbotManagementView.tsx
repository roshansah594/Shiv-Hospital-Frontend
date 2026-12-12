import React, { useEffect, useState } from 'react';
import {
  Bot,
  Save,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Users,
  Cpu,
  DollarSign,
  ShieldAlert,
  ThumbsUp,
} from 'lucide-react';
import {
  chatApi,
  type AdminChatAnalytics,
  type AdminChatSettings,
} from '../../../api/chat';

interface ChatbotManagementViewProps {
  canEdit: boolean;
}

export const ChatbotManagementView: React.FC<ChatbotManagementViewProps> = ({ canEdit }) => {
  const [settings, setSettings] = useState<AdminChatSettings | null>(null);
  const [analytics, setAnalytics] = useState<AdminChatAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [settingsData, analyticsData] = await Promise.all([
        chatApi.getAdminSettings(),
        chatApi.getAdminAnalytics(14),
      ]);
      setSettings(settingsData);
      setAnalytics(analyticsData);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load chatbot management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings || !canEdit) return;
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const updated = await chatApi.updateAdminSettings({
        isEnabled: settings.isEnabled,
        aiProvider: settings.aiProvider,
        aiModel: settings.aiModel,
        guestDailyLimit: Number(settings.guestDailyLimit),
        patientDailyLimit: Number(settings.patientDailyLimit),
        staffDailyLimit: Number(settings.staffDailyLimit),
        maxMessagesPerConversation: Number(settings.maxMessagesPerConversation),
        maxMessageLength: Number(settings.maxMessageLength),
        maxOutputTokens: Number(settings.maxOutputTokens),
        requestsPerMinute: Number(settings.requestsPerMinute),
        cooldownSeconds: Number(settings.cooldownSeconds),
        dailyTokenBudget: Number(settings.dailyTokenBudget),
        monthlySpendingBudgetUsd: Number(settings.monthlySpendingBudgetUsd),
        retentionDaysGuest: Number(settings.retentionDaysGuest),
        retentionDaysPatient: Number(settings.retentionDaysPatient),
        welcomeMessage: settings.welcomeMessage,
      });
      setSettings(updated);
      setSavedMsg('Chatbot settings saved successfully!');
      setTimeout(() => setSavedMsg(''), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save chatbot settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !settings) {
    return (
      <div className="card" style={{ padding: '32px', border: '1px solid var(--gray-200)' }}>
        <p style={{ color: 'var(--gray-500)' }}>Loading AI Chatbot analytics and configuration...</p>
      </div>
    );
  }

  const ov = analytics?.overview;
  const totalFb = (ov?.helpfulFeedback ?? 0) + (ov?.unhelpfulFeedback ?? 0);
  const helpfulRate = totalFb > 0 ? Math.round(((ov?.helpfulFeedback ?? 0) / totalFb) * 100) : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bot size={22} color="var(--brand-teal)" />
            AI Chatbot Management &amp; Usage Analytics
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Configure daily quotas, rate limits, AI budgets, and monitor token usage, errors, and feedback
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadData} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {savedMsg && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={16} /> {savedMsg}
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {errorMsg}
        </div>
      )}

      {/* KPI Cards */}
      {ov && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px' }}>
          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>Total Conversations</span>
              <MessageSquare size={16} color="var(--brand-teal)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>{ov.totalConversations}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{ov.totalMessages} total messages</div>
          </div>

          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>Daily Active Users</span>
              <Users size={16} color="var(--brand-teal)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>{ov.dailyActiveUsers}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{ov.todayMessages} messages today</div>
          </div>

          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>Token Consumption</span>
              <Cpu size={16} color="var(--brand-teal)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>
              {(ov.totalInputTokens + ov.totalOutputTokens).toLocaleString()}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
              Today: {ov.todayTokens.toLocaleString()} tokens
            </div>
          </div>

          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>Estimated API Cost</span>
              <DollarSign size={16} color="var(--brand-orange)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>
              ${ov.monthCostUsd.toFixed(4)}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
              Total: ${ov.totalEstimatedCostUsd.toFixed(4)}
            </div>
          </div>

          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>Failures &amp; Rate Limits</span>
              <ShieldAlert size={16} color="var(--danger)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>
              {ov.failedRequests} / {ov.rateLimitHits}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Failed / 429 blocks</div>
          </div>

          <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)', fontSize: '12px' }}>
              <span>User Feedback</span>
              <ThumbsUp size={16} color="var(--success)" />
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, marginTop: '6px' }}>{helpfulRate}%</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
              {ov.helpfulFeedback} helpful · {ov.unhelpfulFeedback} unhelpful
            </div>
          </div>
        </div>
      )}

      {/* Configuration Form */}
      {settings && (
        <form
          onSubmit={handleSave}
          className="card"
          style={{
            padding: '24px',
            border: '1px solid var(--gray-200)',
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h4 style={{ margin: 0 }}>Chatbot Configuration &amp; Quotas</h4>
              <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--gray-500)' }}>
                Server provider keys are stored securely in environment variables and are never exposed here.
              </p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '14px', cursor: canEdit ? 'pointer' : 'default' }}>
              <input
                type="checkbox"
                checked={settings.isEnabled}
                disabled={!canEdit}
                onChange={(e) => setSettings({ ...settings, isEnabled: e.target.checked })}
              />
              Chatbot Enabled
            </label>
          </div>

          {/* Server Key Status Badges */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
            <span className={`badge ${settings.providerStatus.geminiConfigured ? 'badge-teal' : ''}`}>
              Gemini Key: {settings.providerStatus.geminiConfigured ? 'Configured' : 'Not Set'}
            </span>
            <span className={`badge ${settings.providerStatus.openaiConfigured ? 'badge-teal' : ''}`}>
              OpenAI Key: {settings.providerStatus.openaiConfigured ? 'Configured' : 'Not Set'}
            </span>
            <span className={`badge ${settings.providerStatus.customConfigured ? 'badge-teal' : ''}`}>
              Custom Endpoint: {settings.providerStatus.customConfigured ? 'Configured' : 'Not Set'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
            <div className="form-group">
              <label>AI Provider</label>
              <select
                className="input"
                disabled={!canEdit}
                value={settings.aiProvider}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    aiProvider: e.target.value as AdminChatSettings['aiProvider'],
                  })
                }
              >
                <option value="auto">Auto (External LLM or Built-in)</option>
                <option value="builtin">Built-in Hospital Assistant</option>
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI</option>
                <option value="openai_compatible">OpenAI-Compatible / Local</option>
              </select>
            </div>

            <div className="form-group">
              <label>AI Model</label>
              <input
                className="input"
                disabled={!canEdit}
                value={settings.aiModel}
                onChange={(e) => setSettings({ ...settings, aiModel: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Guest Daily Limit</label>
              <input
                type="number"
                min={1}
                max={500}
                className="input"
                disabled={!canEdit}
                value={settings.guestDailyLimit}
                onChange={(e) => setSettings({ ...settings, guestDailyLimit: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Patient Daily Limit</label>
              <input
                type="number"
                min={1}
                max={500}
                className="input"
                disabled={!canEdit}
                value={settings.patientDailyLimit}
                onChange={(e) => setSettings({ ...settings, patientDailyLimit: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Staff / Admin Daily Limit</label>
              <input
                type="number"
                min={1}
                max={1000}
                className="input"
                disabled={!canEdit}
                value={settings.staffDailyLimit}
                onChange={(e) => setSettings({ ...settings, staffDailyLimit: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Max Messages / Conversation</label>
              <input
                type="number"
                min={2}
                max={200}
                className="input"
                disabled={!canEdit}
                value={settings.maxMessagesPerConversation}
                onChange={(e) =>
                  setSettings({ ...settings, maxMessagesPerConversation: Number(e.target.value) })
                }
              />
            </div>

            <div className="form-group">
              <label>Max User Message Length</label>
              <input
                type="number"
                min={100}
                max={4000}
                className="input"
                disabled={!canEdit}
                value={settings.maxMessageLength}
                onChange={(e) => setSettings({ ...settings, maxMessageLength: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Max Output Tokens</label>
              <input
                type="number"
                min={64}
                max={2048}
                className="input"
                disabled={!canEdit}
                value={settings.maxOutputTokens}
                onChange={(e) => setSettings({ ...settings, maxOutputTokens: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Requests / Minute (RPM)</label>
              <input
                type="number"
                min={1}
                max={60}
                className="input"
                disabled={!canEdit}
                value={settings.requestsPerMinute}
                onChange={(e) => setSettings({ ...settings, requestsPerMinute: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Cooldown Seconds</label>
              <input
                type="number"
                min={0}
                max={60}
                className="input"
                disabled={!canEdit}
                value={settings.cooldownSeconds}
                onChange={(e) => setSettings({ ...settings, cooldownSeconds: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Daily Token Budget</label>
              <input
                type="number"
                min={1000}
                className="input"
                disabled={!canEdit}
                value={settings.dailyTokenBudget}
                onChange={(e) => setSettings({ ...settings, dailyTokenBudget: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Monthly Budget (USD)</label>
              <input
                type="number"
                step="0.5"
                min={0}
                className="input"
                disabled={!canEdit}
                value={settings.monthlySpendingBudgetUsd}
                onChange={(e) =>
                  setSettings({ ...settings, monthlySpendingBudgetUsd: Number(e.target.value) })
                }
              />
            </div>

            <div className="form-group">
              <label>Guest Retention (Days)</label>
              <input
                type="number"
                min={1}
                max={365}
                className="input"
                disabled={!canEdit}
                value={settings.retentionDaysGuest}
                onChange={(e) => setSettings({ ...settings, retentionDaysGuest: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Patient Retention (Days)</label>
              <input
                type="number"
                min={1}
                max={365}
                className="input"
                disabled={!canEdit}
                value={settings.retentionDaysPatient}
                onChange={(e) => setSettings({ ...settings, retentionDaysPatient: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Welcome Message</label>
            <textarea
              className="input"
              rows={2}
              disabled={!canEdit}
              value={settings.welcomeMessage}
              onChange={(e) => setSettings({ ...settings, welcomeMessage: e.target.value })}
            />
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Chatbot Configuration'}
              </button>
            </div>
          )}
        </form>
      )}

      {/* Daily Usage Trends */}
      {analytics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px' }}>
          <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
            <h4 style={{ marginBottom: '12px' }}>Usage Trends (Last 14 Days)</h4>
            {analytics.dailyTrends.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>No chat usage recorded yet.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--gray-200)', textAlign: 'left', color: 'var(--gray-500)' }}>
                      <th style={{ padding: '8px 6px' }}>Date</th>
                      <th style={{ padding: '8px 6px' }}>Users</th>
                      <th style={{ padding: '8px 6px' }}>Msgs</th>
                      <th style={{ padding: '8px 6px' }}>Tokens</th>
                      <th style={{ padding: '8px 6px' }}>Cost</th>
                      <th style={{ padding: '8px 6px' }}>Err/429</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.dailyTrends.map((row) => (
                      <tr key={row.date} style={{ borderBottom: '1px solid var(--gray-100)' }}>
                        <td style={{ padding: '8px 6px', fontWeight: 600 }}>{row.date}</td>
                        <td style={{ padding: '8px 6px' }}>{row.activeUsers}</td>
                        <td style={{ padding: '8px 6px' }}>{row.messages}</td>
                        <td style={{ padding: '8px 6px' }}>{row.tokens.toLocaleString()}</td>
                        <td style={{ padding: '8px 6px' }}>${row.costUsd.toFixed(4)}</td>
                        <td style={{ padding: '8px 6px' }}>
                          {row.failedRequests}/{row.rateLimitHits}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '20px', border: '1px solid var(--gray-200)' }}>
            <h4 style={{ marginBottom: '12px' }}>Recent User Feedback</h4>
            {analytics.recentFeedback.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>No feedback submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
                {analytics.recentFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--gray-50)',
                      border: '1px solid var(--gray-200)',
                      fontSize: '12.5px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                      <span style={{ color: fb.isHelpful ? 'var(--success)' : 'var(--danger)' }}>
                        {fb.isHelpful ? 'Helpful' : 'Needs Improvement'} ({fb.rating}/5)
                      </span>
                      <span style={{ color: 'var(--gray-400)', fontSize: '11px' }}>
                        {new Date(fb.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {fb.messageSnippet && (
                      <div style={{ color: 'var(--gray-600)', marginTop: '4px' }}>
                        “{fb.messageSnippet}...”
                      </div>
                    )}
                    {fb.comment && (
                      <div style={{ color: 'var(--gray-800)', marginTop: '4px', fontStyle: 'italic' }}>
                        Note: {fb.comment}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
