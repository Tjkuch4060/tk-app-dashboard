// App Dashboard logic migrated from original inline script

type App = {
  id: string
  name: string
  url: string
  description: string
  category: string
  icon: string
  status: string
  coverImage?: string
  techStack?: string[]
  repoUrl?: string
  builtDate?: string
  lastUpdated?: string
}

const defaultApps: App[] = [
  {
    id: '1',
    name: 'Lumin Agency Site',
    url: 'https://luminagency.vercel.app',
    description: 'AI consulting and automation services landing page',
    category: 'Portfolio',
    icon: '💡',
    status: 'Live',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Vercel'],
    repoUrl: 'https://github.com/Tjkuch4060/luminagency',
    builtDate: '2024-09',
    lastUpdated: '2024-10',
  },
  {
    id: '2',
    name: 'Lead Scraper Tool',
    url: 'https://example.com',
    description: 'Automated lead generation and qualification system',
    category: 'Automation',
    icon: '🎯',
    status: 'Beta',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop',
    techStack: ['Python', 'Selenium', 'PostgreSQL', 'Docker'],
    repoUrl: 'https://github.com/Tjkuch4060/lead-scraper',
    builtDate: '2024-08',
    lastUpdated: '2024-10',
  },
  {
    id: '3',
    name: 'Ceres Medical Store',
    url: 'https://ceresmedical.com',
    description: 'Shopify store for medical products and supplies',
    category: 'E-commerce',
    icon: '🏥',
    status: 'Live',
    coverImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=400&fit=crop',
    techStack: ['Shopify', 'Liquid', 'JavaScript', 'CSS'],
    repoUrl: 'https://github.com/Tjkuch4060/ceres-medical',
    builtDate: '2024-07',
    lastUpdated: '2024-09',
  },
  {
    id: '4',
    name: 'AI Agent Dashboard',
    url: 'https://example.com',
    description: 'Central hub for managing AI agent workflows',
    category: 'AI Tools',
    icon: '🤖',
    status: 'Development',
    coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
    techStack: ['Node.js', 'Express', 'React', 'MongoDB', 'OpenAI API'],
    repoUrl: 'https://github.com/Tjkuch4060/ai-agent-dashboard',
    builtDate: '2024-10',
    lastUpdated: '2024-10',
  },
]

// Storage management
const STORAGE_KEY = 'tk-dashboard-apps'
const VERSION_KEY = 'tk-dashboard-version'
const CURRENT_VERSION = '2' // Increment when schema changes

function loadApps(): App[] {
  try {
    const storedVersion = localStorage.getItem(VERSION_KEY)
    const stored = localStorage.getItem(STORAGE_KEY)

    // If version mismatch or no version, reset to defaults
    if (storedVersion !== CURRENT_VERSION) {
      console.log('Schema version mismatch, loading default apps')
      localStorage.setItem(VERSION_KEY, CURRENT_VERSION)
      return [...defaultApps]
    }

    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load apps from storage:', e)
  }
  return [...defaultApps]
}

function saveApps(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
    localStorage.setItem(VERSION_KEY, CURRENT_VERSION)
  } catch (e) {
    console.error('Failed to save apps to storage:', e)
  }
}

let apps: App[] = loadApps()

const appsGrid = document.getElementById('appsGrid') as HTMLDivElement
const searchBox = document.getElementById('searchBox') as HTMLInputElement
const filterBtns = document.querySelectorAll<HTMLButtonElement>('.filter-btn')
const addAppBtn = document.getElementById('addAppBtn') as HTMLButtonElement
const addAppModal = document.getElementById('addAppModal') as HTMLDivElement
const addAppForm = document.getElementById('addAppForm') as HTMLFormElement
const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement
const coverImageInput = document.getElementById('appCoverImage') as HTMLInputElement
const coverImageFileInput = document.getElementById('appCoverImageFile') as HTMLInputElement
const imagePreview = document.getElementById('imagePreview') as HTMLDivElement
const previewImg = document.getElementById('previewImg') as HTMLImageElement
const removeImageBtn = document.getElementById('removeImageBtn') as HTMLButtonElement
const themeToggle = document.getElementById('themeToggle') as HTMLButtonElement
const themeIcon = document.getElementById('themeIcon') as HTMLSpanElement
const exportBtn = document.getElementById('exportBtn') as HTMLButtonElement
const importBtn = document.getElementById('importBtn') as HTMLButtonElement
const importFile = document.getElementById('importFile') as HTMLInputElement
const sortSelect = document.getElementById('sortSelect') as HTMLSelectElement
const viewToggle = document.getElementById('viewToggle') as HTMLButtonElement
const viewIcon = document.getElementById('viewIcon') as HTMLSpanElement

