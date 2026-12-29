/* =========================================================
   CORNINGCODE — PORTFOLIO SYSTEM
   Central project data, search, filters and detail pages.
   ========================================================= */

;(() => {
  "use strict"

  // -------------------------------------------------------
  // COPYRIGHT
  // -------------------------------------------------------

  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear()
  })

  // -------------------------------------------------------
  // CATALOG
  // -------------------------------------------------------

  const catalog = document.querySelector(
    "[data-portfolio-catalog], .store-product-grid, .portfolio-grid",
  )

  if (!catalog) return

  const isPortfolio = catalog.classList.contains("portfolio-grid")

  const products = Array.from(
    catalog.querySelectorAll(
      "[data-category], .store-product, .project-card, .work-card",
    ),
  )

  const searchInput = document.querySelector(
    "[data-portfolio-search], #portfolio-search, #project-search, .portfolio-search input",
  )

  const filterButtons = Array.from(
    document.querySelectorAll("[data-filter], .filter-button"),
  )

  const resultsCount = document.querySelector(
    "[data-portfolio-results], .portfolio-results",
  )

  const emptyMessage = document.querySelector(
    "[data-portfolio-empty], .portfolio-empty",
  )

  const projectDetail = document.querySelector("#project-detail")

  const projectDatabase = window.CORNINGCODE_PROJECTS || {}

  let activeFilter = "all"
  let searchTerm = ""

  // -------------------------------------------------------
  // HELPERS
  // -------------------------------------------------------

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, " ")
  }

  function slugify(value) {
    return normalize(value)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag)

    if (className) element.className = className
    if (text !== undefined) element.textContent = text

    return element
  }

  function addText(parent, tag, className, text) {
    const element = createElement(tag, className, text)
    parent.appendChild(element)
    return element
  }

  function addSection(parent, heading, content) {
    if (!content) return

    const section = createElement("section", "project-detail-section")

    addText(section, "h2", "", heading)

    if (Array.isArray(content)) {
      const list = createElement("ul", "project-detail-list")

      content.forEach((item) => {
        if (item) addText(list, "li", "", item)
      })

      if (list.children.length) {
        section.appendChild(list)
      }
    } else {
      addText(section, "p", "", content)
    }

    if (section.children.length > 1) {
      parent.appendChild(section)
    }
  }

  function safeUrl(value) {
    if (!value) return ""

    try {
      const url = new URL(value, window.location.origin)

      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return ""
      }

      return url.href
    } catch {
      return ""
    }
  }

  // -------------------------------------------------------
  // FILTERING AND SEARCH
  // -------------------------------------------------------

  function getProductCategory(product) {
    return normalize(
      product.dataset.category || product.dataset.filter || "all",
    )
  }

  function getProductText(product) {
    return normalize(
      product.textContent +
        " " +
        (product.dataset.search || "") +
        " " +
        (product.dataset.tags || "") +
        " " +
        (product.dataset.title || ""),
    )
  }

  function matchesFilter(product) {
    if (activeFilter === "all") return true

    return getProductCategory(product)
      .split(/[\s,]+/)
      .includes(activeFilter)
  }

  function matchesSearch(product) {
    return !searchTerm || getProductText(product).includes(searchTerm)
  }

  function updateCatalog() {
    let visibleCount = 0

    products.forEach((product) => {
      const visible = matchesFilter(product) && matchesSearch(product)

      product.hidden = !visible

      if (visible) visibleCount++
    })

    if (resultsCount) {
      resultsCount.textContent = `${visibleCount} ${visibleCount === 1 ? "result" : "results"} found`
    }

    if (emptyMessage) {
      emptyMessage.hidden = visibleCount !== 0
    }

    catalog.dataset.visibleCount = String(visibleCount)
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchTerm = normalize(event.target.value)
      updateCatalog()
    })
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = normalize(
        button.dataset.filter || button.dataset.category || button.textContent,
      )

      filterButtons.forEach((item) => {
        const selected = item === button

        item.classList.toggle("active", selected)
        item.setAttribute("aria-pressed", String(selected))
      })

      updateCatalog()
    })
  })

  document.querySelectorAll("[data-clear-filters]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = "all"
      searchTerm = ""

      if (searchInput) searchInput.value = ""

      filterButtons.forEach((item) => {
        const selected =
          normalize(item.dataset.filter || item.textContent) === "all"

        item.classList.toggle("active", selected)
        item.setAttribute("aria-pressed", String(selected))
      })

      updateCatalog()
    })
  })

  // -------------------------------------------------------
  // PROJECT DETAILS
  // -------------------------------------------------------

  if (isPortfolio && projectDetail) {
    const projectCards = products.filter((product) =>
      product.classList.contains("portfolio-item"),
    )

    const toolbar = document.querySelector(".portfolio-toolbar")
    const filters = document.querySelector(".portfolio-filters")

    function makeProjectId(card) {
      return slugify(
        card.dataset.title || card.querySelector("h3")?.textContent || "",
      )
    }

    function getProjectRecord(card) {
      const id = makeProjectId(card)

      return projectDatabase[id] || null
    }

    function getFallbackDescription(card) {
      return (
        card.querySelector(".portfolio-card-content > p")?.textContent.trim() ||
        ""
      )
    }

    function getFallbackTags(card) {
      return Array.from(card.querySelectorAll(".project-tags span")).map(
        (tag) => tag.textContent.trim(),
      )
    }

    function getFallbackAvailability(card) {
      return (
        card.querySelector(".project-availability")?.textContent.trim() || ""
      )
    }

    function getFallbackLink(card) {
      const link = card.querySelector(".portfolio-card-content a.text-link")

      if (!link) return null

      return {
        href: link.getAttribute("href"),
        text: link.textContent.trim(),
        external: link.target === "_blank",
      }
    }

    function renderScreenshots(parent, screenshots) {
      if (!Array.isArray(screenshots) || !screenshots.length) {
        return
      }

      const section = createElement("section", "project-detail-section")

      addText(section, "h2", "", "Project Screenshots")

      const gallery = createElement("div", "project-detail-gallery")

      screenshots.forEach((item) => {
        const source = typeof item === "string" ? item : item?.url || item?.src

        const imageUrl = safeUrl(source)

        if (!imageUrl) return

        const figure = createElement("figure", "project-detail-gallery-item")

        const image = document.createElement("img")
        image.src = imageUrl
        image.alt =
          typeof item === "object"
            ? item.alt || "Project screenshot"
            : "Project screenshot"
        image.loading = "lazy"

        figure.appendChild(image)

        if (typeof item === "object" && item.caption) {
          addText(figure, "figcaption", "", item.caption)
        }

        gallery.appendChild(figure)
      })

      if (gallery.children.length) {
        section.appendChild(gallery)
        parent.appendChild(section)
      }
    }

    function renderProjectDetail(card, updateURL = true) {
      if (!card) return

      const record = getProjectRecord(card)

      const title =
        record?.title ||
        card.querySelector("h3")?.textContent.trim() ||
        "Project"

      const description = record?.subtitle || getFallbackDescription(card)

      const overview = record?.overview || getFallbackDescription(card)

      const features = record?.features || []

      const technologies = record?.technologies || getFallbackTags(card)

      const integrations = record?.integrations || []

      const screenshots = record?.screenshots || []

      const availability = record?.availability || getFallbackAvailability(card)

      const demoUrl = safeUrl(record?.demoUrl)

      const fallbackLink = getFallbackLink(card)

      const projectId = makeProjectId(card)

      projectDetail.replaceChildren()

      const inner = createElement("div", "project-detail-inner")

      const backButton = createElement(
        "button",
        "project-back-button",
        "← Back to all projects",
      )

      backButton.type = "button"
      backButton.dataset.projectBack = ""

      inner.appendChild(backButton)

      // Project artwork
      const artwork = card.querySelector(".portfolio-art")

      if (artwork) {
        const artContainer = createElement("div", "project-detail-art")

        artContainer.appendChild(artwork.cloneNode(true))
        inner.appendChild(artContainer)
      }

      // Main content
      const content = createElement("div", "project-detail-content")

      addText(content, "span", "eyebrow", "CORNINGCODE PROJECT")

      addText(content, "h1", "", title)

      if (description) {
        addText(content, "p", "project-detail-description", description)
      }

      if (availability) {
        addText(content, "p", "project-detail-availability", availability)
      }

      // Technology tags
      if (technologies.length) {
        const tags = createElement("div", "project-detail-tags")

        technologies.forEach((technology) => {
          addText(tags, "span", "project-detail-tag", technology)
        })

        content.appendChild(tags)
      }

      // Demo button
      const demoLink = demoUrl || safeUrl(fallbackLink?.href)

      if (demoLink) {
        const link = createElement(
          "a",
          "btn btn-primary",
          record?.demoLabel || fallbackLink?.text || "View Project",
        )

        link.href = demoLink

        if (new URL(demoLink).origin !== window.location.origin) {
          link.target = "_blank"
          link.rel = "noopener noreferrer"
        }

        content.appendChild(link)
      }

      // Detailed project sections
      addSection(content, "Project Overview", overview)
      addSection(content, "Key Features", features)
      addSection(content, "Technologies & Tools", technologies)
      addSection(content, "Integrations", integrations)

      renderScreenshots(content, screenshots)

      // Contact section
      const contact = createElement("section", "project-detail-section")

      addText(contact, "h2", "", "Interested in Something Similar?")

      addText(
        contact,
        "p",
        "",
        "Contact CorningCode to discuss a similar project or a custom solution for your business.",
      )

      const contactLink = createElement(
        "a",
        "text-link",
        "Discuss a similar project →",
      )

      contactLink.href = "/#contact"

      contact.appendChild(contactLink)
      content.appendChild(contact)

      inner.appendChild(content)
      projectDetail.appendChild(inner)

      // Switch views
      catalog.hidden = true
      projectDetail.hidden = false

      if (toolbar) toolbar.hidden = true
      if (filters) filters.hidden = true
      if (resultsCount) resultsCount.hidden = true
      if (emptyMessage) emptyMessage.hidden = true

      document.title = `${title} | CorningCode Portfolio`

      if (updateURL) {
        history.pushState(
          { project: projectId },
          "",
          `/work.html?project=${encodeURIComponent(projectId)}`,
        )
      }

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }

    // -----------------------------------------------------
    // RETURN TO PORTFOLIO
    // -----------------------------------------------------

    function showPortfolio(updateURL = true) {
      projectDetail.hidden = true
      projectDetail.replaceChildren()

      catalog.hidden = false

      if (toolbar) toolbar.hidden = false
      if (filters) filters.hidden = false
      if (resultsCount) resultsCount.hidden = false

      document.title = "Our Work & Portfolio | CorningCode"

      if (updateURL) {
        history.pushState({}, "", "/work.html")
      }

      updateCatalog()

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      })
    }

    // -----------------------------------------------------
    // URL ROUTING
    // -----------------------------------------------------

    function openProjectFromURL() {
      const params = new URLSearchParams(window.location.search)

      const requestedProject = slugify(params.get("project") || "")

      if (!requestedProject) {
        showPortfolio(false)
        return
      }

      const matchingCard = projectCards.find((card) => {
        return makeProjectId(card) === requestedProject
      })

      if (matchingCard) {
        renderProjectDetail(matchingCard, false)
      } else {
        showPortfolio(false)
      }
    }

    // -----------------------------------------------------
    // CLICKABLE PROJECT CARDS
    // -----------------------------------------------------

    projectCards.forEach((card) => {
      card.style.cursor = "pointer"

      card.setAttribute("tabindex", "0")
      card.setAttribute("role", "link")

      card.addEventListener("click", (event) => {
        // Preserve actual links and interactive controls.
        if (event.target.closest("a, button, input, select, textarea")) {
          return
        }

        renderProjectDetail(card)
      })

      card.addEventListener("keydown", (event) => {
        if (
          event.target !== card ||
          (event.key !== "Enter" && event.key !== " ")
        ) {
          return
        }

        event.preventDefault()
        renderProjectDetail(card)
      })
    })

    // -----------------------------------------------------
    // DETAIL BACK BUTTON
    // -----------------------------------------------------

    projectDetail.addEventListener("click", (event) => {
      if (event.target.closest("[data-project-back]")) {
        showPortfolio()
      }
    })

    // -----------------------------------------------------
    // BROWSER BACK / FORWARD
    // -----------------------------------------------------

    window.addEventListener("popstate", () => {
      openProjectFromURL()
    })

    // -----------------------------------------------------
    // INITIAL PAGE LOAD
    // -----------------------------------------------------

    openProjectFromURL()
  }

  // -------------------------------------------------------
  // INITIAL CATALOG
  // -------------------------------------------------------

  updateCatalog()
})()
