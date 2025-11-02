// App Dashboard logic migrated from original inline script

// Cal.com TypeScript types
declare global {
  interface Window {
    Cal: {
      (action: 'init', options?: { origin: string }): void
      (action: 'ui', options?: unknown): void
      (action: 'showModal', options: { calLink: string; config?: unknown }): void
      (action: string, options?: unknown): void
      q?: unknown[]
    }
  }
}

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

// Admin authentication
const ADMIN_PASSWORD_HASH = '2774f88fc3a179a5301d202863a22e05178472bff1d91cd58ca51ee7911ffd7e' // SHA-256 hash - DO NOT COMMIT PLAIN PASSWORD
const ADMIN_AUTH_KEY = 'tk-dashboard-admin-auth'

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

function isAdminAuthenticated(): boolean {
  try {
    const storedAuth = localStorage.getItem(ADMIN_AUTH_KEY)
    if (!storedAuth) return false

    const authData = JSON.parse(storedAuth)
    // Check if auth is still valid (24 hours)
    const authTime = new Date(authData.timestamp).getTime()
    const now = new Date().getTime()
    const hoursPassed = (now - authTime) / (1000 * 60 * 60)

    return authData.authenticated === true && hoursPassed < 24
  } catch {
    return false
  }
}

function setAdminAuthentication(authenticated: boolean): void {
  if (authenticated) {
    localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify({
      authenticated: true,
      timestamp: new Date().toISOString()
    }))
  } else {
    localStorage.removeItem(ADMIN_AUTH_KEY)
  }
  updateAdminUI()
}

function updateAdminUI(): void {
  const isAuth = isAdminAuthenticated()
  const adminActions = document.querySelectorAll('.admin-action')
  const loginBtn = document.getElementById('loginBtn')
  const logoutBtn = document.getElementById('logoutBtn')

  adminActions.forEach(el => {
    if (isAuth) {
      el.classList.remove('admin-hidden')
    } else {
      el.classList.add('admin-hidden')
    }
  })

  if (loginBtn) {
    if (isAuth) {
      loginBtn.classList.add('admin-hidden')
    } else {
      loginBtn.classList.remove('admin-hidden')
    }
  }

  if (logoutBtn) {
    if (isAuth) {
      logoutBtn.classList.remove('admin-hidden')
    } else {
      logoutBtn.classList.add('admin-hidden')
    }
  }

  // Re-render to show/hide edit/delete buttons
  renderApps()
}

const defaultApps: App[] = [
  {
    id: '1',
    name: 'Idea igniter',
    url: 'https://idealgniter.vercel.app/',
    description: 'Idea igniter is a modern web application designed to help entrepreneurs and innovators validate their business ideas through AI-powered insights and structured feedback.',
    category: 'AI Tools',
    icon: '💡',
    status: 'Live',
    coverImage: 'https://i.imgur.com/Mk2Pcvt.png',
    techStack: ['Next.js', 'Tailwind CSS', 'Typescript', 'Vercel', 'OpenAI'],
    repoUrl: 'https://github.com/Tjkuch4060/idealgniter.git',
    builtDate: '2024-10',
    lastUpdated: '2025-01',
  },
  {
    id: '2',
    name: 'Visionary AI Studio',
    url: 'https://visionary-ai-studio.vercel.app/',
    description: 'Visionary AI Studio turns your ideas into viral content - In 30 Seconds, With AI. Generate scroll-stopping posts, blogs, and images with one click. No creative block, no tech skills, no waiting.',
    category: 'AI Tools',
    icon: '🎨',
    status: 'Live',
    coverImage: 'https://i.imgur.com/X3N2ItQ.png',
    techStack: ['JavaScript', 'Vite', 'Typescript', 'Tailwind CSS', 'Google/Genai', 'Vercel'],
    repoUrl: '',
    builtDate: '2024-11',
    lastUpdated: '2025-01',
  },
  {
    id: '3',
    name: 'Flowbuilt',
    url: 'https://www.flowbuilt.org/',
    description: 'Flowbuilt is a modern, Vercel-ready web application built with React and Vite, designed to make automating business processes easy, fast, and visually appealing. The app features streamlined solutions for showcasing automation projects, case studies, and AI-powered tools.',
    category: 'Automation',
    icon: '⚡',
    status: 'Live',
    coverImage: 'https://i.imgur.com/KfHRxag.png',
    techStack: ['React', 'Typescript', 'Tailwind CSS', 'Vercel', 'Supabase'],
    repoUrl: 'https://github.com/Tjkuch4060/flowbuilt-vercel-ready.git',
    builtDate: '2024-09',
    lastUpdated: '2025-01',
  },
  {
    id: '4',
    name: 'ProspectPilot',
    url: 'https://aileadscout.vercel.app/',
    description: 'ProspectPilot is a lead generation tool designed to automate the process of discovering, scoring, and finding contact information for potential leads. By leveraging AI-powered workflows, it streamlines outreach efforts and provides actionable insights.',
    category: 'Automation',
    icon: '🎯',
    status: 'Development',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&h=1200&fit=crop&q=80',
    techStack: ['React 19', 'TypeScript', 'Vite', 'Gemini AI Stack'],
    repoUrl: 'https://github.com/Tjkuch4060/ai_lead_scout.git',
    builtDate: '2024-12',
    lastUpdated: '2025-01',
  },
]

