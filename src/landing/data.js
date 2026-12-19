export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const DOCS_URL = "https://docs.stackryze.com";
export const GITHUB_URL = "https://github.com/stackryze/FreeDomains";
export const DISCORD_URL = "https://discord.gg/wr7s97cfM7";
export const SUPPORT_URL = "https://auth.stackryze.com/en/account/support";
export const STATUS_URL = "https://status.stackryze.com/";
export const SPONSOR_URL = "https://github.com/sponsors/sudheerbhuvana";

export const NAMESPACES = [
  {
    tld: "indevs.in",
    sample: "yourapp",
    audience: "Developers",
    description: "The primary namespace for portfolios, side projects, and open-source tools.",
  },
  {
    tld: "sryze.cc",
    sample: "api",
    audience: "Creators",
    description: "Short and modern. Built for services, web apps, and personal brands.",
  },
  {
    tld: "ryzedns.org",
    sample: "homelab",
    audience: "Self-hosters",
    description: "A home for self-hosted infrastructure and open network utilities.",
  },
  {
    tld: "nx.kg",
    sample: "go",
    audience: "Short links",
    description: "Two letters, nothing extra. Fast links and edge deployments.",
  },
  {
    tld: "ryzn.pro",
    sample: "studio",
    audience: "Production",
    description: "For developer tools, SaaS demos, and anything you ship to customers.",
  },
];

export const EDGE_NODES = [
  { id: "ns1", host: "ns1.stackryze.com", city: "New York", region: "North America", lat: 40.7128, lng: -74.006 },
  { id: "ns2", host: "ns2.stackryze.com", city: "Frankfurt", region: "Europe", lat: 50.1109, lng: 8.6821 },
  { id: "ns3", host: "ns3.stackryze.com", city: "Hyderabad", region: "India", lat: 17.385, lng: 78.4867 },
];

export const PARTNERS = [
  { name: "Cloudflare", logo: "/Cloudflare_Logo.svg", url: "https://www.cloudflare.com" },
  { name: "DigitalOcean", logo: "/digitalocean_logo.png", url: "https://www.digitalocean.com" },
  { name: "HetrixTools", logo: "/hetrixtools.png", url: "https://hetrixtools.com" },
  { name: "1Password", logo: "/1password_Logo.png", url: "https://1password.com" },];