let currentFilter: string = 'all'
let editingAppId: string | null = null
let uploadedImageData: string | null = null
let currentSort: string = 'default'
let isListView: boolean = false

// Theme management
const THEME_KEY = 'tk-dashboard-theme'

function loadTheme(): void {
  const savedTheme = localStorage.getItem(THEME_KEY)
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
    document.documentElement.classList.add('dark-mode')
    document.documentElement.classList.remove('light-mode')
    if (themeIcon) themeIcon.textContent = '☀️'
  } else {
    document.documentElement.classList.add('light-mode')
    document.documentElement.classList.remove('dark-mode')
    if (themeIcon) themeIcon.textContent = '🌙'
  }
}

function toggleTheme(): void {
  const isDark = document.documentElement.classList.contains('dark-mode')

  if (isDark) {
    document.documentElement.classList.remove('dark-mode')
    document.documentElement.classList.add('light-mode')
    if (themeIcon) themeIcon.textContent = '🌙'
    localStorage.setItem(THEME_KEY, 'light')
  } else {
    document.documentElement.classList.add('dark-mode')
    document.documentElement.classList.remove('light-mode')
    if (themeIcon) themeIcon.textContent = '☀️'
    localStorage.setItem(THEME_KEY, 'dark')
  }
}

// Load theme on startup
loadTheme()

// Theme toggle button
themeToggle?.addEventListener('click', toggleTheme)

// Helper function to format dates
function formatDate(dateString: string): string {
  if (!dateString) return ''

  // Handle YYYY-MM format
  if (dateString.match(/^\d{4}-\d{2}$/)) {
    const [year, month] = dateString.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1)
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
  }

  // Handle full date format
  const date = new Date(dateString)
  if (!isNaN(date.getTime())) {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
  }

  return dateString
}

