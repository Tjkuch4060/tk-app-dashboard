// App Dashboard logic migrated from original inline script

type App = {
  name: string
  url: string
  description: string
  category: string
  icon: string
  status: string
}

const apps: App[] = [
  {
    name: 'Lumin Agency Site',
    url: 'https://luminagency.vercel.app',
    description: 'AI consulting and automation services landing page',
    category: 'Portfolio',
    icon: '💡',
    status: 'Live',
  },
  {
    name: 'Lead Scraper Tool',
    url: 'https://example.com',
    description: 'Automated lead generation and qualification system',
    category: 'Automation',
    icon: '🎯',
    status: 'Beta',
  },
  {
    name: 'Ceres Medical Store',
    url: 'https://ceresmedical.com',
    description: 'Shopify store for medical products and supplies',
    category: 'E-commerce',
    icon: '🏥',
    status: 'Live',
  },
  {
    name: 'AI Agent Dashboard',
    url: 'https://example.com',
    description: 'Central hub for managing AI agent workflows',
    category: 'AI Tools',
    icon: '🤖',
    status: 'Development',
  },
]

const appsGrid = document.getElementById('appsGrid') as HTMLDivElement
const searchBox = document.getElementById('searchBox') as HTMLInputElement
const filterBtns = document.querySelectorAll<HTMLButtonElement>('.filter-btn')
const addAppBtn = document.getElementById('addAppBtn') as HTMLButtonElement
const addAppModal = document.getElementById('addAppModal') as HTMLDivElement
const addAppForm = document.getElementById('addAppForm') as HTMLFormElement
const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement

let currentFilter: string = 'all'

function renderApps() {
  if (!appsGrid) return
  appsGrid.innerHTML = ''

  const query = (searchBox?.value || '').toLowerCase()

  const filteredApps = apps.filter((app) => {
    const matchesCategory = currentFilter === 'all' || app.category === currentFilter
    const matchesSearch =
      app.name.toLowerCase().includes(query) || app.description.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  if (filteredApps.length === 0) {
    appsGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>No apps found. Try adjusting your filters or add a new app.</p>
      </div>
    `
    return
  }

  filteredApps.forEach((app) => {
    const card = document.createElement('div')
    card.className = 'app-card'
    card.innerHTML = `
      <div class="app-icon">${app.icon}</div>
      <div class="app-title">${app.name}</div>
      <div class="app-description">${app.description}</div>
      <div class="app-meta">
        <span class="badge badge-category">${app.category}</span>
        <span class="badge badge-status">${app.status}</span>
      </div>
    `
    card.addEventListener('click', () => {
      window.open(app.url, '_blank', 'noopener,noreferrer')
    })
    appsGrid.appendChild(card)
  })
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    currentFilter = btn.dataset.category || 'all'
    renderApps()
  })
})

searchBox?.addEventListener('input', renderApps)

addAppBtn?.addEventListener('click', () => {
  addAppModal?.classList.add('active')
})

cancelBtn?.addEventListener('click', () => {
  addAppModal?.classList.remove('active')
  addAppForm?.reset()
})

addAppModal?.addEventListener('click', (e) => {
  if (e.target === addAppModal) {
    addAppModal.classList.remove('active')
    addAppForm?.reset()
  }
})

addAppForm?.addEventListener('submit', (e) => {
  e.preventDefault()

  const newApp: App = {
    name: (document.getElementById('appName') as HTMLInputElement).value,
    url: (document.getElementById('appUrl') as HTMLInputElement).value,
    description: (document.getElementById('appDescription') as HTMLTextAreaElement).value,
    category: (document.getElementById('appCategory') as HTMLSelectElement).value,
    icon: (document.getElementById('appIcon') as HTMLInputElement).value || '📱',
    status: (document.getElementById('appStatus') as HTMLSelectElement).value,
  }

  apps.push(newApp)
  renderApps()
  addAppModal?.classList.remove('active')
  addAppForm?.reset()
})

// Initial render
renderApps()
