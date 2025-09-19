export default function NavBar() {
    return (
      <header className="topbar container">
        <h1 className="brand">Ctrl-C Ctrl-V</h1>
        <nav className="nav">
          <a href="/#/">Home</a>
          <a href="/#/about">About</a>
          <a href="/#/features">Features</a>
          <a className="btn" href="/#/signup">Get Started</a>
        </nav>
      </header>
    );
  }
  