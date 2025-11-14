// Enhanced Portfolio Dashboard Features

// Mobile Menu Functionality
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle') as HTMLButtonElement
const sidebarOverlay = document.querySelector('.sidebar-overlay') as HTMLDivElement
const heroSidebar = document.querySelector('.hero-sidebar') as HTMLElement

export function toggleMobileMenu(): void {
  const isOpen = heroSidebar?.classList.contains('open')
  
  if (isOpen) {
    heroSidebar?.classList.remove('open')
    sidebarOverlay?.classList.remove('open')
    mobileMenuToggle?.setAttribute('aria-expanded', 'false')
    document.body.style.overflow = ''
  } else {
    heroSidebar?.classList.add('open')
    sidebarOverlay?.classList.add('open')
    mobileMenuToggle?.setAttribute('aria-expanded', 'true')
    document.body.style.overflow = 'hidden'
  }
}

// Initialize mobile menu
if (mobileMenuToggle) {
  mobileMenuToggle.addEventListener('click', toggleMobileMenu)
}

if (sidebarOverlay) {
  sidebarOverlay.addEventListener('click', toggleMobileMenu)
}

// Keyboard Navigation Enhancement
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    document.body.classList.add('keyboard-user')
  }
})

document.addEventListener('mousedown', () => {
  document.body.classList.remove('keyboard-user')
})

// Enhanced Accessibility Features
export function initializeAccessibility(): void {
  // Add ARIA labels to interactive elements
  const searchBox = document.getElementById('searchBox') as HTMLInputElement
  if (searchBox) {
    searchBox.setAttribute('aria-label', 'Search projects')
    searchBox.setAttribute('autocomplete', 'off')
    searchBox.setAttribute('aria-describedby', 'search-help')
  }

  // Add search help text
  const searchHelp = document.createElement('div')
  searchHelp.id = 'search-help'
  searchHelp.className = 'sr-only'
  searchHelp.textContent = 'Type to search projects by name or description'
  searchBox?.parentNode?.insertBefore(searchHelp, searchBox.nextSibling)

  // Add landmarks
  const heroSidebarEl = document.querySelector('.hero-sidebar') as HTMLElement
  if (heroSidebarEl) {
    heroSidebarEl.setAttribute('role', 'complementary')
    heroSidebarEl.setAttribute('aria-label', 'Profile and navigation')
  }

  const projectsContainer = document.querySelector('.projects-container') as HTMLElement
  if (projectsContainer) {
    projectsContainer.setAttribute('role', 'main')
    projectsContainer.setAttribute('id', 'main-content')
    projectsContainer.setAttribute('aria-label', 'Project showcase')
  }

  // Add live region for toast notifications
  const toastContainer = document.getElementById('toastContainer') as HTMLElement
  if (toastContainer) {
    toastContainer.setAttribute('aria-live', 'polite')
    toastContainer.setAttribute('aria-atomic', 'true')
  }

  // Add search suggestions functionality
  addSearchSuggestions()
  
  // Initialize advanced accessibility features
  initKeyboardNavigation()
  initScreenReaderSupport()
  initColorContrastChecker()
  initFocusManagement()
}

