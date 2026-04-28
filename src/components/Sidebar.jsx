function Sidebar({ documents, sessionId, onNewSession, isUploading, uploadProgress }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <h1>PDF Chat AI</h1>
        </div>
      </div>

      <div className="sidebar-section">
        <h3 className="sidebar-section-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          Documents ({documents.length})
        </h3>

        <div className="document-list">
          {documents.length === 0 && !isUploading && (
            <p className="no-docs">No documents uploaded yet</p>
          )}

          {documents.map((doc, index) => (
            <div key={index} className="document-item">
              <div className="document-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div className="document-info">
                <span className="document-name" title={doc.filename}>{doc.filename}</span>
              </div>
              <div className="document-status-dot success"></div>
            </div>
          ))}

          {isUploading && (
            <div className="document-item uploading">
              <div className="document-icon">
                <div className="upload-spinner small"></div>
              </div>
              <div className="document-info">
                <span className="document-name">Uploading...</span>
                <span className="document-meta">Processing PDF</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="session-info">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span className="session-id" title={sessionId}>
            Session: {sessionId.slice(0, 8)}...
          </span>
        </div>
        <button className="new-session-btn" onClick={onNewSession}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Session
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