// Storage management
const STORAGE_KEY = 'tk-dashboard-apps'
const VERSION_KEY = 'tk-dashboard-version'
const CURRENT_VERSION = '3' // Increment when schema changes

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

const apps: App[] = loadApps()

const appsGrid = document.getElementById('appsGrid') as HTMLDivElement
const searchBox = document.getElementById('searchBox') as HTMLInputElement
const filterBtns = document.querySelectorAll<HTMLButtonElement>('.filter-btn')
const addAppBtn = document.getElementById('addAppBtn') as HTMLButtonElement
const addAppBtnHero = document.getElementById('addAppBtnHero') as HTMLButtonElement
const addAppModal = document.getElementById('addAppModal') as HTMLDivElement
const addAppForm = document.getElementById('addAppForm') as HTMLFormElement
const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement
const coverImageInput = document.getElementById('appCoverImage') as HTMLInputElement
const coverImageFileInput = document.getElementById('appCoverImageFile') as HTMLInputElement
const imagePreview = document.getElementById('imagePreview') as HTMLDivElement
const previewImg = document.getElementById('previewImg') as HTMLImageElement
const removeImageBtn = document.getElementById('removeImageBtn') as HTMLButtonElement
const exportBtn = document.getElementById('exportBtn') as HTMLButtonElement
const importBtn = document.getElementById('importBtn') as HTMLButtonElement
const importFile = document.getElementById('importFile') as HTMLInputElement
const sortSelect = document.getElementById('sortSelect') as HTMLSelectElement
const loginBtn = document.getElementById('loginBtn') as HTMLButtonElement
const logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement
const adminLoginModal = document.getElementById('adminLoginModal') as HTMLDivElement
const adminLoginForm = document.getElementById('adminLoginForm') as HTMLFormElement
const cancelLoginBtn = document.getElementById('cancelLoginBtn') as HTMLButtonElement

let currentFilter: string = 'all'
let editingAppId: string | null = null
let uploadedImageData: string | null = null
let currentSort: string = 'default'

// Utility: debounce to limit frequent calls (e.g., search input)
function debounce<T extends (...args: never[]) => void>(fn: T, delayMs: number): T {
  let timerId: number | undefined
  return function (this: unknown, ...args: unknown[]) {
    if (timerId !== undefined) {
      window.clearTimeout(timerId)
    }
    timerId = window.setTimeout(() => {
      fn.apply(this as T, args as never[])
    }, delayMs)
  } as unknown as T
}

