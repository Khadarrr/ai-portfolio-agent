'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { useEffect, useRef, useState } from 'react';
import { DynamicScene } from './components/DynamicScene';

const suggestedPrompts = [
  { title: 'Turn an idea into a project', prompt: 'Help me turn a small idea into a project.' },
  { title: 'Work through a problem', prompt: 'Help me think through a problem step by step.' },
  { title: 'Explain something curious', prompt: 'Explain something interesting that most people overlook.' },
];

export default function Home() {
  const { messages, sendMessage, status, error, clearError, stop, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: '/api' }),
  });
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);

  const isGenerating = status === 'submitted' || status === 'streaming';
  const sceneMood = status === 'submitted' ? 'thinking' : status === 'streaming' ? 'responding' : 'idle';
  const sceneLabel = sceneMood === 'thinking' ? 'Thinking' : sceneMood === 'responding' ? 'Replying' : 'Ready';
  const latestAssistant = [...messages].reverse().find((message) => message.role === 'assistant');
  const latestAssistantText = latestAssistant?.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n') ?? '';

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, status]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function submitPrompt(prompt: string) {
    const text = prompt.trim();
    if (!text || isGenerating) return;

    clearError();
    setNotice('');
    sendMessage({ text });
    setInput('');
  }

  async function copyLatestReply() {
    try {
      await navigator.clipboard.writeText(latestAssistantText);
      setNotice('Copied.');
    } catch {
      setNotice('Clipboard access is unavailable in this browser.');
    }
  }

  function toggleSpeech() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setNotice('Voice playback is not supported in this browser.');
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(latestAssistantText);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setNotice('Voice playback could not be completed.');
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setNotice('');
  }

  function clearConversation() {
    stop();
    setMessages([]);
    clearError();
    setInput('');
    setNotice('');
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Luma home">luma</Link>
        <button
          className="new-chat"
          type="button"
          onClick={clearConversation}
          aria-label="Start a new conversation"
          title="New conversation"
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 4v12M4 10h12" />
          </svg>
          <span>New chat</span>
        </button>
      </header>

      <main className="workspace">
        <section className="experience" aria-labelledby="hero-title">
          <div className="scene-layer" aria-label="Interactive 3D visualization">
            <DynamicScene mood={sceneMood} />
          </div>

          <div className="hero-content">
            <h1 id="hero-title">Ideas,<br />in motion<span>.</span></h1>
            <p className="hero-description">
              A quiet place to ask, explore, and make your next thing.
            </p>
            <div className="suggestions" aria-label="Suggested prompts">
              {suggestedPrompts.map((suggestion) => (
                <button
                  className="suggestion"
                  key={suggestion.title}
                  type="button"
                  onClick={() => submitPrompt(suggestion.prompt)}
                  disabled={isGenerating}
                >
                  {suggestion.title}
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
          </div>

          <div className="scene-caption" aria-live="polite">
            <span className="scene-mood"><span />{sceneLabel}</span>
            <span className="scene-interaction-hint">Drag to explore</span>
          </div>
        </section>

        <section className="chat-panel" aria-label="Conversation with Luma">
          <div className="chat-heading">
            <h2>Conversation</h2>
            <span className="model-label">Gemini</span>
          </div>

          <div className="messages-scroll" ref={messagesRef} aria-live="polite" aria-relevant="additions text">
            {messages.length === 0 ? (
              <div className="welcome-state">
                <h3>What are you thinking about?</h3>
                <p>Ask a question, explore an idea, or start building.</p>
              </div>
            ) : (
              <div className="message-list">
                {messages.map((message) => {
                  const text = message.parts
                    .filter((part) => part.type === 'text')
                    .map((part) => part.text)
                    .join('\n');

                  if (!text) return null;

                  const isUser = message.role === 'user';
                  const isLatestAssistant = message.id === latestAssistant?.id;

                  return (
                    <article
                      className={`message ${isUser ? 'message-user' : 'message-assistant'}`}
                      key={message.id}
                    >
                      <div className="message-content">
                        <div className="message-label">{isUser ? 'You' : 'Luma'}</div>
                        <div className={`message-bubble ${isUser ? 'user-bubble' : 'assistant-bubble'}`}>
                          {isUser ? text : <Markdown>{text}</Markdown>}
                        </div>
                        {isLatestAssistant && !isGenerating && (
                          <div className="reply-actions">
                            <button type="button" onClick={copyLatestReply} aria-label="Copy latest reply">
                              Copy
                            </button>
                            <button
                              type="button"
                              onClick={toggleSpeech}
                              aria-label={speaking ? 'Stop reading reply' : 'Read reply aloud'}
                            >
                              {speaking ? 'Stop voice' : 'Listen'}
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {status === 'submitted' && (
              <div className="thinking-indicator" role="status">
                <span className="thinking-dots"><i /><i /><i /></span>
                <span>Thinking</span>
              </div>
            )}

            {error && (
              <div className="chat-error" role="alert">
                <span>Something went wrong. {error.message}</span>
                <button type="button" onClick={clearError} aria-label="Dismiss error">×</button>
              </div>
            )}
          </div>

          <div className="composer-wrap">
            {notice && <p className="composer-notice" role="status">{notice}</p>}
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                submitPrompt(input);
              }}
            >
              <label className="visually-hidden" htmlFor="chat-input">Write your message</label>
              <textarea
                id="chat-input"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setNotice('');
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="Write a message..."
                rows={2}
                maxLength={2000}
                disabled={isGenerating}
              />
              <div className="composer-footer">
                <span className="composer-hint">Shift + Enter for a new line</span>
                <div className="composer-actions">
                  {input.length > 0 && <span className="character-count">{input.length}/2000</span>}
                  {isGenerating ? (
                    <button className="send-button stop-button" type="button" onClick={stop} aria-label="Stop generating">
                      <span className="stop-square" />
                    </button>
                  ) : (
                    <button className="send-button" type="submit" disabled={!input.trim()} aria-label="Send message">
                      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M3 10h13m-5-5 5 5-5 5" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
