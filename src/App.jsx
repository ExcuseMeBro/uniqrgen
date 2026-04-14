import { useState, useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Download, Link, Image, Sparkles, Copy, Check, Maximize2 } from 'lucide-react'
import './App.css'

const DEFAULT_LOGO = '/user-logo.png'

function App() {
  const [url, setUrl] = useState('')
  const [logo, setLogo] = useState(DEFAULT_LOGO)
  const [qrSize, setQrSize] = useState(300)
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [transparentBg, setTransparentBg] = useState(false)
  const [logoEnabled, setLogoEnabled] = useState(true)
  const [copied, setCopied] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  
  const fileInputRef = useRef(null)

  const handleDownload = () => {
    const canvas = document.getElementById('qr-canvas')
    if (!canvas) return

    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = canvas.width
    tempCanvas.height = canvas.height
    const ctx = tempCanvas.getContext('2d')
    
    if (transparentBg) {
      ctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height)
    } else {
      ctx.fillStyle = bgColor
      ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height)
    }
    
    ctx.drawImage(canvas, 0, 0)
    
    const link = document.createElement('a')
    link.download = `qr-${Date.now()}.png`
    link.href = tempCanvas.toDataURL('image/png')
    link.click()
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (ev) => setLogo(ev.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (ev) => setLogo(ev.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragActive(true)
  }

  const handleDragLeave = () => setDragActive(false)

  const resetLogo = () => {
    setLogo(DEFAULT_LOGO)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const renderQRWithLogo = () => {
    if (!url) return null
    
    const size = qrSize
    const logoSize = Math.floor(size * 0.18)

    return (
      <div className="qr-wrapper" style={{ width: size, height: size }}>
        <QRCodeCanvas
          id="qr-canvas"
          value={url}
          size={size}
          bgColor={transparentBg ? 'transparent' : bgColor}
          fgColor={fgColor}
          level="H"
          includeMargin={false}
          imageSettings={
            logoEnabled && logo
              ? {
                  src: logo,
                  height: logoSize,
                  width: logoSize,
                  excavate: true,
                }
              : undefined
          }
        />
      </div>
    )
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-badge">
            <Sparkles size={14} />
            QR Generator
          </div>
          <h1>Universal QR Generator</h1>
          <p>Link yoki matnni QR kodga aylantiring</p>
        </header>

        <main className="main">
          <div className="generator-grid">
            <div className="controls-section">
              <div className="input-card">
                <div className="input-header">
                  <Link size={18} />
                  <span>URL yoki Matn</span>
                </div>
                <div className="url-input-wrapper">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://yoursite.com"
                    className="url-input"
                  />
                  {url && (
                    <button className="copy-btn" onClick={handleCopyLink}>
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  )}
                </div>
              </div>

              <div className="input-card">
                <div className="input-header">
                  <Image size={18} />
                  <span>Logo</span>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={logoEnabled}
                      onChange={(e) => setLogoEnabled(e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                
                <div
                  className={`logo-upload ${dragActive ? 'drag-active' : ''} ${!logoEnabled ? 'disabled' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => logoEnabled && fileInputRef.current?.click()}
                >
                  {logo ? (
                    <div className="logo-preview-wrapper">
                      <img src={logo} alt="Logo" className="logo-preview" />
                      <button className="remove-logo" onClick={(e) => { e.stopPropagation(); resetLogo(); }}>×</button>
                    </div>
                  ) : (
                    <div className="upload-placeholder">
                      <Image size={32} strokeWidth={1.5} />
                      <span>Logo yuklang yoki bu yerga tashlang</span>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  style={{ display: 'none' }}
                />
              </div>

              <div className="input-card">
                <div className="input-header">
                  <Maximize2 size={18} />
                  <span>O'lcham (px)</span>
                </div>
                <div className="size-slider-wrapper">
                  <input
                    type="range"
                    min="150"
                    max="600"
                    value={qrSize}
                    onChange={(e) => setQrSize(Number(e.target.value))}
                    className="size-slider"
                  />
                  <div className="size-value">{qrSize}px</div>
                </div>
                <div className="size-buttons">
                  {[200, 300, 400, 500].map((size) => (
                    <button
                      key={size}
                      className={qrSize === size ? 'active' : ''}
                      onClick={() => setQrSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-card colors-card">
                <div className="color-row">
                  <label>Rang</label>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                    />
                  </div>
                </div>
                <div className="color-row">
                  <label>Fon</label>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      disabled={transparentBg}
                    />
                  </div>
                </div>
                <div className="color-row transparent-row">
                  <label>Shaffof</label>
                  <label className="toggle-switch small">
                    <input
                      type="checkbox"
                      checked={transparentBg}
                      onChange={(e) => setTransparentBg(e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>

            <div className="preview-section">
              <div className="preview-card">
                <div className="preview-label">
                  <Sparkles size={16} />
                  Natijani ko'rish
                </div>
                
                <div className={`qr-preview ${!url ? 'empty' : ''} ${transparentBg ? 'transparent-preview' : ''}`}>
                  {url ? (
                    renderQRWithLogo()
                  ) : (
                    <div className="empty-state">
                      <Maximize2 size={40} strokeWidth={1.5} />
                      <p>QR kodni ko'rish uchun URL kiriting</p>
                    </div>
                  )}
                </div>

                <button
                  className="download-btn"
                  onClick={handleDownload}
                  disabled={!url}
                >
                  <Download size={20} />
                  Yuklab olish
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="footer">
          <p>
            developed by{' '}
            <a href="https://brodev.uz" target="_blank" rel="noreferrer">
              BroSultan
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App