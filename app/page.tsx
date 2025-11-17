'use client'

import { useState, useRef, useEffect } from 'react'
import styles from './page.module.css'

interface Window {
  id: number
  title: string
  type: 'notepad' | 'browser' | 'files' | 'paint' | 'terminal' | 'settings'
  x: number
  y: number
  width: number
  height: number
  minimized: boolean
  maximized: boolean
  zIndex: number
  content?: string
}

export default function WindowsVM() {
  const [windows, setWindows] = useState<Window[]>([])
  const [nextId, setNextId] = useState(1)
  const [maxZIndex, setMaxZIndex] = useState(100)
  const [startMenuOpen, setStartMenuOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const createWindow = (type: Window['type']) => {
    const titles: Record<Window['type'], string> = {
      notepad: 'Notepad',
      browser: 'Web Browser',
      files: 'File Explorer',
      paint: 'Paint',
      terminal: 'Command Prompt',
      settings: 'Settings'
    }

    const newWindow: Window = {
      id: nextId,
      title: titles[type],
      type,
      x: 100 + (nextId * 30),
      y: 100 + (nextId * 30),
      width: 800,
      height: 600,
      minimized: false,
      maximized: false,
      zIndex: maxZIndex + 1,
      content: type === 'notepad' ? '' : undefined
    }

    setWindows([...windows, newWindow])
    setNextId(nextId + 1)
    setMaxZIndex(maxZIndex + 1)
    setStartMenuOpen(false)
  }

  const closeWindow = (id: number) => {
    setWindows(windows.filter(w => w.id !== id))
  }

  const minimizeWindow = (id: number) => {
    setWindows(windows.map(w => w.id === id ? { ...w, minimized: true } : w))
  }

  const maximizeWindow = (id: number) => {
    setWindows(windows.map(w => w.id === id ? { ...w, maximized: !w.maximized } : w))
  }

  const restoreWindow = (id: number) => {
    setWindows(windows.map(w => w.id === id ? { ...w, minimized: false, zIndex: maxZIndex + 1 } : w))
    setMaxZIndex(maxZIndex + 1)
  }

  const focusWindow = (id: number) => {
    setWindows(windows.map(w => w.id === id ? { ...w, zIndex: maxZIndex + 1 } : w))
    setMaxZIndex(maxZIndex + 1)
  }

  const DraggableWindow = ({ window }: { window: Window }) => {
    const [dragging, setDragging] = useState(false)
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
    const windowRef = useRef<HTMLDivElement>(null)

    const handleMouseDown = (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest(`.${styles.windowControls}`)) return
      setDragging(true)
      setDragOffset({
        x: e.clientX - window.x,
        y: e.clientY - window.y
      })
      focusWindow(window.id)
    }

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!dragging) return
        setWindows(prev => prev.map(w =>
          w.id === window.id ? {
            ...w,
            x: e.clientX - dragOffset.x,
            y: e.clientY - dragOffset.y
          } : w
        ))
      }

      const handleMouseUp = () => {
        setDragging(false)
      }

      if (dragging) {
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
        return () => {
          document.removeEventListener('mousemove', handleMouseMove)
          document.removeEventListener('mouseup', handleMouseUp)
        }
      }
    }, [dragging, dragOffset, window.id])

    const renderWindowContent = () => {
      switch (window.type) {
        case 'notepad':
          return (
            <textarea
              className={styles.notepad}
              value={window.content}
              onChange={(e) => setWindows(windows.map(w =>
                w.id === window.id ? { ...w, content: e.target.value } : w
              ))}
              placeholder="Start typing..."
            />
          )
        case 'browser':
          return (
            <div className={styles.browser}>
              <div className={styles.addressBar}>
                <input type="text" placeholder="https://example.com" />
              </div>
              <iframe src="https://www.example.com" className={styles.browserFrame} />
            </div>
          )
        case 'files':
          return (
            <div className={styles.fileExplorer}>
              <div className={styles.fileList}>
                <div className={styles.folder}>📁 Documents</div>
                <div className={styles.folder}>📁 Downloads</div>
                <div className={styles.folder}>📁 Pictures</div>
                <div className={styles.folder}>📁 Music</div>
                <div className={styles.file}>📄 README.txt</div>
                <div className={styles.file}>📄 notes.txt</div>
              </div>
            </div>
          )
        case 'paint':
          return (
            <div className={styles.paint}>
              <canvas className={styles.canvas} width={window.width - 20} height={window.height - 80} />
            </div>
          )
        case 'terminal':
          return (
            <div className={styles.terminal}>
              <div className={styles.terminalOutput}>
                Microsoft Windows [Version 10.0.19045]<br />
                (c) Microsoft Corporation. All rights reserved.<br />
                <br />
                C:\Users\User&gt; _
              </div>
            </div>
          )
        case 'settings':
          return (
            <div className={styles.settings}>
              <div className={styles.settingItem}>
                <div className={styles.settingIcon}>🖥️</div>
                <div>Display</div>
              </div>
              <div className={styles.settingItem}>
                <div className={styles.settingIcon}>🔊</div>
                <div>Sound</div>
              </div>
              <div className={styles.settingItem}>
                <div className={styles.settingIcon}>🌐</div>
                <div>Network</div>
              </div>
              <div className={styles.settingItem}>
                <div className={styles.settingIcon}>⚙️</div>
                <div>System</div>
              </div>
            </div>
          )
        default:
          return null
      }
    }

    if (window.minimized) return null

    const style = window.maximized ? {
      left: 0,
      top: 0,
      width: '100%',
      height: 'calc(100% - 48px)',
      zIndex: window.zIndex
    } : {
      left: window.x,
      top: window.y,
      width: window.width,
      height: window.height,
      zIndex: window.zIndex
    }

    return (
      <div
        ref={windowRef}
        className={styles.window}
        style={style}
        onMouseDown={() => focusWindow(window.id)}
      >
        <div className={styles.titleBar} onMouseDown={handleMouseDown}>
          <span className={styles.titleText}>{window.title}</span>
          <div className={styles.windowControls}>
            <button onClick={() => minimizeWindow(window.id)}>−</button>
            <button onClick={() => maximizeWindow(window.id)}>□</button>
            <button onClick={() => closeWindow(window.id)}>×</button>
          </div>
        </div>
        <div className={styles.windowContent}>
          {renderWindowContent()}
        </div>
      </div>
    )
  }

  return (
    <div className={styles.desktop}>
      <div className={styles.desktopIcons}>
        <div className={styles.desktopIcon} onDoubleClick={() => createWindow('files')}>
          <div className={styles.iconImage}>💻</div>
          <div className={styles.iconLabel}>This PC</div>
        </div>
        <div className={styles.desktopIcon} onDoubleClick={() => createWindow('notepad')}>
          <div className={styles.iconImage}>📝</div>
          <div className={styles.iconLabel}>Notepad</div>
        </div>
        <div className={styles.desktopIcon} onDoubleClick={() => createWindow('browser')}>
          <div className={styles.iconImage}>🌐</div>
          <div className={styles.iconLabel}>Browser</div>
        </div>
      </div>

      {windows.map(window => (
        <DraggableWindow key={window.id} window={window} />
      ))}

      {startMenuOpen && (
        <div className={styles.startMenu}>
          <div className={styles.startMenuItem} onClick={() => createWindow('notepad')}>
            📝 Notepad
          </div>
          <div className={styles.startMenuItem} onClick={() => createWindow('browser')}>
            🌐 Web Browser
          </div>
          <div className={styles.startMenuItem} onClick={() => createWindow('files')}>
            📁 File Explorer
          </div>
          <div className={styles.startMenuItem} onClick={() => createWindow('paint')}>
            🎨 Paint
          </div>
          <div className={styles.startMenuItem} onClick={() => createWindow('terminal')}>
            ⌨️ Command Prompt
          </div>
          <div className={styles.startMenuItem} onClick={() => createWindow('settings')}>
            ⚙️ Settings
          </div>
        </div>
      )}

      <div className={styles.taskbar}>
        <button
          className={styles.startButton}
          onClick={() => setStartMenuOpen(!startMenuOpen)}
        >
          ⊞ Start
        </button>
        <div className={styles.taskbarApps}>
          {windows.map(window => (
            <button
              key={window.id}
              className={`${styles.taskbarApp} ${!window.minimized ? styles.active : ''}`}
              onClick={() => window.minimized ? restoreWindow(window.id) : minimizeWindow(window.id)}
            >
              {window.title}
            </button>
          ))}
        </div>
        <div className={styles.systemTray}>
          <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span>{currentTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>
    </div>
  )
}
