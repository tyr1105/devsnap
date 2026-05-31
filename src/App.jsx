import { useState, useRef, useCallback } from 'react'
import { toPng } from 'html-to-image'

// Gradient presets
const GRADIENTS = [
  { name: 'Sunset', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Ocean', value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { name: 'Forest', value: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { name: 'Night', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Fire', value: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)' },
  { name: 'Galaxy', value: 'linear-gradient(135deg, #0c0c1d 0%, #1a1a3e 50%, #4a1942 100%)' },
  { name: 'Candy', value: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)' },
  { name: 'Mint', value: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)' },
  { name: 'Aurora', value: 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)' },
  { name: 'Rose', value: 'linear-gradient(135deg, #fecfef 0%, #ff9a9e 100%)' },
  { name: 'Storm', value: 'linear-gradient(135deg, #2b5876 0%, #4e4376 100%)' },
  { name: 'Ember', value: 'linear-gradient(135deg, #ff6a00 0%, #ee0979 100%)' },
]

// Theme presets
const THEMES = {
  'One Dark': { bg: '#282c34', text: '#abb2bf', keyword: '#c678dd', string: '#98c379', comment: '#5c6370', function: '#61afef', number: '#d19a66', operator: '#56b6c2', variable: '#e06c75' },
  'Dracula': { bg: '#282a36', text: '#f8f8f2', keyword: '#ff79c6', string: '#f1fa8c', comment: '#6272a4', function: '#50fa7b', number: '#bd93f9', operator: '#ff79c6', variable: '#f8f8f2' },
  'Nord': { bg: '#2e3440', text: '#d8dee9', keyword: '#81a1c1', string: '#a3be8c', comment: '#616e88', function: '#88c0d0', number: '#b48ead', operator: '#81a1c1', variable: '#d8dee9' },
  'Solarized': { bg: '#002b36', text: '#839496', keyword: '#859900', string: '#2aa198', comment: '#586e75', function: '#268bd2', number: '#d33682', operator: '#859900', variable: '#b58900' },
  'GitHub Dark': { bg: '#0d1117', text: '#c9d1d9', keyword: '#ff7b72', string: '#a5d6ff', comment: '#8b949e', function: '#d2a8ff', number: '#79c0ff', operator: '#ff7b72', variable: '#ffa657' },
  'Monokai': { bg: '#272822', text: '#f8f8f2', keyword: '#f92672', string: '#e6db74', comment: '#75715e', function: '#a6e22e', number: '#ae81ff', operator: '#f92672', variable: '#fd971f' },
}

const DEFAULT_CODE = `function fibonacci(n) {
  if (n <= 1) return n;
  
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  
  return curr;
}

// Generate first 10 Fibonacci numbers
const result = Array.from(
  { length: 10 }, 
  (_, i) => fibonacci(i)
);

console.log(result);
// [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]`

const WINDOW_STYLES = {
  mac: { dots: ['#ff5f57', '#ffbd2e', '#28c840'], style: 'rounded' },
  windows: { dots: undefined, style: 'square' },
  minimal: { dots: undefined, style: 'minimal' },
}

