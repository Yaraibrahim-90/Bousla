import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import crypto from "crypto";
const env = fs.readFileSync(".env.local","utf8");
const g = k => (env.match(new RegExp("^"+k+"=(.*)$","m"))||[])[1]?.trim();
const url = g("NEXT_PUBLIC_SUPABASE_URL"), anon = g("NEXT_PUBLIC_SUPABASE_ANON_KEY");
const oldPass = fs.readFileSync(".qa-pass","utf8").trim();
// a strong password, written to a file and never printed
const alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const symbols = "!@#$%^&*-_=+";
let pw = "B";
for (let i = 0; i < 19; i++) pw += alphabet[crypto.randomInt(alphabet.length)];
pw += String(crypto.randomInt(10)) + symbols[crypto.randomInt(symbols.length)];
fs.writeFileSync("/home/sandbox/bousla-newpass.txt", pw, { mode: 0o600 });

const sb = createClient(url, anon);
const { data: auth, error: ae } = await sb.auth.signInWithPassword({ email: "yara.ibr0405@gmail.com", password: oldPass });
if (ae) { console.log("SIGNIN_OLD_FAILED", ae.message); process.exit(1); }
const upd = await sb.auth.updateUser({ password: pw });
if (upd.error) { console.log("UPDATE_FAILED", upd.error.message); process.exit(1); }
const check = createClient(url, anon);
const { error: ce } = await check.auth.signInWithPassword({ email: "yara.ibr0405@gmail.com", password: pw });
console.log(ce ? "VERIFY_FAILED " + ce.message : "PASSWORD_ROTATED_AND_VERIFIED");
