(function () {
  const endpoint = window.PORTFOLIO_DATA_ENDPOINT || "";
  const params = new URLSearchParams(window.location.search);
  const requested = slugify(params.get("project") || "");
  const requestedFilter = slugify(params.get("filter") || "");
  const hasFilterRequest = params.has("filter");

  const fallbackProjects = [
    { label: "Featured", title: "Pre-Planning Seminar Mailout", aliases: ["preplanning-seminar", "unclaimed-remains-brochure"], badges: ["Print", "InDesign", "Data Merge", "Layout", "ENV", "Process Management"], description: "A sensitive direct-mail campaign on unclaimed remains in Ontario — trifold, seminar letter, and envelopes addressed by a CSV-driven InDesign data merge.", categories: ["Print Production", "Direct Mail", "Information Design", "Layout Systems", "Production Design", "InDesign", "Data Merge", "ENV", "Process Management"] },
    { label: "Print", title: "Travel Plan Boarding Pass", aliases: ["travel-plan-ticket", "travel-plan-boarding-pass"], badges: ["Print", "InDesign", "Vector", "Layout", "Product Collateral"], description: "A travel protection plan reframed as a keepsake boarding pass, in a sleeve slit, creased, punched, glued, and assembled by hand — in service since 2018 across three print runs.", categories: ["Print Production", "Production Design", "Visual Design", "Layout Systems", "InDesign"] },
    { label: "Print", title: "Vacation Request Form", aliases: ["vacation-request-form"], badges: ["Print", "InDesign", "Forms", "Information Design"], description: "Twelve monthly forms collapsed into one sheet: month checkboxes on every week-row, a pen-friendly day grid, and sign-off built in.", categories: ["Print Production", "Information Design", "Layout Systems", "Production Design", "InDesign"] },
    { label: "Print", title: "Vacation Poster Series", aliases: ["vacation-posters", "vacation-poster-series"], badges: ["Print", "Illustration", "Typography", "Series"], description: "The monthly staff vacation list treated like it deserves a wall — a fresh visual theme every month since 2024.", categories: ["Print Production", "Visual Design", "Layout Systems", "Production Design", "Information Design"] },
    { label: "Print", title: "Commemorative Celebration", aliases: ["commemorative-celebration", "commemorative-celebration-invitation"], badges: ["Print", "Photography", "Photoshop", "InDesign", "Typography"], description: "An annual memorial evening's complete invitation — concept, type, copy, layout, and original High Park blossom photography.", categories: ["Print Production", "Photo Editing", "Visual Design", "Layout Systems", "Production Design"] },
    { label: "Identity", title: "BloorStreetDartLeague.Com", aliases: ["bloor-street-dart-league", "bloorstreetdartleague-com"], badges: ["Identity", "Design", "Web Design", "HTML", "CSS", "JS", "PostgreSQL"], description: "A neighborhood sports identity with poster energy, practical event use, bold mark work, and web application structure.", categories: ["Visual Design", "Production Design", "Web Design", "Front-End Development", "Back-End Development"] },
    { label: "Reach", title: "Google Reviews", badges: ["50M+", "Photos", "Reviews", "Map Views"], description: "A proof-of-impact story built around 50M+ photo views, review signals, and Maps visibility.", categories: ["Photo Editing", "Information Design", "Visual Design", "Reviews", "Map Views"] },
    { label: "AI-Assisted Logo Exploration", title: "Ziggy's Mobile Rotor Turning Service", aliases: ["ziggys-rotor-logo", "ziggys-mobile-rotor-turning-service"], badges: ["AI", "Branding", "Vector", "Illustrator", "Photoshop"], description: "A brand refinement case study showing how AI-supported ideation helped evaluate logo directions, simplify the mark, and shape a stronger recommendation for vehicle graphics and signage.", categories: ["Visual Design", "Production Design", "AI Workflows", "Branding"] },
    { label: "Interface Case Study", title: "Employee Payroll Calendar System", aliases: ["employee-payroll-calendar", "calendar-portfolio-mode"], badges: ["HTML", "CSS", "JS", "Responsive", "Prototype"], description: "A compact scheduling interface that keeps the everyday calendar read simple while supporting employee selection, payroll marking, data tools, and export-ready planning.", categories: ["Front-End Development", "Web Design", "Information Design", "Layout Systems"] },
    { label: "Process", title: "Motion Studies", badges: ["Remotion", "AI"], description: "Interaction experiments focused on atmosphere, pacing, hover states, and visual restraint.", categories: ["Remotion", "Motion Graphics", "AI Workflows"] },
    { label: "Lab", title: "Material Experiments", badges: ["3D", "Blender", "Blender_MCP", "Back-End", "AI"], description: "A space for texture, lighting, and 3D-inspired interface fragments that inform future portfolio directions.", categories: ["3D Exploration", "AI Workflows", "Front-End Development", "Back-End Development", "Blender", "Blender_MCP"] },
    { label: "Branding", title: "DubStubs.com", aliases: ["dubstubs"], badges: ["Branding", "Web Design", "Memories"], description: "Brand and site direction for a playful memory-making project, with identity, tone, and event-ready touchpoints.", categories: ["Visual Design", "Web Design", "Production Design", "Front-End Development"] },
    { label: "AI Workflows", title: "Image Tagger Application", badges: ["AI", "Images", "Colour", "Multi-media"], description: "A tagging tool for organizing image references with clearer metadata, faster review, and AI-supported discovery.", categories: ["AI Workflows", "Front-End Development", "Back-End Development", "Information Design", "Colour", "Multi-media"] },
    { label: "3D Exploration", title: "Knurled Grip Cylinder", aliases: ["knurled-grip-cylinder"], badges: ["Three.js", "OpenSCAD", "3D", "JS"], description: "An interactive parametric playground for a knurled cylinder with taper, grip ridges, material tone, and copyable OpenSCAD-style output.", categories: ["3D Exploration", "Production Design", "Front-End Development", "Layout Systems"] },
    { label: "Mind Mapping", title: "SuborDie", aliases: ["subordie"], badges: ["AI", "Mind Mapping", "Vector DB", "Subscriptions"], description: "The only prescription is more subscription: mapping interest flows into vector databases.", categories: ["AI Workflows", "Information Design", "Back-End Development", "Mind Mapping", "Vector DB", "Subscriptions"] },
    { label: "AI Agents", title: "GrokBot", aliases: ["grokbot"], badges: ["AI", "Agents", "Dashboard", "JS"], description: "A paper-only decision page for crypto and sports picks, rebuilt daily from saved records with a running track record.", categories: ["AI", "Agents", "Dashboard", "JS"] },
    { label: "Game Design", title: "Poker Hand Lab", aliases: ["poker-hand-lab"], badges: ["AI", "Game Design", "Canvas", "PostgreSQL"], description: "A poker research and game-design lab: hand library, replay, bot play, and new variants such as Winner Takes the Button.", categories: ["AI", "Game Design", "Canvas", "PostgreSQL"] },
    { label: "Studio", title: "Thaturday", aliases: ["thaturday"], badges: ["3D Print", "Product Design", "Web Design", "PHP"], description: "The design and production studio behind my 3D-printed products and web builds, with a project hub on the way.", categories: ["3D Print", "Product Design", "Web Design", "PHP"] },
    { label: "Gaming", title: "Cardzio", aliases: ["cardzio"], badges: ["Gaming", "Hobby"], description: "In development. Details coming soon.", categories: ["Gaming", "Hobby"] },
    { label: "Product", title: "Discform", aliases: ["discform"], badges: ["Product", "Dev"], description: "In development. Details coming soon.", categories: ["Product", "Dev"] },
    { label: "Recovery", title: "Recovere", aliases: ["recovere"], badges: ["3D", "Three.js", "React", "Body Map"], description: "A recovery and movement-learning prototype on a 3D anatomy explorer: locate a symptom on the body, test, intervene and retest.", categories: ["3D Exploration", "Front-End Development", "Information Design"] }
  ];

  const filterLabels = {
    all: "All Work",
    "front-end-development": "Front-End Development",
    "back-end-development": "Back-End Development",
    "web-design": "Web Design",
    "print-production": "Print Production",
    "visual-design": "Visual Design",
    "information-design": "Information Design",
    "production-design": "Production Design",
    "photo-editing": "Photo Editing",
    "layout-systems": "Layout Systems",
    "motion-graphics": "Motion Graphics",
    remotion: "Remotion",
    "3d-exploration": "3D Exploration",
    "ai-workflows": "AI Workflows"
  };

  const ziggysPrompt = `Act as a senior automotive brand designer.

Create a modern logo concept for Ziggy's Mobile Rotor Turning Service.

Requirements:

- Bold black and red automotive color palette
- Stylized brake rotor with visible brake caliper
- Dynamic motion lines suggesting rotation
- Strong, readable typography
- "ZIGGY'S MOBILE" as the primary focus
- "ROTOR TURNING SERVICE" as secondary text
- Phone number: 416-535-3222
- Clean vector logo aesthetic
- Suitable for vehicle wraps, decals, uniforms, signage, and social media
- Modern automotive branding style
- High contrast
- Professional and trustworthy
- Avoid clipart appearance
- Emphasize speed, precision, and mechanical expertise

Explore multiple visual directions including:

1. Corporate Automotive
2. Industrial Mechanic
3. Retro Garage
4. High-Performance Motorsport
5. Badge Emblem
6. Typography-Driven

Output should resemble work from a professional automotive branding agency rather than a generic AI-generated logo.`;

  const ziggysDirections = [
    ["Corporate Automotive", "Clean, professional, and service-van friendly."],
    ["Industrial Mechanic", "Rugged workshop cues with heavier mechanical energy."],
    ["Retro Garage", "Vintage performance-shop tone without making the brand feel dated."],
    ["High-Performance Motorsport", "Speed, rotation, and sharper motion lines pushed forward."],
    ["Badge Emblem", "Decal-ready structure for uniforms, stickers, and compact placements."],
    ["Typography-Driven", "Minimal icon support with the business name carrying the identity."]
  ];

  const ziggysAssets = [
    {
      src: "assets/ziggys/original.jpg",
      label: "Original Reference",
      title: "Existing logo options",
      copy: "The starting point already had a clear rotor, red accent text, and a recognizable service category."
    },
    {
      src: "assets/ziggys/ai-selected-concept.png",
      label: "AI Direction",
      title: "Selected concept",
      copy: "The strongest AI-assisted direction amplified motion, enlarged the rotor, and made the name more assertive."
    },
    {
      src: "assets/ziggys/final-horizontal.jpg",
      label: "Refinement",
      title: "Horizontal production study",
      copy: "The simplified black-only version tests decal readability and broad vehicle-graphic use."
    },
    {
      src: "assets/ziggys/final-vertical.jpg",
      label: "Application",
      title: "Stacked logo sample",
      copy: "A taller lockup tests phone-number hierarchy and tighter placement needs.",
      fit: "logo-crop"
    }
  ];

  function slugify(value) {
    return String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function parseList(value) {
    if (Array.isArray(value)) return value;
    return String(value || "").split(/[|,]/).map((item) => item.trim()).filter(Boolean);
  }

  function badgeSymbol(label) {
    const key = String(label || "").trim().toLowerCase();
    const mapping = { id: "vp-badge-app", ai: "vp-badge-app", "50m+": "vp-badge-app", ps: "vp-badge-photo", photos: "vp-badge-photo", images: "vp-badge-photo", print: "vp-badge-print", info: "vp-badge-layout", layout: "vp-badge-layout", reviews: "vp-badge-layout", "map views": "vp-badge-vector", vector: "vp-badge-vector", "vector db": "vp-badge-code", mark: "vp-badge-vector", identity: "vp-badge-vector", design: "vp-badge-vector", branding: "vp-badge-vector", colour: "vp-badge-vector", code: "vp-badge-code", html: "vp-badge-code", css: "vp-badge-code", js: "vp-badge-code", "three.js": "vp-badge-cube", responsive: "vp-badge-layout", prototype: "vp-badge-app", postgresql: "vp-badge-app", indesign: "vp-badge-layout", env: "vp-badge-vector", "process management": "vp-badge-app", motion: "vp-badge-motion", remotion: "vp-badge-motion", "multi-media": "vp-badge-layout", memories: "vp-badge-app", "mind mapping": "vp-badge-layout", subscriptions: "vp-badge-vector", "3d": "vp-badge-cube", blender: "vp-badge-cube", "blender_mcp": "vp-badge-code", "blender-mcp": "vp-badge-code", openscad: "vp-badge-code", "back-end": "vp-badge-code", script: "vp-badge-code" };
    return mapping[key] || "vp-badge-app";
  }

  function filterLabel(value) {
    const key = slugify(value || "all") || "all";
    return filterLabels[key] || key.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }

  function projectMatchesFilter(project, filter) {
    const activeFilter = slugify(filter || "all");
    if (!activeFilter || activeFilter === "all") {
      return true;
    }

    const searchable = [
      ...parseList(project.categories),
      ...parseList(project.badges),
      project.label,
      project.title
    ].map(slugify);

    return searchable.includes(activeFilter);
  }

  function projectSlug(project) {
    return slugify(project.title || project.label);
  }

  function projectAliases(project) {
    return [projectSlug(project), ...parseList(project.aliases).map(slugify)];
  }

  function projectHref(project) {
    const aliases = parseList(project.aliases).map(slugify).filter(Boolean);
    const routeKey = aliases[0] || projectSlug(project);
    const standaloneRoutes = {
      "ziggys-rotor-logo": "ZiggysRotorLogo.html",
      "ziggys-mobile-rotor-turning-service": "ZiggysRotorLogo.html",
      "employee-payroll-calendar": "EmployeePayrollCalendar.html",
      "calendar-portfolio-mode": "EmployeePayrollCalendar.html",
      "knurled-grip-cylinder": "knurled-grip-cylinder.html",
      "bloor-street-dart-league": "bloor-street-dart-league.html",
      "bloorstreetdartleague-com": "bloor-street-dart-league.html",
      "dubstubs": "dubstubs.html",
      "cardzio": "cardzio.html",
      "chromatic": "chromatic.html",
      "subordie": "subordie.html",
      "recovere": "recovere.html",
      "thaturday": "thaturday.html",
      "thaturday-hq": "thaturday.html",
      "poker-hand-lab": "poker-hand-lab.html",
      "travel-plan-ticket": "travel-plan-ticket.html",
      "travel-plan-boarding-pass": "travel-plan-ticket.html",
      "vacation-request-form": "vacation-request-form.html",
      "vacation-posters": "vacation-posters.html",
      "vacation-poster-series": "vacation-posters.html",
      "commemorative-celebration": "commemorative-celebration.html",
      "commemorative-celebration-invitation": "commemorative-celebration.html"
    };

    return standaloneRoutes[routeKey] || `view-project.html?project=${routeKey}`;
  }

  function isZiggysProject(project) {
    return projectAliases(project).some((alias) => alias === "ziggys-rotor-logo" || alias === "ziggys-mobile-rotor-turning-service");
  }

  function isCalendarProject(project) {
    return projectAliases(project).some((alias) => alias === "employee-payroll-calendar" || alias === "calendar-portfolio-mode");
  }

  function removeCaseStudy() {
    const existing = document.getElementById("case-study-root");
    if (existing) {
      existing.remove();
    }
    const factVisualEvidence = document.getElementById("fact-visual-evidence");
    if (factVisualEvidence) {
      factVisualEvidence.remove();
    }
    const factGrid = document.querySelector(".fact-grid");
    const factPanel = document.querySelector(".project-fact-panel");
    const factKicker = factPanel?.querySelector(".project-kicker");
    if (factGrid && factPanel && factGrid.parentElement !== factPanel) {
      factGrid.classList.remove("fact-grid-under-badges");
      if (factKicker) {
        factKicker.insertAdjacentElement("afterend", factGrid);
      } else {
        factPanel.prepend(factGrid);
      }
    }
    document.body.classList.remove("has-ziggys-case-study");
    document.body.classList.remove("has-calendar-case-study");
  }

  function mergeProjects(localProjects, remoteProjects) {
    const projects = new Map(localProjects.map((project) => [projectSlug(project), project]));
    remoteProjects.forEach((project) => {
      const slug = projectSlug(project);
      projects.set(slug, { ...(projects.get(slug) || {}), ...project });
    });
    return Array.from(projects.values());
  }

  function createBadge(label) {
    const badge = document.createElement("span");
    badge.className = "project-badge";
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 16 16");
    icon.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#${badgeSymbol(label)}`);
    icon.appendChild(use);
    const text = document.createElement("span");
    text.textContent = label;
    badge.appendChild(icon);
    badge.appendChild(text);
    return badge;
  }

  function renderProject(project) {
    removeCaseStudy();
    document.getElementById("project-kicker").textContent = `${project.label || "Project"} / Case view`;
    document.getElementById("project-title").textContent = project.title || "Untitled Project";
    document.getElementById("project-summary").textContent = project.description || "";
    document.getElementById("fact-type").textContent = parseList(project.categories).slice(0, 2).join(" / ") || "Selected work";
    document.getElementById("fact-mode").textContent = parseList(project.badges).join(" / ") || "Project system";
    document.getElementById("fact-read").textContent = "Selected work / ongoing project / process record";
    document.getElementById("fact-status").textContent = "Live structure / ready for content";
    document.getElementById("project-frame-copy").textContent = `${project.title || "This project"} should explain the design problem, the chosen system, and the logic behind the final output without losing the atmosphere of the homepage.`;
    document.getElementById("project-reflection").textContent = `${project.title || "This project"} belongs in the portfolio because it shows not only the finished output, but the way thinking, tools, and presentation come together into a readable creative system.`;

    const badges = document.getElementById("project-badges");
    badges.innerHTML = "";
    parseList(project.badges).forEach((badge) => badges.appendChild(createBadge(badge)));

    const processList = document.getElementById("process-list");
    processList.innerHTML = "";
    [
      `Frame the project through ${parseList(project.categories).slice(0, 2).join(" and ").toLowerCase() || "the strongest disciplines"}.`,
      `Show the tool and process signals: ${parseList(project.badges).join(", ") || "core tools and methods"}.`,
      "Balance visual evidence with short clear writing instead of over-explaining."
    ].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      processList.appendChild(li);
    });

    if (isZiggysProject(project)) {
      renderZiggysCaseStudy();
    } else if (isCalendarProject(project)) {
      renderCalendarCaseStudy();
    }
  }

  function renderCalendarCaseStudy() {
    document.body.classList.add("has-calendar-case-study");
    document.getElementById("project-kicker").textContent = "Interface Case Study / Calendar System";
    document.getElementById("project-title").textContent = "Employee Payroll Calendar System";
    document.getElementById("project-summary").textContent = "A calendar that looks deliberately plain at first glance, then reveals the harder work underneath: employee state, mark management, date logic, list controls, persistence, export needs, and responsive framing inside one standalone HTML prototype.";
    document.getElementById("fact-type").textContent = "Scheduling interface / payroll planning";
    document.getElementById("fact-mode").textContent = "HTML / CSS / JS / responsive prototype";
    document.getElementById("fact-read").textContent = "Purpose / interaction model / desktop evidence / mobile evidence";
    document.getElementById("fact-status").textContent = "Copied live artifact with portfolio case-study panel";
    document.getElementById("project-frame-copy").textContent = "The case study frames the calendar as a restraint problem: make the surface feel familiar and lightweight while holding enough structure for employee lookup, saved marks, clear actions, and export-oriented work.";
    document.getElementById("project-reflection").textContent = "This belongs in the portfolio because the value is not decorative excess. The value is the way a simple grid becomes operational software once every date, employee, state, and breakpoint has to behave predictably.";

    const processList = document.getElementById("process-list");
    processList.innerHTML = "";
    [
      "Start with the calendar mental model so users can scan months before learning any custom behavior.",
      "Place employee search, current selection, list actions, save, clear, and export controls in a compact sticky toolbar.",
      "Keep state changes visible without making the grid feel heavy: selected employee, marked days, weekends, hover states, and data actions all need separate cues.",
      "Validate the layout as both a wide desktop planning tool and a narrower mobile reference surface."
    ].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      processList.appendChild(li);
    });

    const artifactList = document.getElementById("artifact-list");
    artifactList.innerHTML = "";
    [
      "Copied standalone calendar artifact: employee-payroll-calendar.html",
      "Desktop evidence frame showing the full operational toolbar and calendar density",
      "Mobile evidence frame showing how the same system compresses without changing purpose",
      "Purpose notes explaining why the interface stays visually simple",
      "Complexity notes naming the hidden state, breakpoint, and export pressures"
    ].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      artifactList.appendChild(li);
    });

    const root = document.createElement("section");
    root.id = "case-study-root";
    root.className = "calendar-case-study";
    root.innerHTML = `
      <section class="calendar-study-grid" aria-label="Employee payroll calendar process details">
        <article class="panel calendar-purpose-panel">
          <p class="spread-eyebrow">Purpose</p>
          <h2>A plain calendar with operational consequences</h2>
          <p>The interface is meant to feel immediately readable: months, weekdays, employees, and marks. That simplicity matters because the work is repetitive and practical. The design should not make someone decode a new visual language before they can answer a basic scheduling question.</p>
          <p>The hidden challenge is that every small action changes the trust level of the tool. Search, selection, clearing marks, saving an employee, and exporting data all need to feel obvious without crowding the calendar itself.</p>
        </article>

        <article class="panel calendar-complexity-panel">
          <p class="spread-eyebrow">Intrinsic Complications</p>
          <h2>Where the quiet surface gets difficult</h2>
          <ul class="content-list">
            <li>Dense information has to stay scannable across twelve months without turning into a spreadsheet wall.</li>
            <li>The toolbar has competing jobs: find people, show current state, expose data actions, and stay available while scrolling.</li>
            <li>Day-level marks need clear feedback while preserving the familiar rhythm of weekdays, weekends, and month boundaries.</li>
            <li>The mobile version has to respect the same data model, even when the full desktop planning canvas is no longer available.</li>
          </ul>
        </article>
      </section>

      <section class="panel calendar-build-panel" aria-labelledby="calendar-build-title">
        <div>
          <p class="spread-eyebrow">Build Logic</p>
          <h2 id="calendar-build-title">A lightweight app, not just a static layout</h2>
          <p>The copied artifact is a single-file prototype, which makes it portable for portfolio review while still demonstrating real front-end behavior. The case-study panel keeps the explanation separate from the tool so the calendar can remain direct, utilitarian, and easy to inspect.</p>
        </div>
        <a class="calendar-open-link" href="employee-payroll-calendar.html" target="_blank" rel="noopener">Open live calendar</a>
      </section>
    `;

    const projectGrid = document.querySelector(".project-grid");
    if (projectGrid && projectGrid.parentNode) {
      projectGrid.parentNode.insertBefore(root, projectGrid);
    }

    const factGrid = document.querySelector(".fact-grid");
    const badges = document.getElementById("project-badges");
    if (factGrid && badges) {
      factGrid.classList.add("fact-grid-under-badges");
      badges.insertAdjacentElement("afterend", factGrid);
    }

    const factPanel = document.querySelector(".project-fact-panel");
    if (factPanel) {
      const visualEvidence = document.createElement("section");
      visualEvidence.id = "fact-visual-evidence";
      visualEvidence.className = "fact-visual-evidence calendar-visual-evidence";
      visualEvidence.setAttribute("aria-labelledby", "calendar-evidence-title");
      visualEvidence.innerHTML = `
        <div class="calendar-evidence-copy">
          <p class="spread-eyebrow">Panel Evidence</p>
          <h2 id="calendar-evidence-title">Desktop and mobile versions</h2>
          <p>Both previews use the copied live calendar file. The desktop frame shows the planning surface at full density; the mobile frame shows the same artifact compressed into a phone viewport.</p>
        </div>
        <div class="calendar-device-grid">
          <figure class="calendar-device calendar-device-desktop">
            <figcaption>
              <span>Desktop Evidence</span>
              <strong>Wide planning canvas</strong>
            </figcaption>
            <div class="calendar-device-frame" data-preview-frame data-preview-width="1280" data-preview-height="820">
              <iframe src="employee-payroll-calendar.html" title="Desktop preview of Employee Payroll Calendar System" loading="eager"></iframe>
            </div>
          </figure>
          <figure class="calendar-device calendar-device-mobile">
            <figcaption>
              <span>Mobile Evidence</span>
              <strong>Phone-sized review</strong>
            </figcaption>
            <div class="calendar-device-frame calendar-device-phone-frame" data-preview-frame data-preview-width="390" data-preview-height="760">
              <iframe src="employee-payroll-calendar.html" title="Mobile preview of Employee Payroll Calendar System" loading="eager"></iframe>
            </div>
          </figure>
        </div>
      `;
      factPanel.appendChild(visualEvidence);
      initializeCalendarEvidence(factPanel);
    }
  }

  function initializeCalendarEvidence(root) {
    const frames = Array.from(root.querySelectorAll("[data-preview-frame]"));

    function updateFrame(frame) {
      const iframe = frame.querySelector("iframe");
      const previewWidth = Number(frame.dataset.previewWidth) || 1280;
      const previewHeight = Number(frame.dataset.previewHeight) || 820;
      const availableWidth = frame.clientWidth || previewWidth;
      const scale = Math.min(1, availableWidth / previewWidth);

      frame.style.setProperty("--calendar-preview-scale", String(scale));
      frame.style.height = `${Math.ceil(previewHeight * scale)}px`;

      if (iframe) {
        iframe.style.width = `${previewWidth}px`;
        iframe.style.height = `${previewHeight}px`;
      }
    }

    frames.forEach(updateFrame);

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver((entries) => {
        entries.forEach((entry) => updateFrame(entry.target));
      });
      frames.forEach((frame) => observer.observe(frame));
    } else {
      window.addEventListener("resize", () => frames.forEach(updateFrame), { passive: true });
    }
  }

  function renderZiggysCaseStudy() {
    document.body.classList.add("has-ziggys-case-study");
    document.getElementById("project-kicker").textContent = "AI-Assisted Logo Exploration / Brand Refinement";
    document.getElementById("project-title").textContent = "Ziggy's Mobile Rotor Turning Service";
    document.getElementById("project-summary").textContent = "A local automotive service business needed a refreshed logo concept for vehicle graphics, decals, uniforms, signage, and marketing material. The work used AI as a collaborative ideation partner, then applied human art direction to evaluate, simplify, and refine the strongest recommendation.";
    document.getElementById("fact-type").textContent = "Logo refinement / brand exploration";
    document.getElementById("fact-mode").textContent = "AI ideation / Illustrator / Photoshop";
    document.getElementById("fact-read").textContent = "Original logo / prompts / directions / critique / refinement";
    document.getElementById("fact-status").textContent = "Final recommendation ready for production review";
    document.getElementById("project-frame-copy").textContent = "The case study is framed around design judgment: preserving the brake rotor, caliper, automotive tone, and red-black palette while improving hierarchy, readability, motion, and reproduction quality.";
    document.getElementById("project-reflection").textContent = "This project belongs in the portfolio because it shows AI fluency as part of a professional design process: rapid exploration, prompt iteration, visual critique, selection, refinement, and client-ready recommendation.";

    const processList = document.getElementById("process-list");
    processList.innerHTML = "";
    [
      "Analyze the existing logo for core equity: rotor, caliper, automotive category, business name, and red-black recognition.",
      "Generate multiple AI-assisted directions to test corporate, industrial, retro, motorsport, badge, and typography-first routes.",
      "Critique the outputs for hierarchy, scalability, decal readability, and whether the mark still felt trustworthy for a local service business.",
      "Refine the strongest route by simplifying supporting information, strengthening motion lines, and clarifying the typographic lockup."
    ].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      processList.appendChild(li);
    });

    const artifactList = document.getElementById("artifact-list");
    artifactList.innerHTML = "";
    [
      "Original logo reference and brand equity notes",
      "Prompt strategy and six visual directions",
      "Critique notes for hierarchy, motion, typography, and scalability",
      "Selected AI-assisted concept",
      "Refined horizontal and stacked production samples",
      "Final recommendation for vehicle graphics, decals, uniforms, signage, and social media"
    ].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      artifactList.appendChild(li);
    });

    const root = document.createElement("section");
    root.id = "case-study-root";
    root.className = "ziggys-case-study";
    root.innerHTML = `
      <section class="ziggys-study-grid" aria-label="Ziggy's design process details">
        <article class="panel ziggys-prompt-panel">
          <p class="spread-eyebrow">Hero Prompt</p>
          <h2>Prompting for art direction</h2>
          <pre><code>${ziggysPrompt}</code></pre>
        </article>

        <article class="panel ziggys-critique-panel">
          <p class="spread-eyebrow">Critique Notes</p>
          <h2>What the selected route improved</h2>
          <ul class="content-list">
            <li>Stronger visual hierarchy between the rotor, business name, service line, and phone number.</li>
            <li>More motion and energy through the enlarged rotor and speed-line silhouette.</li>
            <li>Better reproduction potential for decals, vehicle graphics, uniforms, and social crops.</li>
            <li>Cleaner supporting information so the identity remains readable at smaller sizes.</li>
          </ul>
        </article>
      </section>

      <section class="panel ziggys-directions" aria-labelledby="ziggys-directions-title">
        <p class="spread-eyebrow">Concept Development</p>
        <h2 id="ziggys-directions-title">Six directions explored</h2>
        <div class="ziggys-direction-grid">
          ${ziggysDirections.map(([title, copy], index) => `
            <article class="ziggys-direction-card">
              <span>Direction ${String.fromCharCode(65 + index)}</span>
              <h3>${title}</h3>
              <p>${copy}</p>
            </article>
          `).join("")}
        </div>
      </section>

      <section class="panel ziggys-final" aria-labelledby="ziggys-final-title">
        <div>
          <p class="spread-eyebrow">Final Recommendation</p>
          <h2 id="ziggys-final-title">Keep the recognizable mechanics. Remove the noise.</h2>
          <p>The recommended route retained the black rotor, strong automotive typography, motion lines, and direct service read while eliminating weaker supporting information. The result is easier to read, easier to remember, and better suited to real-world production.</p>
        </div>
        <img src="assets/ziggys/final-horizontal.jpg" alt="Final horizontal logo recommendation for Ziggy's Mobile Rotor Turning Service" loading="lazy">
      </section>

      <section class="ziggys-svg-logo" aria-labelledby="ziggys-svg-logo-title">
        <p class="spread-eyebrow">Standalone SVG Logo</p>
        <h2 id="ziggys-svg-logo-title">Production-ready vector mark</h2>
        <a class="ziggys-svg-logo-link" href="assets/ziggys/ziggys-mobile-logo.svg" target="_blank" rel="noopener" aria-label="Open Ziggy's Mobile SVG logo asset">
          <img src="assets/ziggys/ziggys-mobile-logo.svg" alt="Standalone SVG logo for Ziggy's Mobile Rotor Turning Service" loading="eager" decoding="async" width="531" height="255">
        </a>
      </section>
    `;

    const projectGrid = document.querySelector(".project-grid");
    if (projectGrid && projectGrid.parentNode) {
      projectGrid.parentNode.insertBefore(root, projectGrid);
    }

    const factGrid = document.querySelector(".fact-grid");
    const badges = document.getElementById("project-badges");
    if (factGrid && badges) {
      factGrid.classList.add("fact-grid-under-badges");
      badges.insertAdjacentElement("afterend", factGrid);
    }

    const factPanel = document.querySelector(".project-fact-panel");
    if (factPanel) {
      const visualEvidence = document.createElement("section");
      visualEvidence.id = "fact-visual-evidence";
      visualEvidence.className = "fact-visual-evidence";
      visualEvidence.setAttribute("aria-labelledby", "ziggys-showcase-title");
      visualEvidence.innerHTML = `
        <div class="ziggys-showcase-copy">
          <p class="spread-eyebrow">Visual Evidence</p>
          <h2 id="ziggys-showcase-title">From inherited mark to refined recommendation</h2>
          <p>The strongest story is not that AI produced a final logo. It is that AI helped widen the exploration field quickly, while design judgment determined which route deserved refinement.</p>
        </div>
        <div class="ziggys-carousel" data-carousel aria-roledescription="carousel">
          <div class="ziggys-carousel-frame">
            <div class="ziggys-carousel-track" id="ziggys-carousel-track" tabindex="0" aria-label="Ziggy's visual evidence carousel" role="list">
              ${ziggysAssets.map((asset, index) => `
                <figure class="ziggys-figure ziggys-slide" role="listitem" data-carousel-card="${index}" data-fit="${asset.fit || "contain"}">
                  <img src="${asset.src}" alt="${asset.title}" loading="eager" decoding="async">
                  <figcaption>
                    <span>${asset.label}</span>
                    <strong>${asset.title}</strong>
                    <p>${asset.copy}</p>
                  </figcaption>
                </figure>
              `).join("")}
            </div>
          </div>
          <div class="ziggys-carousel-controls" aria-label="Carousel controls">
            <button class="ziggys-carousel-button" type="button" data-carousel-prev aria-label="Previous visual evidence card">
              <span aria-hidden="true">&lt;</span>
              <span class="sr-only">Previous card</span>
            </button>
            <div class="ziggys-carousel-dots" role="tablist" aria-label="Choose visual evidence slide">
              ${ziggysAssets.map((asset, index) => `
                <button class="ziggys-carousel-dot" type="button" data-carousel-dot="${index}" role="tab" aria-label="Show ${asset.label}" aria-controls="ziggys-carousel-track"></button>
              `).join("")}
            </div>
            <button class="ziggys-carousel-button" type="button" data-carousel-next aria-label="Next visual evidence card">
              <span aria-hidden="true">&gt;</span>
              <span class="sr-only">Next card</span>
            </button>
          </div>
        </div>
      `;
      factPanel.appendChild(visualEvidence);
      initializeZiggysCarousel(factPanel);
    }
  }

  function initializeZiggysCarousel(root) {
    const carousel = root.querySelector("[data-carousel]");
    const track = carousel?.querySelector(".ziggys-carousel-track");
    const slides = Array.from(carousel?.querySelectorAll(".ziggys-slide") || []);
    const dots = Array.from(carousel?.querySelectorAll("[data-carousel-dot]") || []);
    const previous = carousel?.querySelector("[data-carousel-prev]");
    const next = carousel?.querySelector("[data-carousel-next]");
    let activeIndex = 0;
    let scrollTimer = 0;

    if (!carousel || !track || !slides.length) {
      return;
    }

    function trackPaddingStart() {
      const styles = window.getComputedStyle(track);
      return Number.parseFloat(styles.scrollPaddingInlineStart || styles.scrollPaddingLeft || "0") || 0;
    }

    function scrollToCard(index) {
      const target = slides[index];
      if (!target) {
        return;
      }

      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft - trackPaddingStart(),
        behavior: "smooth"
      });
    }

    function updateActive(index, shouldScroll) {
      activeIndex = Math.max(0, Math.min(slides.length - 1, index));

      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("is-active", slideIndex === activeIndex);
      });

      dots.forEach((dot, dotIndex) => {
        const active = dotIndex === activeIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
        dot.setAttribute("tabindex", active ? "0" : "-1");
      });

      if (previous) {
        previous.disabled = activeIndex === 0;
      }

      if (next) {
        next.disabled = activeIndex === slides.length - 1;
      }

      if (shouldScroll) {
        scrollToCard(activeIndex);
      }
    }

    function nearestSlideIndex() {
      const trackStart = track.scrollLeft + trackPaddingStart();
      return slides.reduce((nearest, slide, index) => {
        const slideStart = slide.offsetLeft - track.offsetLeft;
        const nearestStart = slides[nearest].offsetLeft - track.offsetLeft;
        return Math.abs(slideStart - trackStart) < Math.abs(nearestStart - trackStart) ? index : nearest;
      }, 0);
    }

    previous?.addEventListener("click", () => updateActive(activeIndex - 1, true));
    next?.addEventListener("click", () => updateActive(activeIndex + 1, true));

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        updateActive(Number(dot.dataset.carouselDot) || 0, true);
      });
    });

    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        updateActive(activeIndex - 1, true);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        updateActive(activeIndex + 1, true);
      }
    });

    track.addEventListener("scroll", () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        updateActive(nearestSlideIndex(), false);
      }, 80);
    }, { passive: true });

    updateActive(Math.min(1, slides.length - 1), false);
  }

  function renderSamples(projects, filter) {
    const panel = document.getElementById("project-samples");
    const title = document.getElementById("sample-title");
    const grid = document.getElementById("sample-grid");
    if (!panel || !title || !grid || !hasFilterRequest) {
      return;
    }

    const label = filterLabel(filter);
    const matches = projects.filter((project) => projectMatchesFilter(project, filter));
    panel.hidden = false;
    title.textContent = `${label} Samples`;
    grid.innerHTML = "";

    if (!matches.length) {
      const empty = document.createElement("p");
      empty.textContent = "No matching samples are ready yet.";
      grid.appendChild(empty);
      return;
    }

    matches.forEach((project) => {
      const card = document.createElement("a");
      card.className = "sample-card";
      card.href = projectHref(project);

      const labelText = document.createElement("span");
      labelText.textContent = project.label || "Project";
      const titleText = document.createElement("strong");
      titleText.textContent = project.title || "Untitled Project";
      const summary = document.createElement("p");
      summary.textContent = project.description || "";

      card.appendChild(labelText);
      card.appendChild(titleText);
      card.appendChild(summary);
      grid.appendChild(card);
    });
  }

  function renderPage(projects) {
    const filteredProjects = projects.filter((item) => projectMatchesFilter(item, requestedFilter));
    const ziggysProject = projects.find(isZiggysProject);
    const defaultProject = ziggysProject || filteredProjects[0] || projects[0];
    const project = requested
      ? projects.find((item) => projectAliases(item).includes(requested)) || defaultProject
      : defaultProject;
    renderProject(project || fallbackProjects[0]);
    renderSamples(projects, requestedFilter);
  }

  async function load() {
    renderPage(fallbackProjects);

    if (endpoint) {
      try {
        const response = await fetch(endpoint, { headers: { Accept: "application/json" } });
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data.projects) && data.projects.length) {
            renderPage(mergeProjects(fallbackProjects, data.projects));
          }
        }
      } catch (error) {
        console.warn("View project sheet hydration skipped:", error);
      }
    }
  }

  load();
})();
