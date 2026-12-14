import logger from "../utils/logger.js";

export const TRUSTED_MEDICAL_SOURCES = [
  "WHO",
  "ICMR",
  "MoHFW",
  "NICE",
  "PubMed",
  "Cochrane",
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were", "can",
  "will", "have", "has", "had", "does", "did", "not", "all", "your", "you", "about",
  "into", "than", "then", "also", "only", "very", "more", "most", "some", "such",
  "drinking", "eating", "taking", "helps", "prevents", "cures", "causes", "claim",
]);

export const buildSearchQueryTerms = (claimText) => {
  const words = String(claimText || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));

  return [...new Set(words)].slice(0, 6).join(" ");
};

const queryPubMed = async (queryTerms, journalFilter = null, sourceLabel = "PubMed") => {
  if (!queryTerms) return [];
  const term = journalFilter ? `(${queryTerms}) AND ${journalFilter}` : queryTerms;

  const searchUrl = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
  searchUrl.searchParams.set("db", "pubmed");
  searchUrl.searchParams.set("term", term);
  searchUrl.searchParams.set("retmax", "3");
  searchUrl.searchParams.set("retmode", "json");
  searchUrl.searchParams.set("sort", "relevance");

  const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(6000) });
  if (!searchRes.ok) return [];
  const searchJson = await searchRes.json();
  const ids = searchJson?.esearchresult?.idlist || [];
  if (ids.length === 0) return [];

  const summaryUrl = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi");
  summaryUrl.searchParams.set("db", "pubmed");
  summaryUrl.searchParams.set("id", ids.join(","));
  summaryUrl.searchParams.set("retmode", "json");

  const summaryRes = await fetch(summaryUrl, { signal: AbortSignal.timeout(6000) });
  if (!summaryRes.ok) return [];
  const summaryJson = await summaryRes.json();
  const resultMap = summaryJson?.result || {};

  return ids
    .map((pmid) => resultMap[pmid])
    .filter(Boolean)
    .map((doc) => ({
      source: sourceLabel,
      title: doc.title || "PubMed Indexed Record",
      summary: doc.fulljournalname
        ? `Published in ${doc.fulljournalname}.`
        : "Indexed biomedical record retrieved from NCBI PubMed.",
      url: `https://pubmed.ncbi.nlm.nih.gov/${doc.uid}/`,
      publicationDate: doc.pubdate || "Date unavailable",
      verifiedRetrieved: true,
    }));
};

const queryEuropePmcForSource = async (queryTerms, orgKeyword, sourceLabel) => {
  if (!queryTerms) return [];
  const searchUrl = new URL("https://www.ebi.ac.uk/europepmc/webservices/rest/search");
  searchUrl.searchParams.set("query", `(${queryTerms}) AND "${orgKeyword}"`);
  searchUrl.searchParams.set("format", "json");
  searchUrl.searchParams.set("pageSize", "2");
  searchUrl.searchParams.set("resultType", "core");

  const res = await fetch(searchUrl, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return [];
  const json = await res.json();
  const results = json?.resultList?.result || [];

  return results.map((doc) => {
    const url = doc.pmid
      ? `https://pubmed.ncbi.nlm.nih.gov/${doc.pmid}/`
      : doc.pmcid
      ? `https://europepmc.org/article/PMC/${doc.pmcid}`
      : doc.doi
      ? `https://doi.org/${doc.doi}`
      : `https://europepmc.org/search?query=${encodeURIComponent(doc.title || queryTerms)}`;

    return {
      source: sourceLabel,
      title: doc.title || `${sourceLabel}-indexed record`,
      summary: doc.abstractText
        ? `${doc.abstractText.slice(0, 260).trim()}...`
        : `Indexed literature referencing ${orgKeyword} retrieved via Europe PMC.`,
      url,
      publicationDate: doc.firstPublicationDate || doc.pubYear || "Date unavailable",
      verifiedRetrieved: true,
    };
  });
};

/**
 * Retrieves real metadata and abstracts from trusted biomedical endpoints without inventing citations.
 */
export const retrieveMedicalEvidenceForClaims = async (claims = []) => {
  const combinedText = claims.join(" ");
  const queryTerms = buildSearchQueryTerms(combinedText);

  const retrievalErrors = [];
  const retrievedItems = [];

  if (!queryTerms) {
    return {
      sourcesQueried: TRUSTED_MEDICAL_SOURCES,
      sourcesRetrieved: [],
      evidence: [],
      retrievalNotes: ["No searchable medical keywords could be extracted from the input."],
    };
  }

  const tasks = [
    { source: "PubMed", run: () => queryPubMed(queryTerms, null, "PubMed") },
    {
      source: "Cochrane",
      run: () => queryPubMed(queryTerms, '"Cochrane Database Syst Rev"[Journal]', "Cochrane"),
    },
    {
      source: "WHO",
      run: () => queryEuropePmcForSource(queryTerms, "World Health Organization", "WHO"),
    },
    {
      source: "ICMR",
      run: () => queryEuropePmcForSource(queryTerms, "Indian Council of Medical Research", "ICMR"),
    },
    {
      source: "MoHFW",
      run: () => queryEuropePmcForSource(queryTerms, "Ministry of Health and Family Welfare", "MoHFW"),
    },
    {
      source: "NICE",
      run: () => queryEuropePmcForSource(queryTerms, "National Institute for Health and Care Excellence", "NICE"),
    },
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.run()));

  settled.forEach((outcome, index) => {
    const sourceName = tasks[index].source;
    if (outcome.status === "fulfilled") {
      if (outcome.value.length > 0) {
        retrievedItems.push(...outcome.value);
      }
    } else {
      retrievalErrors.push(`${sourceName} query failed (${outcome.reason?.message || "network error"})`);
    }
  });

  // Deduplicate by URL
  const seenUrls = new Set();
  const uniqueEvidence = [];
  for (const item of retrievedItems) {
    if (!seenUrls.has(item.url)) {
      seenUrls.add(item.url);
      uniqueEvidence.push(item);
    }
  }

  const sourcesRetrieved = [...new Set(uniqueEvidence.map((e) => e.source))];
  if (retrievalErrors.length > 0) {
    logger.warn("Some medical source queries did not complete", { retrievalErrors });
  }

  return {
    sourcesQueried: TRUSTED_MEDICAL_SOURCES,
    sourcesRetrieved,
    evidence: uniqueEvidence,
    retrievalNotes: retrievalErrors,
  };
};
