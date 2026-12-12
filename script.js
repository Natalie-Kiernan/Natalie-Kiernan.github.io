(function () {
  const projects = window.PORTFOLIO_PROJECTS
    ? window.PORTFOLIO_PROJECTS.slice().sort(function (a, b) {
        return a.projectOrder - b.projectOrder;
      })
    : [];

  const categories = [
    "All",
    "Advertising & Promotion",
    "Branding & Identity",
    "Editorial / Publication",
    "Motion & Digital",
    "Packaging",
    "Poster Design",
    "Typography"
  ];

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const protectedArtworkSelector = 'img[data-protected-artwork="true"]';

  function getProtectedArtwork(event) {
    return event.target instanceof Element
      ? event.target.closest(protectedArtworkSelector)
      : null;
  }

  document.addEventListener("contextmenu", function (event) {
    if (getProtectedArtwork(event)) event.preventDefault();
  });

  document.addEventListener("dragstart", function (event) {
    if (getProtectedArtwork(event)) event.preventDefault();
  });

  if (navigation) {
    navigation.querySelectorAll('a[href$="resume.html"]').forEach(function (link) {
      const item = link.closest("li");
      if (item) item.remove();
    });
  }

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", function () {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        navigation.classList.remove("is-open");
        document.body.classList.remove("menu-open");
      }
    });
  }

  function getOrderedImages(project, role) {
    return project.images
      .filter(function (image) {
        return image.role === role;
      })
      .slice()
      .sort(function (a, b) {
        return a.imageOrder - b.imageOrder;
      });
  }

  function setPortfolioImageAttributes(image, altText, lazy) {
    image.alt = altText;
    image.dataset.protectedArtwork = "true";
    image.draggable = false;
    if (lazy) image.loading = "lazy";
  }

  function appendProjectImage(container, project, imageData, lazy) {
    const figure =
      container.tagName === "FIGURE" ? container : document.createElement("figure");
    const image = document.createElement("img");
    image.src = "images/" + imageData.fileName;
    setPortfolioImageAttributes(image, imageData.altText || project.projectName, lazy);
    figure.appendChild(image);
    if (figure !== container) container.appendChild(figure);
  }

  function createProjectCard(project, lazy) {
    const heroImage = getOrderedImages(project, "hero")[0];
    const card = document.createElement("a");
    card.className = "project-card";
    card.dataset.category = project.category;
    card.href = "project.html?id=" + encodeURIComponent(project.id);

    const figure = document.createElement("figure");
    figure.className = "project-image";
    const image = document.createElement("img");
    image.src = "images/" + heroImage.fileName;
    setPortfolioImageAttributes(image, heroImage.altText || project.projectName, lazy);
    figure.appendChild(image);

    const meta = document.createElement("div");
    meta.className = "project-meta";
    const title = document.createElement("h3");
    title.textContent = project.projectName;
    const category = document.createElement("p");
    category.textContent = project.category;
    meta.appendChild(title);
    meta.appendChild(category);

    card.appendChild(figure);
    card.appendChild(meta);
    return card;
  }

  const workGrid = document.querySelector("#work-project-grid");
  if (workGrid) {
    const filterContainer = document.querySelector(".filters");
    const filterStatus = document.querySelector(".filter-status");

    function renderProjects(filter) {
      workGrid.textContent = "";
      let visibleCount = 0;

      projects.forEach(function (project) {
        if (filter === "All" || project.category === filter) {
          workGrid.appendChild(createProjectCard(project, true));
          visibleCount += 1;
        }
      });

      if (filterStatus) {
        filterStatus.textContent =
          filter === "All"
            ? visibleCount + " projects shown"
            : visibleCount + " " + filter + " projects shown";
      }
    }

    categories.forEach(function (category) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-button";
      button.dataset.filter = category;
      button.textContent = category;
      button.setAttribute("aria-pressed", category === "All" ? "true" : "false");
      if (category === "All") button.classList.add("is-active");

      button.addEventListener("click", function () {
        document.querySelectorAll(".filter-button").forEach(function (item) {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        renderProjects(category);
      });

      filterContainer.appendChild(button);
    });

    renderProjects("All");
  }

  const selectedWorkGrid = document.querySelector("#selected-work-grid");
  if (selectedWorkGrid) {
    projects.slice(0, 6).forEach(function (project) {
      selectedWorkGrid.appendChild(createProjectCard(project, true));
    });
  }

  function createCaseSection(title) {
    const section = document.createElement("section");
    section.className = "case-section";

    const heading = document.createElement("h2");
    heading.textContent = title;
    const content = document.createElement("div");
    section.appendChild(heading);
    section.appendChild(content);

    return { section: section, content: content };
  }

  function appendTextSection(container, title, text) {
    if (!text || !text.trim()) return;

    const section = createCaseSection(title);
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    section.content.appendChild(paragraph);
    container.appendChild(section.section);
  }

  function appendImageSection(container, title, project, images) {
    if (!images.length) return;

    const section = createCaseSection(title);
    const gallery = document.createElement("div");
    gallery.className = "case-images";
    images.forEach(function (imageData) {
      appendProjectImage(gallery, project, imageData, true);
    });
    section.content.appendChild(gallery);
    container.appendChild(section.section);
  }

  const projectTitle = document.querySelector("#project-title");
  if (projectTitle) {
    const projectId = new URLSearchParams(window.location.search).get("id");
    const projectIndex = projects.findIndex(function (project) {
      return project.id === projectId;
    });
    const project = projectIndex >= 0 ? projects[projectIndex] : null;

    if (!project) {
      document.title = "Project not found | Natalie Kiernan";
      projectTitle.textContent = "Project not found";
      document.querySelector("#project-category").textContent = "";
      document.querySelector("#project-hero").hidden = true;
      document.querySelector("#project-case-study").hidden = true;
      document.querySelector("#project-navigation").hidden = true;
      return;
    }

    document.title = project.projectName + " | Natalie Kiernan";
    projectTitle.textContent = project.projectName;
    document.querySelector("#project-category").textContent = project.category;

    const heroFigure = document.querySelector("#project-hero");
    const heroImage = getOrderedImages(project, "hero")[0];
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:image"]').content = new URL(
      "images/" + heroImage.fileName,
      document.baseURI
    ).href;
    appendProjectImage(heroFigure, project, heroImage, false);

    const caseStudyContainer = document.querySelector("#project-case-study");
    const caseStudy = project.caseStudy || {};
    appendTextSection(caseStudyContainer, "Overview", caseStudy.overview);
    appendTextSection(caseStudyContainer, "Challenge / Brief", caseStudy.challenge);

    const process = caseStudy.process;
    const processText = typeof process === "string" ? process : process && process.text;
    const processImages =
      process && Array.isArray(process.images)
        ? process.images.slice().sort(function (a, b) {
            return a.imageOrder - b.imageOrder;
          })
        : [];
    if ((processText && processText.trim()) || processImages.length) {
      const section = createCaseSection("Process / Development");
      if (processText && processText.trim()) {
        const paragraph = document.createElement("p");
        paragraph.textContent = processText;
        section.content.appendChild(paragraph);
      }
      if (processImages.length) {
        const gallery = document.createElement("div");
        gallery.className = "case-images";
        processImages.forEach(function (imageData) {
          appendProjectImage(gallery, project, imageData, true);
        });
        section.content.appendChild(gallery);
      }
      caseStudyContainer.appendChild(section.section);
    }

    appendImageSection(
      caseStudyContainer,
      "Final Design",
      project,
      getOrderedImages(project, "additional")
    );
    appendTextSection(caseStudyContainer, "Reflection", caseStudy.reflection);

    const navigationElement = document.querySelector("#project-navigation");
    if (projectIndex > 0) {
      const previous = document.createElement("a");
      previous.className = "project-nav-previous";
      previous.href =
        "project.html?id=" + encodeURIComponent(projects[projectIndex - 1].id);
      previous.textContent =
        "← Previous Project: " + projects[projectIndex - 1].projectName;
      navigationElement.appendChild(previous);
    }

    const returnToWork = document.createElement("a");
    returnToWork.className = "project-nav-return";
    returnToWork.href = "work.html";
    returnToWork.textContent = "Return to Work";
    navigationElement.appendChild(returnToWork);

    if (projectIndex < projects.length - 1) {
      const next = document.createElement("a");
      next.className = "project-nav-next";
      next.href =
        "project.html?id=" + encodeURIComponent(projects[projectIndex + 1].id);
      next.textContent = "Next Project: " + projects[projectIndex + 1].projectName + " →";
      navigationElement.appendChild(next);
    }
  }
})();
