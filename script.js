(function () {
  "use strict";

  function showToast(message) {
    const toast = document.getElementById("toastNotification");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function createFallbackSvgDataUri(labelText) {
    const safeLabel = (labelText || "Mahendra Singh Dhoni — MSDpedia")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .slice(0, 64);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5e0a0a"/>
          <stop offset="100%" stop-color="#5ca0d3"/>
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#g)"/>
      <circle cx="300" cy="165" r="58" fill="none" stroke="#f9c80e" stroke-width="3"/>
      <text x="300" y="177" text-anchor="middle" fill="#f9c80e" font-family="Georgia, serif" font-size="36" font-weight="bold">07</text>
      <text x="300" y="265" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="600">MSDpedia Archive</text>
      <text x="300" y="294" text-anchor="middle" fill="#f2eee0" font-family="sans-serif" font-size="13">${safeLabel}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function initImageFallbacks() {
    const images = document.querySelectorAll("img");
    images.forEach((img) => {
      img.addEventListener("error", function handleImgError() {
        const secondaryUrl = img.getAttribute("data-fallback");
        if (secondaryUrl && img.src !== secondaryUrl && !img.dataset.triedFallback) {
          img.dataset.triedFallback = "true";
          img.src = secondaryUrl;
          return;
        }
        img.removeEventListener("error", handleImgError);
        img.src = createFallbackSvgDataUri(img.alt);
      });
    });
  }

  function initTableOfContents() {
    const desktopTocNav = document.getElementById("desktopTocNav");
    const mobileTocContainer = document.getElementById("mobileTocContainer");
    const sections = Array.from(document.querySelectorAll(".wiki-section"));

    function buildTocList(prefix) {
      const ul = document.createElement("ul");
      ul.className = "toc-list";

      sections.forEach((section) => {
        const secId = section.id;
        const secTitle = section.getAttribute("data-section-title") || section.querySelector("h2")?.textContent || secId;
        const subsections = Array.from(section.querySelectorAll(".wiki-subsection"));

        const li = document.createElement("li");
        li.className = "toc-item";

        const row = document.createElement("div");
        row.className = "toc-item-row";

        if (subsections.length > 0) {
          const toggleBtn = document.createElement("button");
          toggleBtn.type = "button";
          toggleBtn.className = "toc-sub-toggle";
          toggleBtn.textContent = "▾";
          toggleBtn.setAttribute("aria-expanded", "true");
          toggleBtn.setAttribute("aria-label", `Toggle subsections for ${secTitle}`);
          toggleBtn.addEventListener("click", () => {
            const subUl = li.querySelector(".toc-sublist");
            if (!subUl) return;
            const isCollapsed = subUl.classList.toggle("collapsed");
            toggleBtn.textContent = isCollapsed ? "▸" : "▾";
            toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
          });
          row.appendChild(toggleBtn);
        } else {
          const spacer = document.createElement("span");
          spacer.style.width = "20px";
          spacer.style.flexShrink = "0";
          row.appendChild(spacer);
        }

        const link = document.createElement("a");
        link.href = `#${secId}`;
        link.className = "toc-link";
        link.dataset.targetId = secId;
        link.textContent = secTitle;
        row.appendChild(link);
        li.appendChild(row);

        if (subsections.length > 0) {
          const subUl = document.createElement("ul");
          subUl.className = "toc-sublist";
          subUl.id = `${prefix}-sub-${secId}`;

          subsections.forEach((sub) => {
            const subId = sub.id;
            const subTitle = sub.getAttribute("data-section-title") || sub.querySelector("h3")?.textContent || subId;
            const subLi = document.createElement("li");
            const subLink = document.createElement("a");
            subLink.href = `#${subId}`;
            subLink.className = "toc-link";
            subLink.dataset.targetId = subId;
            subLink.textContent = subTitle;
            subLi.appendChild(subLink);
            subUl.appendChild(subLi);
          });

          li.appendChild(subUl);
        }

        ul.appendChild(li);
      });

      return ul;
    }

    if (desktopTocNav) {
      desktopTocNav.innerHTML = "";
      desktopTocNav.appendChild(buildTocList("desktop"));
    }

    if (mobileTocContainer) {
      mobileTocContainer.innerHTML = "";
      mobileTocContainer.appendChild(buildTocList("mobile"));
    }
    const toggleAllTocBtn = document.getElementById("toggleAllTocBtn");
    let allTocCollapsed = false;
    if (toggleAllTocBtn && desktopTocNav) {
      toggleAllTocBtn.addEventListener("click", () => {
        allTocCollapsed = !allTocCollapsed;
        desktopTocNav.querySelectorAll(".toc-sublist").forEach((sub) => {
          sub.classList.toggle("collapsed", allTocCollapsed);
        });
        desktopTocNav.querySelectorAll(".toc-sub-toggle").forEach((btn) => {
          btn.textContent = allTocCollapsed ? "▸" : "▾";
          btn.setAttribute("aria-expanded", String(!allTocCollapsed));
        });
        toggleAllTocBtn.textContent = allTocCollapsed ? "Expand" : "Collapse";
      });
    }
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const closeMobileMenuBtn = document.getElementById("closeMobileMenuBtn");
    const mobileNavDrawer = document.getElementById("mobileNavDrawer");
    const mobileDrawerBackdrop = document.getElementById("mobileDrawerBackdrop");

    function setMobileDrawer(open) {
      if (!mobileNavDrawer || !mobileDrawerBackdrop || !mobileMenuBtn) return;
      mobileNavDrawer.hidden = !open;
      mobileDrawerBackdrop.hidden = !open;
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    }

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => setMobileDrawer(true));
    }
    if (closeMobileMenuBtn) {
      closeMobileMenuBtn.addEventListener("click", () => setMobileDrawer(false));
    }
    if (mobileDrawerBackdrop) {
      mobileDrawerBackdrop.addEventListener("click", () => setMobileDrawer(false));
    }
    if (mobileTocContainer) {
      mobileTocContainer.addEventListener("click", (e) => {
        if (e.target.closest("a.toc-link")) {
          setMobileDrawer(false);
        }
      });
    }
  }

  function initScrollTracking() {
    const progressBar = document.getElementById("readingProgressBar");
    const backToTopBtn = document.getElementById("backToTopBtn");
    const trackedTargets = Array.from(
      document.querySelectorAll(".wiki-section[id], .wiki-subsection[id]")
    );
    const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
    const quickLinks = Array.from(document.querySelectorAll(".quick-nav-link"));

    function updateScrollUI() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = `${progress.toFixed(1)}%`;
      }

      if (backToTopBtn) {
        backToTopBtn.hidden = scrollTop < 450;
      }
      const offset = 165;
      let activeId = trackedTargets[0]?.id || "";
      let activeParentSectionId = "";

      for (const el of trackedTargets) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          activeId = el.id;
          if (el.classList.contains("wiki-section")) {
            activeParentSectionId = el.id;
          } else {
            const parent = el.closest(".wiki-section");
            if (parent) activeParentSectionId = parent.id;
          }
        }
      }

      tocLinks.forEach((link) => {
        const isMatch = link.dataset.targetId === activeId;
        link.classList.toggle("active", isMatch);
      });

      quickLinks.forEach((link) => {
        const hrefId = link.getAttribute("href")?.replace("#", "");
        link.classList.toggle("active", hrefId === activeParentSectionId);
      });
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            updateScrollUI();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    updateScrollUI();
  }

  function initArticleSearch() {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("articleSearchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    const suggestionsBox = document.getElementById("searchSuggestions");
    const matchBar = document.getElementById("searchMatchBar");
    const matchStatus = document.getElementById("searchMatchStatus");
    const prevMatchBtn = document.getElementById("prevMatchBtn");
    const nextMatchBtn = document.getElementById("nextMatchBtn");
    const dismissHighlightBtn = document.getElementById("dismissHighlightBtn");
    const articleRoot = document.getElementById("articleContent");

    if (!searchForm || !searchInput || !articleRoot) return;
    const searchIndex = [];
    document.querySelectorAll(".wiki-section, .wiki-subsection").forEach((block) => {
      const id = block.id;
      const title =
        block.getAttribute("data-section-title") ||
        block.querySelector("h2, h3")?.textContent?.trim() ||
        id;
      const text = block.textContent.replace(/\s+/g, " ").trim();
      searchIndex.push({ id, title, text });
    });

    let highlightedNodes = [];
    let currentMatchIdx = -1;

    function clearHighlights() {
      const marks = articleRoot.querySelectorAll("mark.search-highlight");
      marks.forEach((mark) => {
        const parent = mark.parentNode;
        if (!parent) return;
        parent.replaceChild(document.createTextNode(mark.textContent), mark);
        parent.normalize();
      });
      highlightedNodes = [];
      currentMatchIdx = -1;
      if (matchBar) matchBar.hidden = true;
    }

    function focusMatch(index) {
      if (highlightedNodes.length === 0) return;
      highlightedNodes.forEach((m) => m.classList.remove("current-match"));
      currentMatchIdx = (index + highlightedNodes.length) % highlightedNodes.length;
      const targetMark = highlightedNodes[currentMatchIdx];
      targetMark.classList.add("current-match");
      const parentSection = targetMark.closest(".wiki-section");
      if (parentSection && parentSection.classList.contains("is-collapsed")) {
        parentSection.classList.remove("is-collapsed");
      }

      targetMark.scrollIntoView({ behavior: "smooth", block: "center" });
      if (matchStatus) {
        matchStatus.textContent = `Match ${currentMatchIdx + 1} of ${highlightedNodes.length}`;
      }
    }

    function executeSearchHighlight(query) {
      clearHighlights();
      const trimmed = query.trim();
      if (trimmed.length < 2) {
        showToast("Please enter at least 2 characters to search.");
        return;
      }
      document.querySelectorAll(".wiki-section.is-collapsed").forEach((sec) => {
        sec.classList.remove("is-collapsed");
      });

      const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
      const walker = document.createTreeWalker(articleRoot, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const parentTag = node.parentElement?.tagName;
          if (
            parentTag === "SCRIPT" ||
            parentTag === "STYLE" ||
            parentTag === "BUTTON" ||
            parentTag === "MARK"
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return regex.test(node.nodeValue)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      });

      const textNodes = [];
      let currentNode;
      while ((currentNode = walker.nextNode())) {
        textNodes.push(currentNode);
      }

      textNodes.forEach((textNode) => {
        const frag = document.createDocumentFragment();
        const parts = textNode.nodeValue.split(regex);
        parts.forEach((part) => {
          if (part.toLowerCase() === trimmed.toLowerCase()) {
            const mark = document.createElement("mark");
            mark.className = "search-highlight";
            mark.textContent = part;
            frag.appendChild(mark);
            highlightedNodes.push(mark);
          } else if (part) {
            frag.appendChild(document.createTextNode(part));
          }
        });
        textNode.parentNode.replaceChild(frag, textNode);
      });

      if (matchBar && matchStatus) {
        matchBar.hidden = false;
        if (highlightedNodes.length > 0) {
          focusMatch(0);
        } else {
          matchStatus.textContent = `No matches found for "${trimmed}"`;
        }
      }
    }

    function renderSuggestions(query) {
      if (!suggestionsBox) return;
      const trimmed = query.trim().toLowerCase();
      if (trimmed.length < 2) {
        suggestionsBox.hidden = true;
        suggestionsBox.innerHTML = "";
        return;
      }

      const matches = searchIndex
        .filter(
          (entry) =>
            entry.title.toLowerCase().includes(trimmed) ||
            entry.text.toLowerCase().includes(trimmed)
        )
        .slice(0, 7);

      suggestionsBox.innerHTML = "";
      if (matches.length === 0) {
        suggestionsBox.hidden = true;
        return;
      }

      matches.forEach((item) => {
        const idx = item.text.toLowerCase().indexOf(trimmed);
        const start = Math.max(0, idx - 35);
        const snippet =
          (start > 0 ? "..." : "") +
          item.text.slice(start, start + 110) +
          (start + 110 < item.text.length ? "..." : "");

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "suggestion-item";
        btn.setAttribute("role", "option");

        const titleSpan = document.createElement("span");
        titleSpan.className = "suggestion-title";
        titleSpan.textContent = item.title;

        const snippetSpan = document.createElement("span");
        snippetSpan.className = "suggestion-snippet";
        snippetSpan.textContent = snippet;

        btn.appendChild(titleSpan);
        btn.appendChild(snippetSpan);

        btn.addEventListener("click", () => {
          suggestionsBox.hidden = true;
          const targetEl = document.getElementById(item.id);
          if (targetEl) {
            const parentSec = targetEl.closest(".wiki-section");
            if (parentSec) parentSec.classList.remove("is-collapsed");
            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          executeSearchHighlight(searchInput.value);
        });

        suggestionsBox.appendChild(btn);
      });

      suggestionsBox.hidden = false;
    }

    searchInput.addEventListener("input", () => {
      const val = searchInput.value;
      if (clearBtn) clearBtn.hidden = val.length === 0;
      renderSuggestions(val);
    });

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (suggestionsBox) suggestionsBox.hidden = true;
      executeSearchHighlight(searchInput.value);
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        clearBtn.hidden = true;
        if (suggestionsBox) suggestionsBox.hidden = true;
        clearHighlights();
        searchInput.focus();
      });
    }

    if (prevMatchBtn) {
      prevMatchBtn.addEventListener("click", () => focusMatch(currentMatchIdx - 1));
    }
    if (nextMatchBtn) {
      nextMatchBtn.addEventListener("click", () => focusMatch(currentMatchIdx + 1));
    }
    if (dismissHighlightBtn) {
      dismissHighlightBtn.addEventListener("click", () => {
        clearHighlights();
      });
    }

    document.addEventListener("click", (e) => {
      if (suggestionsBox && !searchForm.contains(e.target) && !suggestionsBox.contains(e.target)) {
        suggestionsBox.hidden = true;
      }
    });
  }

  function initImageLightbox() {
    const lightbox = document.getElementById("imageLightbox");
    const backdrop = document.getElementById("lightboxBackdrop");
    const closeBtn = document.getElementById("lightboxCloseBtn");
    const zoomBtn = document.getElementById("lightboxZoomBtn");
    const prevBtn = document.getElementById("lightboxPrevBtn");
    const nextBtn = document.getElementById("lightboxNextBtn");
    const stage = document.getElementById("lightboxStage");
    const imgEl = document.getElementById("lightboxImg");
    const captionEl = document.getElementById("lightboxCaption");
    const creditEl = document.getElementById("lightboxCredit");
    const counterEl = document.getElementById("lightboxCounter");

    const zoomableImages = Array.from(document.querySelectorAll("img.zoomable-image"));
    if (!lightbox || zoomableImages.length === 0) return;

    let currentIndex = 0;

    function setZoom(zoomed) {
      if (!stage || !zoomBtn) return;
      stage.classList.toggle("is-zoomed", zoomed);
      zoomBtn.textContent = zoomed ? "Zoom Out (-)" : "Zoom In (+)";
    }

    function openLightbox(index) {
      currentIndex = (index + zoomableImages.length) % zoomableImages.length;
      const sourceImg = zoomableImages[currentIndex];
      const highResSrc = sourceImg.src.replace(/\?width=\d+/, "?width=1200");

      imgEl.src = highResSrc;
      imgEl.alt = sourceImg.alt || "MS Dhoni archival photograph";
      imgEl.onerror = function () {
        imgEl.onerror = null;
        imgEl.src = sourceImg.src;
      };

      captionEl.textContent =
        sourceImg.getAttribute("data-caption") || sourceImg.alt || "";
      creditEl.textContent = sourceImg.getAttribute("data-credit")
        ? `Photo: ${sourceImg.getAttribute("data-credit")}`
        : "";
      counterEl.textContent = `${currentIndex + 1} / ${zoomableImages.length}`;

      setZoom(false);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn?.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      setZoom(false);
      document.body.style.overflow = "";
    }

    zoomableImages.forEach((img, idx) => {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.addEventListener("click", () => openLightbox(idx));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    closeBtn?.addEventListener("click", closeLightbox);
    backdrop?.addEventListener("click", closeLightbox);
    prevBtn?.addEventListener("click", () => openLightbox(currentIndex - 1));
    nextBtn?.addEventListener("click", () => openLightbox(currentIndex + 1));

    zoomBtn?.addEventListener("click", () => {
      const isZoomed = stage.classList.contains("is-zoomed");
      setZoom(!isZoomed);
    });

    imgEl?.addEventListener("click", () => {
      const isZoomed = stage.classList.contains("is-zoomed");
      setZoom(!isZoomed);
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentIndex - 1);
      if (e.key === "ArrowRight") openLightbox(currentIndex + 1);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initImageFallbacks();
    initTableOfContents();
    initScrollTracking();
    initArticleSearch();
    initImageLightbox();
  });
})();