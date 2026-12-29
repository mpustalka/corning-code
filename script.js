
/* CorningCode Website Scripts */

(() => {
  "use strict";

  // Automatically update the copyright year.
  const yearElement = document.querySelector("#year, [data-current-year]");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Mobile navigation.
  const menuButton = document.querySelector(
    '[data-menu-toggle], .menu-toggle, .nav-toggle, #menu-toggle'
  );

  const navigation = document.querySelector(
    '[data-navigation], .nav, .site-nav, .main-nav, .nav-links, #site-nav, #main-nav'
  );

  if (menuButton && navigation) {
    menuButton.setAttribute("aria-expanded", "false");

    menuButton.addEventListener("click", () => {
      const isOpen =
        menuButton.getAttribute("aria-expanded") === "true";

      menuButton.setAttribute("aria-expanded", String(!isOpen));

      navigation.classList.toggle("is-open", !isOpen);
      navigation.classList.toggle("open", !isOpen);

      document.body.classList.toggle("menu-open", !isOpen);
    });

    // Close menu after clicking a navigation link.
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");

        navigation.classList.remove("is-open", "open");
        document.body.classList.remove("menu-open");
      });
    });

    // Close menu when pressing Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open", "open");
        document.body.classList.remove("menu-open");
      }
    });
  }

  // Smooth scrolling for internal links.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      if (history.replaceState) {
        history.replaceState(null, "", targetId);
      }
    });
  });

  // Reveal elements as they enter the viewport.
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  }

  // FAQ accordion functionality.
  document.querySelectorAll("[data-faq-question]").forEach((button) => {
    button.addEventListener("click", () => {
      const answerId = button.getAttribute("aria-controls");

      const answer = answerId
        ? document.getElementById(answerId)
        : button.nextElementSibling;

      const isExpanded =
        button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isExpanded));

      if (answer) {
        answer.hidden = isExpanded;
      }
    });
  });

  // Contact form email validation.
  document.querySelectorAll(
    'form[data-contact-form], form[name="project-inquiry"]'
  ).forEach((form) => {
    form.addEventListener("submit", (event) => {
      const email = form.querySelector('input[type="email"]');

      if (email && !email.checkValidity()) {
        event.preventDefault();
        email.reportValidity();
      }
    });
  });

  // =========================================
  // PORTFOLIO PROJECT SLIDER
  // =========================================

  const portfolioSlider = document.querySelector("[data-portfolio-slider]");

  if (portfolioSlider) {
    const track = portfolioSlider.querySelector("[data-slider-track]");
    const slides = Array.from(track.querySelectorAll(".portfolio-slide"));
    const previousButton = portfolioSlider.querySelector("[data-slider-prev]");
    const nextButton = portfolioSlider.querySelector("[data-slider-next]");
    const currentDisplay = portfolioSlider.querySelector("[data-slider-current]");
    const progressBar = portfolioSlider.querySelector("[data-slider-progress]");

    let currentIndex = 0;
    let autoplayTimer = null;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const getGap = () => {
      const styles = window.getComputedStyle(track);
      return parseFloat(styles.columnGap || styles.gap) || 0;
    };

    const getSlidePosition = (index) => {
      return slides[index].offsetLeft - slides[0].offsetLeft;
    };

    const updateSlider = (index, smooth = true) => {
      currentIndex = (index + slides.length) % slides.length;

      track.scrollTo({
        left: getSlidePosition(currentIndex),
        behavior: smooth && !reducedMotion.matches ? "smooth" : "auto"
      });

      if (currentDisplay) {
        currentDisplay.textContent = String(currentIndex + 1).padStart(2, "0");
      }

      if (progressBar) {
        progressBar.style.width =
          `${((currentIndex + 1) / slides.length) * 100}%`;
      }
    };

    const nextSlide = () => {
      updateSlider(currentIndex + 1);
    };

    const previousSlide = () => {
      updateSlider(currentIndex - 1);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();

      if (
        reducedMotion.matches ||
        slides.length < 2 ||
        document.hidden
      ) {
        return;
      }

      autoplayTimer = setInterval(() => {
        nextSlide();
      }, 4500);
    };

    if (nextButton) {
      nextButton.addEventListener("click", () => {
        nextSlide();
        startAutoplay();
      });
    }

    if (previousButton) {
      previousButton.addEventListener("click", () => {
        previousSlide();
        startAutoplay();
      });
    }

    // Pause while visitors interact with the slider.
    portfolioSlider.addEventListener("mouseenter", stopAutoplay);

    portfolioSlider.addEventListener("mouseleave", startAutoplay);

    portfolioSlider.addEventListener("focusin", stopAutoplay);

    portfolioSlider.addEventListener("focusout", (event) => {
      if (!portfolioSlider.contains(event.relatedTarget)) {
        startAutoplay();
      }
    });

    // Update the counter when someone manually scrolls.
    let scrollUpdateTimer;

    track.addEventListener("scroll", () => {
      clearTimeout(scrollUpdateTimer);

      scrollUpdateTimer = setTimeout(() => {
        let closestIndex = 0;
        let smallestDistance = Infinity;

        slides.forEach((slide, index) => {
          const distance = Math.abs(
            track.scrollLeft - getSlidePosition(index)
          );

          if (distance < smallestDistance) {
            smallestDistance = distance;
            closestIndex = index;
          }
        });

        currentIndex = closestIndex;

        if (currentDisplay) {
          currentDisplay.textContent =
            String(currentIndex + 1).padStart(2, "0");
        }

        if (progressBar) {
          progressBar.style.width =
            `${((currentIndex + 1) / slides.length) * 100}%`;
        }
      }, 100);
    });

    // Recalculate position after the screen changes size.
    window.addEventListener("resize", () => {
      updateSlider(currentIndex, false);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    updateSlider(0, false);
    startAutoplay();
  }

})();