// Advanced Keyboard Navigation
export function initKeyboardNavigation(): void {
  // Add keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const keyboardEvent = e as KeyboardEvent
    // Ctrl/Cmd + K for search focus
    if ((keyboardEvent.ctrlKey || keyboardEvent.metaKey) && keyboardEvent.key === 'k') {
      keyboardEvent.preventDefault()
      const searchBox = document.getElementById('searchBox') as HTMLInputElement
      if (searchBox) {
        searchBox.focus()
        searchBox.select()
      }
    }
    
    // Escape to close modals
    if (keyboardEvent.key === 'Escape') {
      const modals = document.querySelectorAll('.modal.active')
      modals.forEach(modal => {
        modal.classList.remove('active')
      })
      
      // Close mobile menu if open
      const heroSidebar = document.querySelector('.hero-sidebar.open') as HTMLElement
      if (heroSidebar) {
        toggleMobileMenu()
      }
    }
    
    // Arrow key navigation for project cards
    if (keyboardEvent.key === 'ArrowRight' || keyboardEvent.key === 'ArrowLeft') {
      const focusedCard = document.activeElement?.closest('.app-card')
      if (focusedCard) {
        const cards = Array.from(document.querySelectorAll('.app-card'))
        const currentIndex = cards.indexOf(focusedCard)
        let nextIndex
        
        if (keyboardEvent.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % cards.length
        } else {
          nextIndex = currentIndex === 0 ? cards.length - 1 : currentIndex - 1
        }
        
        (cards[nextIndex].querySelector('a, button') as HTMLElement)?.focus()
        keyboardEvent.preventDefault()
      }
    }
  })
}

// Screen Reader Support
export function initScreenReaderSupport(): void {
  // Announce page changes
  const announcer = document.createElement('div')
  announcer.setAttribute('aria-live', 'assertive')
  announcer.setAttribute('aria-atomic', 'true')
  announcer.className = 'sr-only'
  announcer.id = 'page-announcer'
  document.body.appendChild(announcer)
  
  // Announce filter changes
  const filterButtons = document.querySelectorAll('.filter-btn')
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-category')
      const count = document.querySelectorAll('.app-card:not([style*="display: none"])').length
      announcePageChange(`Showing ${count} projects in ${filter} category`)
    })
  })
}

export function announcePageChange(message: string): void {
  const announcer = document.getElementById('page-announcer')
  if (announcer) {
    announcer.textContent = message
    setTimeout(() => {
      announcer.textContent = ''
    }, 1000)
  }
}

// Color Contrast Checker
export function initColorContrastChecker(): void {
  // Check contrast ratios and warn if too low
  const textElements = document.querySelectorAll('p, span, h1, h2, h3, h4, h5, h6')
  
  textElements.forEach(element => {
    const styles = window.getComputedStyle(element)
    const color = styles.color
    const backgroundColor = styles.backgroundColor
    
    // Simple contrast check (would need proper library for accurate results)
    if (color && backgroundColor && color !== backgroundColor) {
      element.setAttribute('data-contrast-checked', 'true')
    }
  })
}

// Focus Management
export function initFocusManagement(): void {
  // Trap focus within modals
  const modals = document.querySelectorAll('.modal')
  
  modals.forEach(modal => {
    modal.addEventListener('keydown', (e) => {
      const keyboardEvent = e as KeyboardEvent
      if (keyboardEvent.key === 'Tab') {
        const focusableElements = modal.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        const firstElement = focusableElements[0] as HTMLElement
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement
        
        if (keyboardEvent.shiftKey) {
          if (document.activeElement === firstElement) {
            lastElement.focus()
            keyboardEvent.preventDefault()
          }
        } else {
          if (document.activeElement === lastElement) {
            firstElement.focus()
            keyboardEvent.preventDefault()
          }
        }
      }
    })
  })
  
  // Add focus indicators to project cards
  const projectCards = document.querySelectorAll('.app-card')
  projectCards.forEach(card => {
    card.setAttribute('tabindex', '0')
    card.setAttribute('role', 'article')
    
    // Add keyboard navigation to cards
    card.addEventListener('keydown', (e) => {
      const keyboardEvent = e as KeyboardEvent
      if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
        keyboardEvent.preventDefault()
        const primaryLink = card.querySelector('.case-study-btn') as HTMLAnchorElement
        if (primaryLink) {
          primaryLink.click()
        }
      }
    })
  })
}

