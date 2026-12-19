export const NAMESPACES = [
  { tld: "indevs.in", limitField: "domainLimit" },
  { tld: "sryze.cc", limitField: "sryzeDomainsLimit" },
  { tld: "ryzedns.org", limitField: "ryzeDnsDomainsLimit" },
  { tld: "nx.kg", limitField: "nxKgDomainsLimit" },
  { tld: "ryzn.pro", limitField: "ryznProDomainsLimit" },
];

export function namespaceUsage(subdomains = [], user, { tld, limitField }) {
  const used = subdomains.filter((s) => (s.domain || "indevs.in") === tld && !s.deletedAt).length;
  const limit = user?.[limitField] || 1;
  return { used, limit, full: used >= limit };
}