// Toast notification system
function showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  const container = document.getElementById('toastContainer')
  if (!container) return

  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ️'
  }

  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-message">${message}</span>
  `

  container.appendChild(toast)

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('toast-exit')
    setTimeout(() => {
      container.removeChild(toast)
    }, 300)
  }, 3000)
}

// Intersection Observer for scroll-based reveals
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
}

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Card is in view, trigger animation
      const card = entry.target as HTMLElement
      card.style.opacity = '1'
      card.style.animation = `fadeInUp 0.6s ease-out forwards`
      cardObserver.unobserve(card)
    }
  })
}, observerOptions)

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
  const fragment = document.createDocumentFragment()

  const query = (searchBox?.value || '').toLowerCase()

  const filteredApps = apps.filter((app) => {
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
        <p>No projects found. Try adjusting your filters or add a new project.</p>
      </div>
    `
    return
  }

  filteredApps.forEach((app, index) => {
    const card = document.createElement('article')
    card.className = 'app-card'
    // Add category as data attribute for gradient styling
    card.setAttribute('data-category', app.category)
    // Start with opacity 0 for scroll reveal
    card.style.opacity = '0'
    // Staggered animation delay for scroll reveal
    card.style.animationDelay = `${index * 0.06}s`

    const techStackHtml = app.techStack && app.techStack.length > 0
      ? app.techStack.map(tech => `<span class="tech-badge">${tech}</span>`).join('')
      : ''

    const repoLinkHtml = app.repoUrl
      ? `<a href="${app.repoUrl}" class="repo-link" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
           <span>⭐</span>
           <span>Source</span>
         </a>`
      : ''

    // Cal.com interest button for each project
    const calInterestBtn = `<button class="btn-cal-interest" data-cal-link="tyler-kuchelmeister-e0drr4/15min" data-cal-config='{"layout":"month_view"}' onclick="event.stopPropagation()">
      <span>💬</span>
      <span>Interested?</span>
    </button>`

    // Admin-only edit/delete buttons
    const isAuth = isAdminAuthenticated()
    const adminButtonsHtml = isAuth
      ? `<button class="btn-icon btn-edit" data-id="${app.id}" title="Edit" onclick="event.stopPropagation()">✏️</button>
         <button class="btn-icon btn-delete" data-id="${app.id}" title="Delete" onclick="event.stopPropagation()">🗑️</button>`
      : ''

    const datesHtml = (app.builtDate || app.lastUpdated)
      ? `<div class="app-dates">
          ${app.builtDate ? `<span class="date-item">📅 ${formatDate(app.builtDate)}</span>` : ''}
          ${app.lastUpdated ? `<span class="date-item">🔄 ${formatDate(app.lastUpdated)}</span>` : ''}
         </div>`
      : ''

    // Get status class for badge styling
    const statusClass = `status-${app.status.toLowerCase()}`

    const imageUrl = app.coverImage || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1600&h=1200&fit=crop&q=80'

    card.innerHTML = `
      <div class="app-card-inner">
        <div class="app-cover loading" data-image-url="${imageUrl}">
          <div class="app-tags">
            ${techStackHtml}
            <span class="badge-status ${statusClass}">${app.status}</span>
          </div>
        </div>
        <div class="app-content-overlay">
          <div class="app-content-flex">
            <div>
              <h3 class="app-title">${app.name}</h3>
              <p class="app-subtitle">${app.description}</p>
              ${datesHtml}
            </div>
            <div class="app-actions">
              <a href="${app.url}" class="case-study-btn" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
                View App
                <span>→</span>
              </a>
              ${repoLinkHtml}
              ${calInterestBtn}
              ${adminButtonsHtml}
            </div>
          </div>
        </div>
      </div>
    `

    fragment.appendChild(card)

    // Preload image and apply when loaded
    const coverEl = card.querySelector('.app-cover') as HTMLElement
    if (coverEl) {
      const img = new Image()
      img.onload = () => {
        coverEl.classList.remove('loading')
        coverEl.classList.add('loaded')
        coverEl.style.backgroundImage = `url('${imageUrl}')`
      }
      img.onerror = () => {
        // If image fails to load, remove loading state anyway
        coverEl.classList.remove('loading')
      }
      img.src = imageUrl
    }

    // Observe card for scroll reveal
    cardObserver.observe(card)
  })
  // Append all cards in a single operation for better performance
  appsGrid.appendChild(fragment)
}

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'))
    btn.classList.add('active')
    currentFilter = btn.dataset.category || 'all'
    renderApps()
  })
})