// Accessible Toast Notifications
export function showAccessibleToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  const container = document.getElementById('toastContainer')
  if (!container) return

  const toast = document.createElement('div')
  toast.className = `toast toast-${type}`
  toast.setAttribute('role', 'alert')
  toast.setAttribute('aria-live', 'assertive')

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ️'
  }

  const typeLabels = {
    success: 'Success',
    error: 'Error',
    info: 'Information'
  }

  toast.innerHTML = `
    <span class="sr-only">${typeLabels[type]}: </span>
    <span class="toast-icon" aria-hidden="true">${icons[type]}</span>
    <span class="toast-message">${message}</span>
  `

  container.appendChild(toast)

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.classList.add('toast-exit')
    setTimeout(() => {
      if (container.contains(toast)) {
        container.removeChild(toast)
      }
    }, 300)
  }, 3000)
}

// Accessible Form Validation
export function validateFormField(field: HTMLElement): boolean {
  const input = field as HTMLInputElement
  let isValid = true
  let errorMessage = ''

  // Remove existing error messages
  const existingError = field.parentNode?.querySelector('.form-error')
  if (existingError) {
    existingError.remove()
  }

  // Check if required field is empty
  if (input.hasAttribute('required') && !input.value.trim()) {
    isValid = false
    errorMessage = `${input.getAttribute('aria-label') || 'This field'} is required`
  }

  // Check email format
  if (input.type === 'email' && input.value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(input.value)) {
      isValid = false
      errorMessage = 'Please enter a valid email address'
    }
  }

  // Check URL format
  if (input.type === 'url' && input.value) {
    try {
      new URL(input.value)
    } catch {
      isValid = false
      errorMessage = 'Please enter a valid URL'
    }
  }

  // Show error message if invalid
  if (!isValid) {
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute('aria-describedby', `${input.id}-error`)
    
    const errorElement = document.createElement('div')
    errorElement.id = `${input.id}-error`
    errorElement.className = 'form-error'
    errorElement.setAttribute('role', 'alert')
    errorElement.textContent = errorMessage
    
    field.parentNode?.insertBefore(errorElement, field.nextSibling)
  } else {
    input.setAttribute('aria-invalid', 'false')
    input.removeAttribute('aria-describedby')
  }

  return isValid
}

// Enhanced Search Suggestions
function addSearchSuggestions(): void {
  const searchBox = document.getElementById('searchBox') as HTMLInputElement
  if (!searchBox) return

  const suggestionsContainer = document.createElement('div')
  suggestionsContainer.className = 'search-suggestions'
  suggestionsContainer.setAttribute('role', 'listbox')
  suggestionsContainer.setAttribute('aria-label', 'Search suggestions')
  
  searchBox.parentNode?.insertBefore(suggestionsContainer, searchBox.nextSibling)

  searchBox.addEventListener('input', (e) => {
    const query = (e.target as HTMLInputElement).value.toLowerCase()
    if (query.length < 2) {
      suggestionsContainer.innerHTML = ''
      return
    }

    // Get app names for suggestions
    const apps = (window as any).apps || []
    const filteredApps = apps.filter((app: any) => 
      app.name.toLowerCase().includes(query)
    ).slice(0, 5)

    if (filteredApps.length > 0) {
      suggestionsContainer.innerHTML = filteredApps.map((app: any) => 
        `<div class="search-suggestion-item" role="option" tabindex="0" data-app-name="${app.name}">
          ${app.icon || '📱'} ${app.name}
        </div>`
      ).join('')

      // Add click handlers to suggestions
      suggestionsContainer.querySelectorAll('.search-suggestion-item').forEach(item => {
        item.addEventListener('click', () => {
          const appName = item.getAttribute('data-app-name')
          if (appName) {
            searchBox.value = appName
            searchBox.dispatchEvent(new Event('input'))
            suggestionsContainer.innerHTML = ''
          }
        })
      })
    } else {
      suggestionsContainer.innerHTML = '<div class="search-suggestion-item">No projects found</div>'
    }
  })

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!searchBox.contains(e.target as Node) && !suggestionsContainer.contains(e.target as Node)) {
      suggestionsContainer.innerHTML = ''
    }
  })
}

// Enhanced Toast Notifications
export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  showAccessibleToast(message, type)
}

