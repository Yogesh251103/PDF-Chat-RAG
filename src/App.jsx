import { useState, useEffect, useCallback } from 'react';
import { useSession } from './hooks/useSession';
import { uploadPDFs, sendMessage, getMessages, getDocuments } from './services/api';
import ChatWindow from './components/ChatWindow';
import MessageInput from './components/MessageInput';
import Sidebar from './components/Sidebar';

function App() {
  const { sessionId, resetSession } = useSession();
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Load existing session data
  useEffect(() => {
    loadSessionData();
  }, [sessionId]);

  const loadSessionData = async () => {
    try {
      const [msgData, docData] = await Promise.all([
        getMessages(sessionId),
        getDocuments(sessionId),
      ]);
      setMessages(msgData.messages || []);
      setDocuments(docData.documents || []);
    } catch (err) {
      console.error('Failed to load session data:', err);
    }
  };

  const showNotification = (text, type = 'info') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleUploadFiles = useCallback(async (files) => {
    setIsUploading(true);
    try {
      const result = await uploadPDFs(sessionId, files);

      const successCount = result.results.filter((r) => r.status === 'success').length;
      const errorResults = result.results.filter((r) => r.status === 'error');

      if (successCount > 0) {
        showNotification(
          `${successCount} PDF${successCount > 1 ? 's' : ''} uploaded successfully`,
          'success'
        );
      }

      if (errorResults.length > 0) {
        showNotification(
          `Failed: ${errorResults.map((r) => r.message).join(', ')}`,
          'error'
        );
      }

      // Refresh document list
      const docData = await getDocuments(sessionId);
      setDocuments(docData.documents || []);
    } catch (err) {
      showNotification(`Upload failed: ${err.message}`, 'error');
    } finally {
      setIsUploading(false);
    }
  }, [sessionId]);

  const handleSendMessage = useCallback(async (content) => {
    // Add user message immediately
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setIsLoading(true);

    // Add placeholder for assistant response
    const assistantIndex = messages.length + 1;
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      await sendMessage(
        sessionId,
        content,
        // onToken
        (token) => {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIdx = updated.length - 1;
            if (updated[lastIdx]?.role === 'assistant') {
              updated[lastIdx] = {
                ...updated[lastIdx],
                content: updated[lastIdx].content + token,
              };
            }
            return updated;
          });
        },
        // onDone
        () => {
          setIsLoading(false);
        },
        // onError
        (error) => {
          setMessages((prev) => {
            const updated = [...prev];
            const lastIdx = updated.length - 1;
            if (updated[lastIdx]?.role === 'assistant') {
              updated[lastIdx] = {
                ...updated[lastIdx],
                content: `Error: ${error}`,
              };
            }
            return updated;
          });
          setIsLoading(false);
        }
      );
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (updated[lastIdx]?.role === 'assistant') {
          updated[lastIdx] = {
            ...updated[lastIdx],
            content: `Connection error: ${err.message}`,
          };
        }
        return updated;
      });
      setIsLoading(false);
    }
  }, [sessionId, messages.length]);

  const handleNewSession = () => {
    resetSession();
    setMessages([]);
    setDocuments([]);
    showNotification('New session started', 'info');
  };

  return (
    <div className="app">
      <Sidebar
        documents={documents}
        sessionId={sessionId}
        onNewSession={handleNewSession}
        isUploading={isUploading}
      />

      <div className="main-content">
        <ChatWindow messages={messages} isLoading={isLoading && messages[messages.length - 1]?.content === ''} />
        <MessageInput
          onSendMessage={handleSendMessage}
          onUploadFiles={handleUploadFiles}
          isLoading={isLoading}
          isUploading={isUploading}
        />
      </div>

      {notification && (
        <div className={`notification ${notification.type}`}>
          <span>{notification.text}</span>
          <button onClick={() => setNotification(null)} className="notification-close">×</button>
        </div>
      )}
    </div>
  );
}

export default App;