function renderApps() {
  if (!appsGrid) return
  appsGrid.innerHTML = ''

  // Update view class
  if (isListView) {
    appsGrid.classList.add('list-view')
  } else {
    appsGrid.classList.remove('list-view')
  }

  const query = (searchBox?.value || '').toLowerCase()

  let filteredApps = apps.filter((app) => {
    const matchesCategory = currentFilter === 'all' || app.category === currentFilter
    const matchesSearch =
      app.name.toLowerCase().includes(query) || app.description.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  // Apply sorting
  if (currentSort === 'newest') {
    filteredApps.sort((a, b) => {
      const dateA = a.lastUpdated || a.builtDate || ''
      const dateB = b.lastUpdated || b.builtDate || ''
      return dateB.localeCompare(dateA)
    })
  } else if (currentSort === 'oldest') {
    filteredApps.sort((a, b) => {
      const dateA = a.builtDate || a.lastUpdated || ''
      const dateB = b.builtDate || b.lastUpdated || ''
      return dateA.localeCompare(dateB)
    })
  } else if (currentSort === 'name') {
    filteredApps.sort((a, b) => a.name.localeCompare(b.name))
  } else if (currentSort === 'status') {
    const statusOrder = { 'Live': 1, 'Beta': 2, 'Development': 3 }
    filteredApps.sort((a, b) => {
      const orderA = statusOrder[a.status as keyof typeof statusOrder] || 999
      const orderB = statusOrder[b.status as keyof typeof statusOrder] || 999
      return orderA - orderB
    })
  }

  if (filteredApps.length === 0) {
    appsGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>No apps found. Try adjusting your filters or add a new app.</p>
      </div>
    `
    return
  }

  filteredApps.forEach((app, index) => {
    const card = document.createElement('div')
    card.className = 'app-card'
    // Staggered animation delay
    card.style.animationDelay = `${index * 0.05}s`

    const coverImageHtml = app.coverImage
      ? `<div class="app-cover" style="background-image: url('${app.coverImage}')"></div>`
      : ''

    const techStackHtml = app.techStack && app.techStack.length > 0
      ? `<div class="tech-stack">
          ${app.techStack.map(tech => `<span class="tech-badge">${tech}</span>`).join('')}
         </div>`
      : ''

    const repoLinkHtml = app.repoUrl
      ? `<a href="${app.repoUrl}" class="repo-link" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
           <span>⭐</span>
           <span>View Source</span>
         </a>`
      : ''

    const datesHtml = (app.builtDate || app.lastUpdated)
      ? `<div class="app-dates">
          ${app.builtDate ? `<span class="date-item">📅 Built ${formatDate(app.builtDate)}</span>` : ''}
          ${app.lastUpdated ? `<span class="date-item">🔄 Updated ${formatDate(app.lastUpdated)}</span>` : ''}
         </div>`
      : ''

    card.innerHTML = `
      ${coverImageHtml}
      <div class="app-card-content">
        <div class="app-card-header">
          <div class="app-icon">${app.icon}</div>
          <div class="app-actions">
            <button class="btn-icon btn-edit" data-id="${app.id}" title="Edit">✏️</button>
            <button class="btn-icon btn-delete" data-id="${app.id}" title="Delete">🗑️</button>
          </div>
        </div>
        <div class="app-title">${app.name}</div>
        <div class="app-description">${app.description}</div>
        ${datesHtml}
        ${techStackHtml}
        <div class="app-footer">
          <div class="app-meta">
            <span class="badge badge-category">${app.category}</span>
            <span class="badge badge-status">${app.status}</span>
          </div>
          ${repoLinkHtml}
        </div>
      </div>
    `

    // Click to open app (but not on buttons)
    card.addEventListener('click', (e) => {
      const target = e.target as HTMLElement
      if (!target.closest('.btn-icon')) {
        window.open(app.url, '_blank', 'noopener,noreferrer')
      }
    })

    // Edit button
    const editBtn = card.querySelector('.btn-edit')
    editBtn?.addEventListener('click', (e) => {
      e.stopPropagation()
      editApp(app.id)
    })

    // Delete button
    const deleteBtn = card.querySelector('.btn-delete')
    deleteBtn?.addEventListener('click', (e) => {
      e.stopPropagation()
      deleteApp(app.id)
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

// Handle file upload
coverImageFileInput?.addEventListener('change', async (e) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  // Check file size (limit to 1MB)
  if (file.size > 1024 * 1024) {
    alert('Image size should be less than 1MB')
    coverImageFileInput.value = ''
    return
  }

  // Convert to base64
  const reader = new FileReader()
  reader.onload = (event) => {
    const base64 = event.target?.result as string
    uploadedImageData = base64

    // Show preview
    if (previewImg && imagePreview) {
      previewImg.src = base64
      imagePreview.style.display = 'block'
    }

    // Clear URL input if file is uploaded
    if (coverImageInput) {
      coverImageInput.value = ''
    }
  }
  reader.readAsDataURL(file)
})

// Handle URL input
coverImageInput?.addEventListener('input', () => {
  const url = coverImageInput.value.trim()
  if (url) {
    // Clear file input and uploaded data if URL is entered
    if (coverImageFileInput) {
      coverImageFileInput.value = ''
    }
    uploadedImageData = null

    // Show preview
    if (previewImg && imagePreview) {
      previewImg.src = url
      imagePreview.style.display = 'block'
    }
  } else if (!uploadedImageData) {
    // Hide preview if no URL and no uploaded image
    if (imagePreview) {
      imagePreview.style.display = 'none'
    }
  }
})

// Handle remove image
removeImageBtn?.addEventListener('click', () => {
  uploadedImageData = null
  if (coverImageInput) {
    coverImageInput.value = ''
  }
  if (coverImageFileInput) {
    coverImageFileInput.value = ''
  }
  if (imagePreview) {
    imagePreview.style.display = 'none'
  }
})

cancelBtn?.addEventListener('click', () => {
  addAppModal?.classList.remove('active')
  addAppForm?.reset()
  editingAppId = null
  uploadedImageData = null
  if (imagePreview) {
    imagePreview.style.display = 'none'
  }
  // Reset modal title
  const modalHeader = document.querySelector('.modal-header')
  if (modalHeader) {
    modalHeader.textContent = 'Add New App'
  }
})

addAppModal?.addEventListener('click', (e) => {
  if (e.target === addAppModal) {
    addAppModal.classList.remove('active')
    addAppForm?.reset()
    editingAppId = null
    uploadedImageData = null
    if (imagePreview) {
      imagePreview.style.display = 'none'
    }
    // Reset modal title
    const modalHeader = document.querySelector('.modal-header')
    if (modalHeader) {
      modalHeader.textContent = 'Add New App'
    }
  }
})

addAppForm?.addEventListener('submit', (e) => {
  e.preventDefault()

  const coverImageValue = (document.getElementById('appCoverImage') as HTMLInputElement)?.value
  // Use uploaded image data if available, otherwise use URL
  const finalCoverImage = uploadedImageData || coverImageValue || undefined

  const techStackValue = (document.getElementById('appTechStack') as HTMLInputElement)?.value
  const techStackArray = techStackValue
    ? techStackValue.split(',').map(tech => tech.trim()).filter(tech => tech.length > 0)
    : undefined

  const repoUrlValue = (document.getElementById('appRepoUrl') as HTMLInputElement)?.value.trim()
  const builtDateValue = (document.getElementById('appBuiltDate') as HTMLInputElement)?.value.trim()
  const lastUpdatedValue = (document.getElementById('appLastUpdated') as HTMLInputElement)?.value.trim()

  const appData = {
    name: (document.getElementById('appName') as HTMLInputElement).value,
    url: (document.getElementById('appUrl') as HTMLInputElement).value,
    description: (document.getElementById('appDescription') as HTMLTextAreaElement).value,
    category: (document.getElementById('appCategory') as HTMLSelectElement).value,
    icon: (document.getElementById('appIcon') as HTMLInputElement).value || '📱',
    status: (document.getElementById('appStatus') as HTMLSelectElement).value,
    coverImage: finalCoverImage,
    techStack: techStackArray,
    repoUrl: repoUrlValue || undefined,
    builtDate: builtDateValue || undefined,
    lastUpdated: lastUpdatedValue || undefined,
  }

  if (editingAppId) {
    // Update existing app
    const index = apps.findIndex(app => app.id === editingAppId)
    if (index !== -1) {
      apps[index] = { ...apps[index], ...appData }
    }
    editingAppId = null
  } else {
    // Add new app
    const newApp: App = {
      id: Date.now().toString(),
      ...appData,
    }
    apps.push(newApp)
  }

  saveApps()
  renderApps()
  addAppModal?.classList.remove('active')
  addAppForm?.reset()
  uploadedImageData = null
  if (imagePreview) {
    imagePreview.style.display = 'none'
  }

  // Reset modal title
  const modalHeader = document.querySelector('.modal-header')
  if (modalHeader) {
    modalHeader.textContent = 'Add New App'
  }
})

function editApp(id: string): void {
  const app = apps.find(a => a.id === id)
  if (!app) return

  editingAppId = id

  // Populate form
  ;(document.getElementById('appName') as HTMLInputElement).value = app.name
  ;(document.getElementById('appUrl') as HTMLInputElement).value = app.url
  ;(document.getElementById('appDescription') as HTMLTextAreaElement).value = app.description
  ;(document.getElementById('appCategory') as HTMLSelectElement).value = app.category
  ;(document.getElementById('appIcon') as HTMLInputElement).value = app.icon
  ;(document.getElementById('appStatus') as HTMLSelectElement).value = app.status

  // Populate tech stack
  const techStackInput = document.getElementById('appTechStack') as HTMLInputElement
  if (techStackInput) {
    techStackInput.value = app.techStack ? app.techStack.join(', ') : ''
  }

  // Populate repo URL
  const repoUrlInput = document.getElementById('appRepoUrl') as HTMLInputElement
  if (repoUrlInput) {
    repoUrlInput.value = app.repoUrl || ''
  }

  // Populate dates
  const builtDateInput = document.getElementById('appBuiltDate') as HTMLInputElement
  if (builtDateInput) {
    builtDateInput.value = app.builtDate || ''
  }

  const lastUpdatedInput = document.getElementById('appLastUpdated') as HTMLInputElement
  if (lastUpdatedInput) {
    lastUpdatedInput.value = app.lastUpdated || ''
  }

  // Handle cover image
  if (app.coverImage) {
    // Check if it's base64 or URL
    if (app.coverImage.startsWith('data:')) {
      uploadedImageData = app.coverImage
      if (coverImageInput) {
        coverImageInput.value = ''
      }
    } else {
      if (coverImageInput) {
        coverImageInput.value = app.coverImage
      }
      uploadedImageData = null
    }

    // Show preview
    if (previewImg && imagePreview) {
      previewImg.src = app.coverImage
      imagePreview.style.display = 'block'
    }
  } else {
    if (coverImageInput) {
      coverImageInput.value = ''
    }
    uploadedImageData = null
    if (imagePreview) {
      imagePreview.style.display = 'none'
    }
  }

  // Update modal title
  const modalHeader = document.querySelector('.modal-header')
  if (modalHeader) {
    modalHeader.textContent = 'Edit App'
  }

  // Show modal
  addAppModal?.classList.add('active')
}

function deleteApp(id: string): void {
  if (!confirm('Are you sure you want to delete this app?')) return

  const index = apps.findIndex(a => a.id === id)
  if (index !== -1) {
    apps.splice(index, 1)
    saveApps()
    renderApps()
  }
}

// Sorting functionality
sortSelect?.addEventListener('change', () => {
  currentSort = sortSelect.value
  renderApps()
})

// View toggle functionality
viewToggle?.addEventListener('click', () => {
  isListView = !isListView
  if (viewIcon) {
    viewIcon.textContent = isListView ? '▢' : '▦'
  }
  renderApps()
})

// Export/Import functionality
exportBtn?.addEventListener('click', () => {
  const dataStr = JSON.stringify(apps, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `tk-apps-backup-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
})

importBtn?.addEventListener('click', () => {
  importFile?.click()
})

importFile?.addEventListener('change', (e) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (event) => {
    try {
      const importedApps = JSON.parse(event.target?.result as string)

      if (!Array.isArray(importedApps)) {
        alert('Invalid file format. Please select a valid JSON export file.')
        return
      }

      // Validate that imported data has required fields
      const isValid = importedApps.every(app =>
        app.id && app.name && app.url && app.description && app.category
      )

      if (!isValid) {
        alert('Invalid app data format in file.')
        return
      }

      // Confirm before overwriting
      if (confirm(`Import ${importedApps.length} apps? This will replace your current apps.`)) {
        apps.length = 0
        apps.push(...importedApps)
        saveApps()
        renderApps()
        alert('Apps imported successfully!')
      }
    } catch (error) {
      alert('Error reading file. Please select a valid JSON file.')
      console.error('Import error:', error)
    }
  }
  reader.readAsText(file)

  // Reset input so same file can be imported again
  importFile.value = ''
})

// Initial render
renderApps()