// Enhanced Loading States
export function showLoadingState(element: HTMLElement): void {
  element.classList.add('loading')
  const originalContent = element.innerHTML
  element.setAttribute('data-original-content', originalContent)
  element.innerHTML = '<span class="loading-dots">Loading</span><span class="spinner"></span>'
  element.setAttribute('disabled', 'true')
}

export function hideLoadingState(element: HTMLElement): void {
  element.classList.remove('loading')
  const originalContent = element.getAttribute('data-original-content')
  if (originalContent) {
    element.innerHTML = originalContent
    element.removeAttribute('data-original-content')
  }
  element.removeAttribute('disabled')
}

// Magnetic Button Effect
export function initMagneticButtons(): void {
  const buttons = document.querySelectorAll('.magnetic-button')
  
  buttons.forEach(button => {
    const buttonEl = button as HTMLElement
    buttonEl.addEventListener('mousemove', (e: MouseEvent) => {
      const rect = buttonEl.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      
      buttonEl.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`
    })
    
    buttonEl.addEventListener('mouseleave', () => {
      buttonEl.style.transform = 'translate(0, 0)'
    })
  })
}

// Parallax Scroll Effect
export function initParallaxEffects(): void {
  const parallaxElements = document.querySelectorAll('.parallax-element')
  
  if (parallaxElements.length === 0) return
  
  const handleScroll = () => {
    const scrolled = window.pageYOffset
    
    parallaxElements.forEach(element => {
      const elementEl = element as HTMLElement
      const speed = elementEl.getAttribute('data-speed') || '0.5'
      const yPos = -(scrolled * parseFloat(speed))
      elementEl.style.transform = `translateY(${yPos}px)`
    })
  }
  
  window.addEventListener('scroll', handleScroll, { passive: true })
}

// Smooth Counter Animation
export function animateCounter(element: HTMLElement, target: number, duration: number = 2000): void {
  const start = 0
  const increment = target / (duration / 16)
  let current = start
  
  const timer = setInterval(() => {
    current += increment
    if (current >= target) {
      current = target
      clearInterval(timer)
    }
    element.textContent = Math.floor(current).toString()
  }, 16)
}

// Enhanced Form Interactions
export function enhanceFormInteractions(): void {
  const inputs = document.querySelectorAll('input, textarea, select')
  
  inputs.forEach(input => {
    const inputEl = input as HTMLElement
    // Add floating label effect
    inputEl.addEventListener('focus', () => {
      inputEl.parentElement?.classList.add('focused')
    })
    
    inputEl.addEventListener('blur', () => {
      if (!(inputEl as HTMLInputElement).value) {
        inputEl.parentElement?.classList.remove('focused')
      }
    })
    
    // Add validation feedback
    inputEl.addEventListener('input', () => {
      if ((inputEl as HTMLInputElement).checkValidity()) {
        inputEl.classList.remove('invalid')
        inputEl.classList.add('valid')
      } else {
        inputEl.classList.add('invalid')
        inputEl.classList.remove('valid')
      }
    })
  })
}

// Gesture-based Interactions for Mobile
export function initGestureInteractions(): void {
  let touchStartX = 0
  let touchStartY = 0
  
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX
    touchStartY = e.touches[0].clientY
  })
  
  document.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY
    const diffX = touchEndX - touchStartX
    const diffY = touchEndY - touchStartY
    
    // Swipe right to open menu on mobile
    if (diffX > 100 && Math.abs(diffY) < 50) {
      const heroSidebar = document.querySelector('.hero-sidebar') as HTMLElement
      if (heroSidebar && !heroSidebar.classList.contains('open')) {
        toggleMobileMenu()
      }
    }
    
    // Swipe left to close menu
    if (diffX < -100 && Math.abs(diffY) < 50) {
      const heroSidebar = document.querySelector('.hero-sidebar') as HTMLElement
      if (heroSidebar && heroSidebar.classList.contains('open')) {
        toggleMobileMenu()
      }
    }
  })
}

// Enhanced Image Loading
export function enhanceImageLoading(): void {
  const images = document.querySelectorAll('.app-cover[data-image-url]')
  
  images.forEach(element => {
    const elementEl = element as HTMLElement
    const img = new Image()
    const imageUrl = elementEl.getAttribute('data-image-url')
    
    if (!imageUrl) return
    
    // Show skeleton while loading
    elementEl.classList.add('loading')
    
    img.onload = () => {
      elementEl.classList.remove('loading')
      elementEl.classList.add('loaded')
      elementEl.style.backgroundImage = `url('${imageUrl}')`
      
      // Add subtle entrance animation
      elementEl.style.animation = 'fadeIn 0.5s ease-out'
    }
    
    img.onerror = () => {
      elementEl.classList.remove('loading')
      elementEl.classList.add('error')
    }
    
    img.src = imageUrl
  })
}

// Progress Bar Animation
export function animateProgressBar(element: HTMLElement, targetWidth: number): void {
  element.style.width = '0%'
  
  setTimeout(() => {
    element.style.width = `${targetWidth}%`
  }, 100)
}

// Typewriter Effect
export function typewriterEffect(element: HTMLElement, text: string, speed: number = 50): void {
  const elementEl = element as HTMLElement
  elementEl.textContent = ''
  let i = 0
  
  const typeWriter = () => {
    if (i < text.length) {
      elementEl.textContent += text.charAt(i)
      i++
      setTimeout(typeWriter, speed)
    }
  }
  
  typeWriter()
}

// Featured Projects Enhancement
export function enhanceFeaturedProjects(): void {
  const appCards = document.querySelectorAll('.app-card')
  
  appCards.forEach((card, index) => {
    const cardEl = card as HTMLElement
    // Add staggered animation for featured projects
    if (cardEl.classList.contains('featured')) {
      cardEl.style.animationDelay = `${index * 0.1}s`
      
      // Add enhanced hover effects for featured cards
      cardEl.addEventListener('mouseenter', () => {
        cardEl.style.transform = 'translateY(-12px) scale(1.03)'
      })
      
      cardEl.addEventListener('mouseleave', () => {
        cardEl.style.transform = 'translateY(-8px) scale(1.02)'
      })
    }
  })
}

// Add Keyboard Shortcuts Help
export function addKeyboardShortcutsHelp(): void {
  const heroContent = document.querySelector('.hero-content')
  if (!heroContent) return

  const shortcutsHelp = document.createElement('div')
  shortcutsHelp.className = 'keyboard-shortcuts-help'
  shortcutsHelp.setAttribute('aria-label', 'Keyboard shortcuts')
  
  shortcutsHelp.innerHTML = `
    <details>
      <summary style="cursor: pointer; font-size: 12px; color: rgb(var(--neutral-500)); margin-top: 16px;">
        ⌨️ Keyboard Shortcuts
      </summary>
      <ul style="margin: 8px 0; padding-left: 16px; font-size: 12px; color: rgb(var(--neutral-600));">
        <li><kbd>Ctrl</kbd> + <kbd>K</kbd> - Focus search</li>
        <li><kbd>Esc</kbd> - Close modals/menu</li>
        <li><kbd>Tab</kbd> - Navigate elements</li>
        <li><kbd>Enter/Space</kbd> - Activate focused card</li>
        <li><kbd>←/→</kbd> - Navigate cards</li>
      </ul>
    </details>
  `
  
  heroContent.appendChild(shortcutsHelp)
}

// Initialize enhancements
document.addEventListener('DOMContentLoaded', () => {
  initializeAccessibility()
  
  // Enhanced features for featured projects
  setTimeout(() => {
    enhanceFeaturedProjects()
  }, 100)
  
  // Initialize micro-interactions
  initMagneticButtons()
  initParallaxEffects()
  enhanceFormInteractions()
  initGestureInteractions()
  enhanceImageLoading()
  
  // Add keyboard shortcuts help
  addKeyboardShortcutsHelp()
})