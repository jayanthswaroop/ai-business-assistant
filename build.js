const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname, "app.py"), "utf8");
const indexPath = path.join(__dirname, "dist", "index.html");
let html = fs.readFileSync(indexPath, "utf8");

function readValue(pattern, fallback) {
  const match = source.match(pattern);
  return match ? match[1] : fallback;
}

const pageTitle = readValue(/page_title="([^"]+)"/, "AI Business Assistant");
const heading = readValue(/st\.title\("([^"]+)"\)/, "AI Business Assistant");
const caption = readValue(/st\.caption\("([^"]+)"\)/, "Your AI-powered business growth partner");
const questionLabel = readValue(/st\.subheader\("([^"]+)"\)/, "Ask your business question");
const placeholder = readValue(/placeholder="([^"]+)"/, "Create a marketing strategy for my new business...");

html = html
  .replace(/<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`)
  .replace(/<h1>[^<]*<\/h1>/, `<h1>${heading}</h1>`)
  .replace(/<h2>[^<]*<\/h2>\n?/, "")
  .replace(/<p>[^<]*<\/p>/, `<p>${caption}</p>\n      <h2>${questionLabel}</h2>`)
  .replace(/placeholder="[^"]*"/, `placeholder="${placeholder}"`);

fs.mkdirSync(path.dirname(indexPath), { recursive: true });
fs.writeFileSync(indexPath, html);
