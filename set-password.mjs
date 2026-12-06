#!/usr/bin/env node
/* Usage:  node tools/set-password.mjs "Her Name" "secret password"
   Writes a salted PBKDF2-SHA256 hash into src/config.js (between the AUTH markers)
   and updates CONFIG.herName. The password itself is never stored anywhere.
   With --print it only prints the values (for the Netlify env-var setup). */
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as crypto, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const [name, password, flag] = process.argv.slice(2);
if (!name || !password) {
  console.error('Utilização: node tools/set-password.mjs "Nome dela" "palavra-passe"');
  process.exit(1);
}
const normalise = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, " ").toLowerCase();
const salt = randomBytes(16).toString("hex");
const iterations = 210000;
const enc = new TextEncoder();
const key = await crypto.subtle.importKey("raw", enc.encode(password.trim()), "PBKDF2", false, ["deriveBits"]);
const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(`${salt}|${normalise(name)}`), iterations }, key, 256);
const hash = Buffer.from(bits).toString("hex");

if (flag === "--print") { console.log({ salt, iterations, hash }); process.exit(0); }

const file = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "config.js");
let src = readFileSync(file, "utf8");
src = src.replace(/\/\/ AUTH-HASH-START[\s\S]*?\/\/ AUTH-HASH-END/, `// AUTH-HASH-START
    salt: "${salt}",
    iterations: ${iterations},
    hash: "${hash}",
    // AUTH-HASH-END`);
src = src.replace(/herName: ".*?",/, `herName: ${JSON.stringify(name.trim())},`);
writeFileSync(file, src);
console.log(`✓ Portão atualizado para "${name.trim()}". A palavra-passe não fica guardada — só o hash.`);
