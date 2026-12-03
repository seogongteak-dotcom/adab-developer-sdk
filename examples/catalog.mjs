import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8"));
const query = process.argv.slice(2).join(" ").trim().toLowerCase();
if (!query) {
  console.log("Search the bundled catalog locally: npm run catalog -- camera");
  process.exitCode = 1;
} else {
  const categories = new Map(catalog.categories.map(({ id, name }) => [id, name]));
  const matches = catalog.entries.filter(({ id, name, category }) =>
    [id, name, category, categories.get(category)].some((value) => value?.toLowerCase().includes(query)));
  for (const { id, name, minimum_api } of matches) console.log(id + "  " + name + "  [API " + minimum_api + "+]");
  if (!matches.length) console.log("No matching entries in the bundled catalog.");
}
