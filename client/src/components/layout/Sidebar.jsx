const sections = ['Dashboard', 'Users', 'Settings']

export default function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="reference-sidebar">
      <h2>Menu</h2>
      <nav aria-label="Main navigation">
        {sections.map((section) => (
          <button
            key={section}
            className={activeSection === section ? 'reference-nav-link is-active' : 'reference-nav-link'}
            type="button"
            onClick={() => onNavigate(section)}
            aria-current={activeSection === section ? 'page' : undefined}
          >
            {section}
          </button>
        ))}
      </nav>
    </aside>
  )
}
