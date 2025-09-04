import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import ShortenForm from './components/ShortenForm'
// import LinksList from './components/LinksList';
import LinksList from "./components/LinksList";
import { getAllLinks } from './api'
import { logEvent } from './logger'

export default function App() {
  const [links, setLinks] = useState([])

  useEffect(() => {
    async function load() {
      const data = await getAllLinks()
      setLinks(data)
      await logEvent('APP_LOADED', { countLinks: data.length })
    }
    load()
  }, [])

  const addLink = (newLink) => {
    setLinks(prev => [newLink, ...prev])
  }

  const updateLink = (shortcode, patch) => {
    setLinks(prev => prev.map(l => (l.shortcode === shortcode ? { ...l, ...patch } : l)))
  }

  const removeLink = (shortcode) => {
    setLinks(prev => prev.filter(l => l.shortcode !== shortcode))
  }

  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <section className="left">
          <h1>React URL Shortener</h1>
          <p className="subtitle">Shorten links quickly. Optional custom shortcodes. Default validity 30 minutes.</p>
          <ShortenForm onCreate={addLink} onLog={logEvent} />
        </section>

        <section className="right">
          <LinksList
            links={links}
            onUpdate={updateLink}
            onDelete={removeLink}
            onLog={logEvent}
          />
        </section>
      </main>

      <footer className="footer">
        <small>Frontend only!</small>
      </footer>
    </div>
  )
}