function highlightCode(code, theme) {
  const lines = code.split('\n')
  return lines.map((line, i) => {
    let highlighted = line
      .replace(/(\/\/.*)/g, `<span style="color:${theme.comment}">$1</span>`)
      .replace(/(\/\*[\s\S]*?\*\/)/g, `<span style="color:${theme.comment}">$1</span>`)
      .replace(/\b(function|const|let|var|return|if|else|for|while|class|import|export|default|from|async|await|new|typeof|instanceof)\b/g, `<span style="color:${theme.keyword}">$1</span>`)
      .replace(/(["'`])(.*?)\1/g, `<span style="color:${theme.string}">$1$2$1</span>`)
      .replace(/\b(\d+\.?\d*)\b/g, `<span style="color:${theme.number}">$1</span>`)
      .replace(/\b([a-zA-Z_]\w*)\s*\(/g, `<span style="color:${theme.function}">$1</span>(`)
    return { num: i + 1, html: highlighted }
  })
}

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE)
  const [gradient, setGradient] = useState(GRADIENTS[5])
  const [theme, setTheme] = useState('One Dark')
  const [windowStyle, setWindowStyle] = useState('mac')
  const [padding, setPadding] = useState(40)
  const [showLineNumbers, setShowLineNumbers] = useState(true)
  const [title, setTitle] = useState('fibonacci.js')
  const [fontSize, setFontSize] = useState(14)
  const [borderRadius, setBorderRadius] = useState(12)
  const [shadow, setShadow] = useState(true)
  const [exporting, setExporting] = useState(false)
  const snapRef = useRef(null)

  const currentTheme = THEMES[theme]
  const winStyle = WINDOW_STYLES[windowStyle]
  const lines = highlightCode(code, currentTheme)

  const exportImage = useCallback(async () => {
    if (!snapRef.current) return
    setExporting(true)
    try {
      const dataUrl = await toPng(snapRef.current, {
        pixelRatio: 2,
        quality: 1,
      })
      const link = document.createElement('a')
      link.download = 'devsnap-code.png'
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('Export failed:', err)
    }
    setExporting(false)
  }, [])

  const copyToClipboard = useCallback(async () => {
    if (!snapRef.current) return
    try {
      const dataUrl = await toPng(snapRef.current, { pixelRatio: 2 })
      const blob = await (await fetch(dataUrl)).blob()
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      alert('Copied to clipboard!')
    } catch (err) {
      console.error('Copy failed:', err)
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📸</span>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">DevSnap</h1>
              <p className="text-xs text-gray-500">Beautiful Code Screenshots</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copyToClipboard} className="px-4 py-2 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">📋 Copy</button>
            <button onClick={exportImage} disabled={exporting} className="px-4 py-2 text-sm bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 rounded-lg transition-colors font-medium disabled:opacity-50">
              {exporting ? '⏳ Exporting...' : '⬇ Export PNG'}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Preview */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-gray-400">Preview</h2>
            <span className="text-xs text-gray-600">Drag to adjust</span>
          </div>
          <div ref={snapRef} className="flex items-center justify-center min-h-[400px]" style={{ background: gradient.value, padding: `${padding + 20}px` }}>
            <div className={`overflow-hidden ${shadow ? 'shadow-2xl' : ''}`} style={{ borderRadius: winStyle.style === 'square' ? 0 : winStyle.style === 'minimal' ? 4 : borderRadius }}>
              {/* Window bar */}
              <div className="flex items-center gap-3 px-4 py-2.5" style={{ backgroundColor: currentTheme.bg }}>
                {winStyle.dots && (
                  <div className="flex gap-1.5">
                    {winStyle.dots.map((color, i) => (
                      <div key={i} className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                )}
                {winStyle.style === 'windows' && (
                  <div className="flex gap-1 ml-auto">
                    <div className="w-4 h-3 border border-gray-500 rounded-sm" />
                    <div className="w-4 h-3 border border-gray-500 rounded-sm" />
                    <div className="w-4 h-3 border border-gray-500 rounded-sm flex items-center justify-center text-gray-500 text-[8px]">×</div>
                  </div>
                )}
                <span className="text-xs opacity-40 ml-2">{title}</span>
              </div>
              {/* Code area */}
              <div className="overflow-x-auto" style={{ backgroundColor: currentTheme.bg, padding: `${padding / 2}px ${padding}px ${padding / 2}px` }}>
                <pre className="font-mono leading-relaxed" style={{ fontSize: `${fontSize}px`, color: currentTheme.text }}>
                  {lines.map((line) => (
                    <div key={line.num} className="flex">
                      {showLineNumbers && (
                        <span className="select-none mr-6 text-right inline-block" style={{ color: currentTheme.comment, minWidth: '2em', opacity: 0.4 }}>{line.num}</span>
                      )}
                      <code dangerouslySetInnerHTML={{ __html: line.html }} />
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full lg:w-80 space-y-6">
          {/* Code Input */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Code</label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-48 bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm font-mono text-gray-300 resize-none focus:outline-none focus:border-purple-500"
              spellCheck={false}
            />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Window Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-gray-300 focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Theme</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(THEMES).map((name) => (
                <button
                  key={name}
                  onClick={() => setTheme(name)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${theme === name ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  <div className="w-full h-3 rounded-full mb-1" style={{ background: `linear-gradient(90deg, ${THEMES[name].keyword}, ${THEMES[name].string}, ${THEMES[name].function})` }} />
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Background */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Background</label>
            <div className="grid grid-cols-4 gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g.name}
                  onClick={() => setGradient(g)}
                  className={`h-10 rounded-lg transition-all ${gradient.name === g.name ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-gray-950' : 'hover:scale-105'}`}
                  style={{ background: g.value }}
                  title={g.name}
                />
              ))}
            </div>
          </div>

          {/* Window Style */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Window</label>
            <div className="flex gap-2">
              {['mac', 'windows', 'minimal'].map((s) => (
                <button
                  key={s}
                  onClick={() => setWindowStyle(s)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${windowStyle === s ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  {s === 'mac' ? '🍎 Mac' : s === 'windows' ? '🪟 Win' : '✨ Minimal'}
                </button>
              ))}
            </div>
          </div>

          {/* Settings */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-400">Settings</label>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Line Numbers</span>
              <button onClick={() => setShowLineNumbers(!showLineNumbers)} className={`w-10 h-5 rounded-full transition-colors ${showLineNumbers ? 'bg-purple-600' : 'bg-gray-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${showLineNumbers ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Shadow</span>
              <button onClick={() => setShadow(!shadow)} className={`w-10 h-5 rounded-full transition-colors ${shadow ? 'bg-purple-600' : 'bg-gray-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${shadow ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Padding</span>
                <span className="text-gray-500">{padding}px</span>
              </div>
              <input type="range" min="16" max="80" value={padding} onChange={(e) => setPadding(+e.target.value)} className="w-full accent-purple-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Font Size</span>
                <span className="text-gray-500">{fontSize}px</span>
              </div>
              <input type="range" min="10" max="24" value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="w-full accent-purple-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Border Radius</span>
                <span className="text-gray-500">{borderRadius}px</span>
              </div>
              <input type="range" min="0" max="24" value={borderRadius} onChange={(e) => setBorderRadius(+e.target.value)} className="w-full accent-purple-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 px-4 mt-12">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-600">
          <p>DevSnap — Free & Open Source Code Screenshot Tool</p>
          <p className="mt-1">Built with React + Tailwind CSS. No signup required.</p>
        </div>
      </footer>
    </div>
  )
}
