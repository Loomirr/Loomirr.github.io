window.LOOMIRR_PORTFOLIO = {
  "releaseFiles": {
    "loomirr/batcomputer": true,
    "loomirr/vicestudio": true
  },
  "theme": {
    "startBlade": "news",
    "sweepMs": 340,
    "settleMs": 0,
    "revealMs": 300,
    "motion": true,
    "avatar": "assets/loomirr-icon.svg",
    "homeURL": "https://github.com/Loomirr",
    "aspectWidth": 16,
    "aspectHeight": 9,
    "showSpotlight": false,
    "rearTabStart": 202,
    "activeTabStart": 171,
    "outerTabStep": 14,
    "folderShoulder": 30,
    "activeFolderDepth": 20,
    "folderRaise": 25,
    "folderTail": 792,
    "folderFold": 638,
    "bladeBow": 15,
    "bladeLabelSize": 2.41,
    "bladeLabelWeight": 362,
    "railWidth": 3.84,
    "outerRunnerWidth": 4.77,
    "seamStrength": 0.76,
    "headerHeight": 12.5,
    "footerHeight": 16.8,
    "projectCommands": {
      "guide": "Guide",
      "finish": "Display Finish",
      "select": "Select"
    },
    "signature": {
      "first": "LOOM",
      "second": "IRR",
      "monogram": "L"
    },
    "commands": {},
    "keyColors": {},
    "logo": "assets/bench-wordmark-chrome.webp"
  },
  "blades": [
    {
      "id": "profile",
      "label": "Profile",
      "title": "Profile",
      "tone": 36,
      "color": "#7304ae",
      "header": "full",
      "surface": {
        "highlight": "#a359ca",
        "body": "#7304ae",
        "shade": "#53037d",
        "rim": "#28013d",
        "headerLight": "#933ec1",
        "headerDark": "#4a036f",
        "footerLight": "#68049d",
        "footerDark": "#3a0257"
      },
      "type": "split",
      "icon": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8m-8 8c1-5 4-7 8-7s7 2 8 7",
      "eyebrow": "Independent developer",
      "heading": "Loomirr",
      "noteTitle": "Desktop software and game tools",
      "text": "I build tools for game modding, save editing and PC hardware. Browse the project library with your keyboard or connect a controller and press any button.",
      "actions": [
        {
          "label": "Project Library",
          "blade": "work",
          "icon": "P"
        },
        {
          "label": "Portfolio",
          "href": "portfolio.html",
          "icon": "R",
          "details": "Read project notes, compare technology choices and find source code in a print-friendly view."
        },
        {
          "label": "Media library",
          "blade": "lab",
          "icon": "N",
          "details": "Browse project screenshots, previews and announcements."
        },
        {
          "label": "Open GitHub",
          "href": "https://github.com/Loomirr",
          "icon": "G",
          "details": "Explore Loomirr’s public code and release history."
        }
      ],
      "customPalette": true,
      "ink": "#fff7ff",
      "textColor": "#fffaff",
      "image": "assets/bench-wordmark.webp"
    },
    {
      "id": "work",
      "label": "Projects",
      "title": "Select a Project",
      "tone": 96,
      "color": "#50d425",
      "header": "inset",
      "surface": {
        "highlight": "#63e139",
        "body": "#42b131",
        "shade": "#266f20",
        "rim": "#10390d",
        "headerLight": "#71bb60",
        "headerDark": "#19770e",
        "footerLight": "#3f9a26",
        "footerDark": "#37592f"
      },
      "icon": "M3 7h18v12H3zm5 0V4h8v3m-7 5h6",
      "type": "projects",
      "contentCaption": "Available Content",
      "actions": []
    },
    {
      "id": "news", "type": "news", "title": "Announcements", "label": "News",
      "tone": 28, "color": "#be591c", "icon": "M3 8h4l13-5v18L7 16H3z"
    },
    {
      "id": "links",
      "label": "Links",
      "title": "Links",
      "tone": 269,
      "color": "#9271c1",
      "layout": "directory",
      "surface": {
        "highlight": "#b78efb",
        "body": "#a783e2",
        "shade": "#9782b5",
        "rim": "#463069",
        "headerLight": "#b295da",
        "headerDark": "#75569d",
        "footerLight": "#785d9c",
        "footerDark": "#46315f"
      },
      "icon": "M9 15l6-6m-8 8-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m6-2 2-2a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0",
      "eyebrow": "Public code",
      "heading": "Loomirr",
      "type": "split",
      "noteTitle": "Loomirr on GitHub",
      "text": "Browse Loomirr’s projects and repositories or join the community on Discord.",
      "actions": [
        {
          "label": "Repositories",
          "href": "https://github.com/Loomirr?tab=repositories",
          "icon": "R",
          "details": "Browse all public Loomirr repositories on GitHub."
        },
        {
          "label": "Screenshot gallery",
          "blade": "lab",
          "icon": "N",
          "details": "Explore the tools on the Media blade."
        }
      ],
      "social": {
        "github": "https://github.com/Loomirr",
        "discord": "https://discord.gg/63v2KeR2b4"
      }
    },
    {
      "id": "lab",
      "label": "Media",
      "title": "Media",
      "tone": 211,
      "color": "#4386bf",
      "layout": "media",
      "header": "full",
      "surface": {
        "highlight": "#619bce",
        "body": "#428bc6",
        "shade": "#3872ab",
        "rim": "#255586",
        "headerLight": "#5b7fa7",
        "headerDark": "#295a96",
        "footerLight": "#4a88c7",
        "footerDark": "#2c62a1"
      },
      "type": "split",
      "icon": "M4 5h16v14H4z M10 9l5 3-5 3z",
      "eyebrow": "Engineering notes",
      "heading": "Loomirr",
      "noteTitle": "Inside the tools",
      "text": "Select a project to open its gallery. Use the arrows to compare screens, or select a screenshot to enlarge it.",
      "actions": []
    },
    {
      "id": "sites",
      "type": "sites",
      "label": "Sites",
      "title": "Loomirr Sites",
      "tone": 176,
      "color": "#0c8f86",
      "header": "full",
      "surface": {
        "highlight": "#35bdb0",
        "body": "#0d8f87",
        "shade": "#076a68",
        "rim": "#033638",
        "headerLight": "#2fa89f",
        "headerDark": "#055552",
        "footerLight": "#0b7d77",
        "footerDark": "#033f40"
      },
      "icon": "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m-9 9h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18",
      "sites": [
        {
          "name": "Portfolio",
          "kind": "Loomirr",
          "href": "portfolio.html",
          "address": "loomirr.dev/portfolio.html",
          "image": "assets/loomirr-card-portfolio.jpg",
          "text": "Plug in a cartridge, flip through real screens and see how each tool was made."
        },
        {
          "name": "VIce Studio",
          "kind": "GTA VI save editor",
          "href": "https://loomirr.dev/VIceStudio/",
          "address": "loomirr.dev/VIceStudio",
          "image": "assets/vice-studio-site-card.jpg",
          "text": "Slide in seven tapes to see the app, drag the before and after pictures and get the free Windows beta."
        },
        {
          "name": "Batcomputer",
          "kind": "Suit and vehicle workshop",
          "href": "https://loomirr.dev/Batcomputer/",
          "address": "loomirr.dev/Batcomputer",
          "image": "assets/batcomputer-site-card.jpg",
          "text": "A brick-built Batcomputer you can use. Press the keys, pull the lever and find downloads and simple guides."
        }
      ]
    }
  ],
  "optionalSpotlight": {
    "id": "network",
    "label": "Spotlight",
    "title": "Spotlight",
    "tone": 20,
    "color": "#be591c",
    "icon": "M3 11 9 12l3-8 3 8 6-1-5 4 2 6-6-4-6 4 2-6z",
    "eyebrow": "Featured project",
    "heading": "Batcomputer",
    "text": "Design and preview new suits, characters, and vehicles in one toolkit.",
    "actions": [
      {
        "label": "Browse project library",
        "blade": "work"
      }
    ]
  }
};