const debouncedRenderApps = debounce(() => renderApps(), 200)
searchBox?.addEventListener('input', debouncedRenderApps)

// Delegate card action buttons to a single listener
appsGrid?.addEventListener('click', (e) => {
  const target = e.target as HTMLElement

  const editEl = target.closest('.btn-edit') as HTMLElement | null
  if (editEl && editEl.dataset.id) {
    e.preventDefault()
    e.stopPropagation()
    editApp(editEl.dataset.id)
    return
  }

  const deleteEl = target.closest('.btn-delete') as HTMLElement | null
  if (deleteEl && deleteEl.dataset.id) {
    e.preventDefault()
    e.stopPropagation()
    deleteApp(deleteEl.dataset.id)
  }
})

addAppBtn?.addEventListener('click', () => {
  addAppModal?.classList.add('active')
})

addAppBtnHero?.addEventListener('click', () => {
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
      showToast('Project updated successfully!', 'success')
    }
    editingAppId = null
  } else {
    // Add new app
    const newApp: App = {
      id: Date.now().toString(),
      ...appData,
    }
    apps.push(newApp)
    showToast('Project added successfully!', 'success')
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
    const appName = apps[index].name
    apps.splice(index, 1)
    saveApps()
    renderApps()
    showToast(`"${appName}" deleted successfully`, 'success')
  }
}

// Sorting functionality
sortSelect?.addEventListener('change', () => {
  currentSort = sortSelect.value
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
  showToast('Projects exported successfully!', 'success')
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
        showToast('Invalid file format. Please select a valid JSON export file.', 'error')
        return
      }

      // Validate that imported data has required fields
      const isValid = importedApps.every(app =>
        app.id && app.name && app.url && app.description && app.category
      )

      if (!isValid) {
        showToast('Invalid app data format in file.', 'error')
        return
      }

      // Confirm before overwriting
      if (confirm(`Import ${importedApps.length} apps? This will replace your current apps.`)) {
        apps.length = 0
        apps.push(...importedApps)
        saveApps()
        renderApps()
        showToast(`${importedApps.length} projects imported successfully!`, 'success')
      }
    } catch (error) {
      showToast('Error reading file. Please select a valid JSON file.', 'error')
      console.error('Import error:', error)
    }
  }
  reader.readAsText(file)

  // Reset input so same file can be imported again
  importFile.value = ''
})

// Admin authentication handlers
loginBtn?.addEventListener('click', () => {
  adminLoginModal?.classList.add('active')
})

cancelLoginBtn?.addEventListener('click', () => {
  adminLoginModal?.classList.remove('active')
  adminLoginForm?.reset()
})

adminLoginModal?.addEventListener('click', (e) => {
  if (e.target === adminLoginModal) {
    adminLoginModal.classList.remove('active')
    adminLoginForm?.reset()
  }
})

adminLoginForm?.addEventListener('submit', async (e) => {
  e.preventDefault()

  const passwordInput = document.getElementById('adminPassword') as HTMLInputElement
  const password = passwordInput.value

  const hash = await hashPassword(password)

  if (hash === ADMIN_PASSWORD_HASH) {
    setAdminAuthentication(true)
    adminLoginModal?.classList.remove('active')
    adminLoginForm?.reset()
    showToast('Successfully logged in!', 'success')
  } else {
    showToast('Incorrect password', 'error')
    passwordInput.value = ''
    passwordInput.focus()
  }
})

logoutBtn?.addEventListener('click', () => {
  if (confirm('Are you sure you want to logout?')) {
    setAdminAuthentication(false)
    showToast('Logged out successfully', 'info')
  }
})

// Cal.com preload handler to ensure Cal is ready before rendering
function waitForCal(callback: () => void): void {
  if (typeof window.Cal !== 'undefined') {
    callback()
  } else {
    setTimeout(() => waitForCal(callback), 100)
  }
}

// Initialize admin UI on page load
updateAdminUI()

// Initial render - wait for Cal.com to be ready first
waitForCal(() => {
  renderApps()
})
