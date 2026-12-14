import logger from "../utils/logger.js";

/**
 * Extracts individual ingredients from manual text and/or OCR-extracted label text.
 */
export const parseIndividualIngredients = (rawInput = "") => {
  const cleaned = String(rawInput || "")
    .replace(/^(ingredients?|active ingredients?|inactive ingredients?)\s*[:-]\s*/i, "")
    .replace(/\([^)]*\)/g, (match) => match.replace(/,/g, ";")) // keep parenthetical sublists intact while splitting commas
    .trim();

  if (!cleaned) return [];

  const tokens = cleaned
    .split(/[,;\n•|]+/)
    .map((item) => item.replace(/\s+/g, " ").replace(/\.$/, "").trim())
    .filter((item) => item.length >= 2 && item.length <= 120);

  return [...new Set(tokens)].slice(0, 60);
};

const queryPubChemIngredient = async (ingredientName) => {
  const cleanName = ingredientName.replace(/\s*\([^)]*\)/g, "").trim();
  if (!cleanName) return null;

  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(
    cleanName
  )}/property/MolecularFormula,IUPACName/JSON`;

  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) return null;

  const json = await res.json();
  const prop = json?.PropertyTable?.Properties?.[0];
  if (!prop?.CID) return null;

  return {
    ingredient: ingredientName,
    source: "PubChem",
    title: `${cleanName} (CID ${prop.CID}${prop.MolecularFormula ? `, ${prop.MolecularFormula}` : ""})`,
    url: `https://pubchem.ncbi.nlm.nih.gov/compound/${prop.CID}`,
    verifiedRetrieved: true,
  };
};

const queryPubMedIngredient = async (ingredientName) => {
  const cleanName = ingredientName.replace(/\s*\([^)]*\)/g, "").trim();
  if (!cleanName) return null;

  const searchUrl = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
  searchUrl.searchParams.set("db", "pubmed");
  searchUrl.searchParams.set("term", `"${cleanName}" AND (dermatitis OR topical OR irritation OR safety)`);
  searchUrl.searchParams.set("retmax", "1");
  searchUrl.searchParams.set("retmode", "json");

  const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(4500) });
  if (!searchRes.ok) return null;
  const searchJson = await searchRes.json();
  const pmid = searchJson?.esearchresult?.idlist?.[0];
  if (!pmid) return null;

  return {
    ingredient: ingredientName,
    source: "PubMed",
    title: `PubMed safety/dermatology literature for ${cleanName} (PMID ${pmid})`,
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    verifiedRetrieved: true,
  };
};

/**
 * Retrieves real chemical and biomedical references for top ingredients without inventing records.
 */
export const retrieveIngredientInformation = async (ingredients = []) => {
  const targetIngredients = ingredients.slice(0, 8);
  if (targetIngredients.length === 0) {
    return { retrieved: [], notes: ["No individual ingredients provided for lookup."] };
  }

  const tasks = targetIngredients.flatMap((ing) => [
    () => queryPubChemIngredient(ing),
    () => queryPubMedIngredient(ing),
  ]);

  const settled = await Promise.allSettled(tasks.map((fn) => fn()));
  const retrieved = [];
  let failedCount = 0;

  for (const outcome of settled) {
    if (outcome.status === "fulfilled" && outcome.value) {
      retrieved.push(outcome.value);
    } else if (outcome.status === "rejected") {
      failedCount += 1;
    }
  }

  const notes = [];
  if (failedCount > 0) {
    logger.warn("Some ingredient reference lookups did not complete", { failedCount });
    notes.push("Some external PubChem/PubMed lookups were unavailable during this request.");
  }

  return { retrieved, notes };
};
