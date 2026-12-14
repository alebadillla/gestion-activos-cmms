import { writeFile } from "node:fs/promises";
await writeFile(new URL("../docs/.nojekyll", import.meta.url), "");
console.log("Sitio listo en docs/ para GitHub Pages.");
