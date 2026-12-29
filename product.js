
/* CorningCode Dynamic Product Details */

(() => {
  "use strict";

  const products = window.CORNINGCODE_PRODUCTS || [];

  const elements = {
    detail: document.getElementById("product-detail"),
    notFound: document.getElementById("product-not-found"),
    name: document.getElementById("product-name"),
    breadcrumb: document.getElementById("product-breadcrumb-name"),
    category: document.getElementById("product-category"),
    description: document.getElementById("product-description"),
    price: document.getElementById("product-price"),
    status: document.getElementById("product-status"),
    technologies: document.getElementById("product-technologies"),
    features: document.getElementById("product-features"),
    preview: document.getElementById("product-main-preview"),
    previewTitle: document.getElementById("preview-title"),
    gallery: document.getElementById("product-gallery"),
    demo: document.getElementById("product-demo"),
    inquiry: document.getElementById("product-inquiry"),
    includedFiles: document.getElementById("included-files")
  };

  const productId = new URLSearchParams(window.location.search).get("id");

  const product = products.find(item => item.id === productId);

  function showNotFound() {
    if (elements.notFound) elements.notFound.hidden = false;
    if (elements.detail) elements.detail.hidden = true;
    document.title = "Product Not Found | CorningCode";
  }

  function createTextElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function getAvailability(product) {
    switch (product.availability) {
      case "download":
        return "Digital product";
      case "custom":
        return "Custom development";
      case "exclusive":
        return "Exclusive project";
      default:
        return "Contact for availability";
    }
  }

  function getFeatures(product) {
    switch (product.availability) {
      case "download":
        return [
          "Digital product availability confirmed upon inquiry",
          "Product-specific files and deliverables",
          "Technology and compatibility information",
          "One-time purchase or licensing terms confirmed before ordering"
        ];

      case "exclusive":
        return [
          "Exclusive development project",
          "Demonstration availability by request",
          "Custom licensing and development inquiries",
          "Contact us for project details"
        ];

      default:
        return [
          "Custom project functionality",
          "Technology-specific implementation",
          "Project requirements and scope review",
          "Custom pricing based on requirements"
        ];
    }
  }

  function renderTechnologies(technologies) {
    elements.technologies.replaceChildren();

    (technologies || []).forEach(technology => {
      elements.technologies.appendChild(
        createTextElement("span", "product-tech-tag", technology)
      );
    });
  }

  function renderFeatures(product) {
    elements.features.replaceChildren();

    getFeatures(product).forEach(feature => {
      elements.features.appendChild(
        createTextElement("li", "", feature)
      );
    });
  }

  function renderPreview(product) {
    elements.preview.replaceChildren();

    if (product.screenshots && product.screenshots.length > 0) {
      const image = document.createElement("img");

      image.src = product.screenshots[0];
      image.alt = product.name + " preview";
      image.loading = "eager";

      elements.preview.appendChild(image);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "product-preview-placeholder";

      const content = document.createElement("div");

      content.appendChild(
        createTextElement("span", "eyebrow", "CorningCode Digital Products")
      );

      content.appendChild(
        createTextElement("h2", "", product.name)
      );

      content.appendChild(
        createTextElement("p", "", "Product preview coming soon.")
      );

      placeholder.appendChild(content);
      elements.preview.appendChild(placeholder);
    }

    elements.gallery.replaceChildren();

    (product.screenshots || []).slice(1).forEach((src, index) => {
      const image = document.createElement("img");

      image.src = src;
      image.alt = product.name + " screenshot " + (index + 2);
      image.loading = "lazy";

      elements.gallery.appendChild(image);
    });
  }

  function renderDemo(product) {
    if (product.demoUrl) {
      try {
        const demoUrl = new URL(product.demoUrl);

        if (demoUrl.protocol === "https:" || demoUrl.protocol === "http:") {
          elements.demo.href = demoUrl.href;
          elements.demo.hidden = false;
        } else {
          elements.demo.hidden = true;
        }
      } catch {
        elements.demo.hidden = true;
      }
    } else {
      elements.demo.hidden = true;
    }
  }

  function renderProduct(product) {
    elements.detail.hidden = false;
    elements.notFound.hidden = true;

    elements.name.textContent = product.name;
    elements.breadcrumb.textContent = product.name;
    elements.category.textContent = product.category || "Digital Product";
    elements.description.textContent = product.description || "";
    elements.price.textContent = product.price !== null && product.price !== undefined
      ? "$" + Number(product.price).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })
      : (product.priceLabel || "Request pricing");

    elements.status.textContent = getAvailability(product);

    elements.previewTitle.textContent = product.name;

    elements.includedFiles.textContent =
      product.availability === "download"
        ? "Digital files and included components vary by product. Contact us to confirm exactly what is included."
        : product.availability === "exclusive"
          ? "This project is offered as an exclusive development or demonstration opportunity. Source files are not automatically included."
          : "Deliverables, source code, integrations, and project scope are determined during the consultation.";

    renderTechnologies(product.technologies);
    renderFeatures(product);
    renderPreview(product);
    renderDemo(product);

    const subject = encodeURIComponent(
      "Product Inquiry: " + product.name
    );

    const body = encodeURIComponent(
      "Hello CorningCode,\n\nI'm interested in: " +
      product.name +
      "\n\nPlease send me more information about availability, pricing, and what's included.\n\nThank you."
    );

    elements.inquiry.href =
      "mailto:contact@corningcode.com?subject=" +
      subject +
      "&body=" +
      body;

    document.title = product.name + " | CorningCode";

    const description = document.querySelector('meta[name="description"]');

    if (description) {
      description.content =
        product.name + " - " + product.description + " | CorningCode";
    }
  }

  if (!product || !elements.detail) {
    showNotFound();
    return;
  }

  renderProduct(product);
})();

