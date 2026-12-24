import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const files = ["public/", "workers/", "scripts/"].flatMap((directory) =>
  readdirSync(new URL(directory, root))
    .filter((name) => /\.m?js$/.test(name))
    .map((name) => `${directory}${name}`),
);

function syntaxCheck(source) {
  const type = /^(?:import|export)\b(?!\s*\()/m.test(source)
    ? "module"
    : "commonjs";
  return spawnSync(
    process.execPath,
    ["--check", `--input-type=${type}`, "-"],
    { input: source, encoding: "utf8" },
  );
}

test("client, Worker, and script files parse", () => {
  for (const file of files) {
    const { status, stderr } = syntaxCheck(
      readFileSync(new URL(file, root), "utf8"),
    );
    assert.equal(status, 0, `${file}\n${stderr}`);
  }
});

// `node --check broken.js` exits 0 when the file contains an import or export.
test("the syntax check rejects a broken ES module", () => {
  assert.notEqual(syntaxCheck('import a from "a";\nconst b = ;\n').status, 0);
  assert.notEqual(syntaxCheck("const b = ;\n").status, 0);
});
