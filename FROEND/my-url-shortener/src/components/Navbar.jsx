import React from 'react'

export default function Navbar() {
  return (
    <nav className="nav">
      <div className="nav-inner container">
        <div className="logo">Alumini Shorten</div>
        <div className="nav-right">
          <a href="#" onClick={(e)=>e.preventDefault()}>Docs</a>
          <a href="#" onClick={(e)=>e.preventDefault()}>About</a>
        </div>
      </div>
    </nav>
  )
}
