import { useState, useRef } from 'react'
import './App.css'

const API_URL = 'http://localhost:8000/predict'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [resultUrl, setResultUrl] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }
    setError(null)
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResultUrl(null)
  }

  const handleFileChange = (e) => {
    handleFile(e.target.files[0])
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleZoneClick = () => {
    fileInputRef.current?.click()
  }

  const analyzeImage = async () => {
    if (!selectedFile) return
    setIsLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      })
      if (!response.ok) throw new Error('Detection failed — server returned an error.')
      const blob = await response.blob()
      setResultUrl(URL.createObjectURL(blob))
    } catch (err) {
      const isNetworkError = err.message === 'Failed to fetch' || err.name === 'TypeError'
      setError(
        isNetworkError
          ? 'Cannot connect to backend. Start it with: uvicorn app:app --reload (from Backend folder)'
          : err.message
      )
    } finally {
      setIsLoading(false)
    }
  }

  const reset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setResultUrl(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1 className="header__title">PotholeScan AI</h1>
        <p className="header__subtitle">
          Upload a road image and let our AI detect potholes instantly with precision bounding boxes.
        </p>
      </header>

      {/* Upload / Preview */}
      {!selectedFile ? (
        <div
          className={`upload-zone${isDragOver ? ' upload-zone--drag-over' : ''}`}
          onClick={handleZoneClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          id="upload-zone"
        >
          <svg className="upload-zone__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="upload-zone__title">Drop your road image here</p>
          <p className="upload-zone__subtitle">or click to browse — PNG, JPG, WEBP supported</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="upload-zone__input"
            id="file-input"
          />
        </div>
      ) : (
        <div className="preview-section">
          <div className="preview-header">
            <div className="preview-header__info">
              <span className="preview-header__filename">{selectedFile.name}</span>
              <span className="preview-header__size">{formatSize(selectedFile.size)}</span>
            </div>
            <button className="btn-reset" onClick={reset} id="btn-reset">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Reset
            </button>
          </div>

          <div className="image-grid">
            {/* Original Image */}
            <div className="image-card">
              <span className="image-card__label">Original</span>
              <img src={previewUrl} alt="Original road" className="image-card__img" />
            </div>

            {/* Detection Result */}
            <div className="image-card image-card--result" style={{ position: 'relative' }}>
              <span className="image-card__label">Detection Result</span>
              {resultUrl ? (
                <img src={resultUrl} alt="Detection result" className="image-card__img" />
              ) : (
                <div className="result-placeholder">
                  <svg className="result-placeholder__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                  <span>Result will appear here</span>
                </div>
              )}
              {isLoading && (
                <div className="loading-overlay">
                  <div className="loading-overlay__scanner" />
                  <div className="spinner" />
                  <span className="loading-overlay__text">Scanning for potholes…</span>
                </div>
              )}
            </div>
          </div>

          {/* Analyze Button */}
          <div className="btn-analyze-wrapper">
            <button
              className="btn-analyze"
              onClick={analyzeImage}
              disabled={isLoading}
              id="btn-analyze"
            >
              {isLoading ? (
                <>
                  <div className="spinner" />
                  Analyzing…
                </>
              ) : resultUrl ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                  </svg>
                  Re-analyze
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  Detect Potholes
                </>
              )}
            </button>
          </div>

          {error && (
            <p style={{ color: 'var(--color-danger)', textAlign: 'center', marginTop: 'var(--space-md)', fontSize: '0.9rem' }}>
              ⚠ {error}
            </p>
          )}
        </div>
      )}

      {/* Feature Cards */}
      <div className="features">
        <div className="feature-card">
          <div className="feature-card__icon">🎯</div>
          <div className="feature-card__title">High Accuracy</div>
          <p className="feature-card__desc">Custom-trained YOLOv8 model for precise pothole detection</p>
        </div>
        <div className="feature-card">
          <div className="feature-card__icon">⚡</div>
          <div className="feature-card__title">Real-time</div>
          <p className="feature-card__desc">Get detection results in seconds with optimized inference</p>
        </div>
        <div className="feature-card">
          <div className="feature-card__icon">🛡️</div>
          <div className="feature-card__title">Road Safety</div>
          <p className="feature-card__desc">Identify hazardous road conditions to improve infrastructure</p>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        PotholeScan AI · Built with YOLOv8 &amp; React
      </footer>
    </div>
  )
}

export default App
