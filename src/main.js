const themeStorageKey = 'hci-initiative-theme'
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')

function readSavedTheme() {
    try {
        const savedTheme = window.localStorage.getItem(themeStorageKey)
        return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null
    } catch (error) {
        return null
    }
}

function saveTheme(theme) {
    try {
        window.localStorage.setItem(themeStorageKey, theme)
    } catch (error) {
        // The theme still applies to the current page when storage is unavailable.
    }
}

function readRequestedTheme() {
    const requestedTheme = new URLSearchParams(window.location.search).get('theme')
    return requestedTheme === 'light' || requestedTheme === 'dark' ? requestedTheme : null
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
}

const sunIcon = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.28 5.28l1.41 1.41m10.62 10.62 1.41 1.41M5.28 18.72l1.41-1.41M17.31 6.69l1.41-1.41"></path>'
const moonIcon = '<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7Z"></path>'
const themeIcon = (name, body) => `<svg class="${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`

function renderThemeToggle() {
    const toggle = document.getElementById('theme-toggle')
    if (!toggle) return

    if (!toggle.querySelector('.theme-switch-track')) {
        toggle.innerHTML = `<span class="theme-switch-track" aria-hidden="true">${themeIcon('theme-switch-ghost theme-switch-ghost--sun', sunIcon)}${themeIcon('theme-switch-ghost theme-switch-ghost--moon', moonIcon)}<span class="theme-switch-knob">${themeIcon('theme-switch-icon theme-switch-icon--sun', sunIcon)}${themeIcon('theme-switch-icon theme-switch-icon--moon', moonIcon)}</span></span>`
    }

    const dark = document.documentElement.dataset.theme === 'dark'
    toggle.setAttribute('aria-checked', String(dark))
    toggle.setAttribute('aria-label', 'Dark mode')
    toggle.title = dark ? 'Switch to day mode' : 'Switch to night mode'
}

function switchTheme() {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
    applyTheme(nextTheme)
    saveTheme(nextTheme)
    renderThemeToggle()
}

applyTheme(readRequestedTheme() || readSavedTheme() || (systemTheme.matches ? 'dark' : 'light'))

// Event delegation works even if the header button is rendered later.
document.addEventListener('click', function (event) {
    const target = event.target.closest ? event.target.closest('#theme-toggle') : null
    if (!target) return
    event.preventDefault()
    switchTheme()
})

document.addEventListener('DOMContentLoaded', function () {
    const scrollRegion = document.getElementById('site-scroll')
    if (scrollRegion) {
        function syncScrollGutter() {
            const width = scrollRegion.offsetWidth - scrollRegion.clientWidth
            document.documentElement.style.setProperty('--site-scrollbar-width', `${width}px`)
            document.documentElement.style.setProperty('--site-scroll-height', `${scrollRegion.clientHeight}px`)
        }
        syncScrollGutter()
        if ('ResizeObserver' in window) new ResizeObserver(syncScrollGutter).observe(scrollRegion)
        window.addEventListener('resize', syncScrollGutter, { passive: true })
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) syncScrollGutter()
        })
    }
    const nav = document.getElementById('site-nav')

    if (nav) {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html'
        nav.querySelectorAll('a[href]').forEach(function (link) {
            if (link.getAttribute('href') === currentPage) link.setAttribute('aria-current', 'page')
        })
    }

    if (nav && nav.querySelector('ul') && !document.getElementById('theme-toggle')) {
        const toggleItem = document.createElement('li')
        toggleItem.className = 'theme-toggle-item'
        toggleItem.innerHTML = '<button id="theme-toggle" class="theme-toggle" type="button" aria-label="Switch to day mode"></button>'
        nav.querySelector('ul').appendChild(toggleItem)
    }

    renderThemeToggle()
})

function followSystemTheme(event) {
    if (readSavedTheme()) return
    applyTheme(event.matches ? 'dark' : 'light')
    renderThemeToggle()
}

if (typeof systemTheme.addEventListener === 'function') {
    systemTheme.addEventListener('change', followSystemTheme)
} else if (typeof systemTheme.addListener === 'function') {
    systemTheme.addListener(followSystemTheme)
}
