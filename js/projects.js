/*
  YOUR PROJECTS
  To add a project, copy one { ... } block, paste it, and change the values.
  The order here is the order on the page. Filters update by themselves.

    name         Project title
    image        Path to a screenshot (16:10 looks best, e.g. 1600 x 1000)
    alt          Short description of the image for screen readers
    status       Short label, e.g. "Live" or "In development" (or "" to hide)
    tech         List of technologies
    description  One or two sentences
    demoUrl      Full https:// address, or "" if there is none yet
    githubUrl    Full https:// address, or "" if there is none yet
*/
window.PROJECTS = [
  {
    name: "Cooperative Savings & Loan Manager",
    image: "assets/projects/cooperative.svg",
    alt: "Illustration of a dashboard with member records and savings charts",
    status: "In development",
    tech: ["Python", "Flask", "PostgreSQL"],
    description: "A web system that moves a savings and loan cooperative from paper records to a searchable digital workspace.",
    demoUrl: "",
    githubUrl: ""
  },
  {
    name: "SACCO Accounting System",
    image: "assets/projects/sacco.svg",
    alt: "Illustration of an accounting ledger with loan repayment rows",
    status: "In development",
    tech: ["Rust", "Axum", "PostgreSQL", "JavaScript"],
    description: "Lets an accountant manage several savings associations in one place: members, weekly savings, loans, repayments, penalties and reports.",
    demoUrl: "",
    githubUrl: ""
  },
  {
    name: "Telegram Top-Up Shop",
    image: "assets/projects/topup.svg",
    alt: "Illustration of a mobile shop with product tiles and a checkout button",
    status: "In development",
    tech: ["Node.js", "JavaScript", "PostgreSQL", "Telegram Bot API"],
    description: "A Telegram bot and Mini App for game top-up packages, with player ID lookup and an admin area for managing products.",
    demoUrl: "",
    githubUrl: ""
  },
  {
    name: "Account Promotion Bot",
    image: "assets/projects/promotion.svg",
    alt: "Illustration of a chat conversation with a review and approval step",
    status: "Live",
    tech: ["Node.js", "JavaScript", "PostgreSQL", "Telegram Bot API"],
    description: "A Telegram bot that collects submissions through a guided form, then publishes them to a channel after an admin approves.",
    demoUrl: "",
    githubUrl: ""
  }
];

/* Filter buttons. A button only appears if at least one project uses it. */
window.PROJECT_FILTERS = ["Python", "Rust", "JavaScript"];
