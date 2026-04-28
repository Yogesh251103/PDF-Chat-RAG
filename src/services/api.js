const API_BASE = import.meta.env.VITE_API_URL !== undefined
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:8000';

export async function uploadPDFs(sessionId, files) {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  for (const file of files) {
    formData.append('files', file);
  }

  const response = await fetch(`${API_BASE}/api/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.statusText}`);
  }

  return response.json();
}

export async function sendMessage(sessionId, message, onToken, onDone, onError) {
  const response = await fetch(`${API_BASE}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, message }),
  });

  if (!response.ok) {
    throw new Error(`Chat failed: ${response.statusText}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const text = decoder.decode(value, { stream: true });
    const lines = text.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.token) {
            onToken(data.token);
          }
          if (data.done) {
            onDone();
          }
          if (data.error) {
            onError(data.error);
          }
        } catch {
          // Ignore JSON parse errors from partial chunks
        }
      }
    }
  }
}

export async function getMessages(sessionId) {
  const response = await fetch(`${API_BASE}/api/messages/${sessionId}`);
  if (!response.ok) throw new Error('Failed to fetch messages');
  return response.json();
}

export async function getDocuments(sessionId) {
  const response = await fetch(`${API_BASE}/api/documents/${sessionId}`);
  if (!response.ok) throw new Error('Failed to fetch documents');
  return response.json();
}
