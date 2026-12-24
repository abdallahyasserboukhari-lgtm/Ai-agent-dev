import { register } from "node:module";

const loaderSource = `
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const stubUrl = "data:text/javascript,export {};";
const headersStubUrl = "data:text/javascript," + encodeURIComponent("export async function headers() { return new Headers(); } export async function cookies() { return { get() { return undefined; }, getAll() { return []; }, set() {} }; }");

const navStubUrl = "data:text/javascript," + encodeURIComponent("export function redirect() { throw new Error('NEXT_REDIRECT'); }");

const cacheStubUrl = "data:text/javascript," + encodeURIComponent("export function revalidatePath() {}");

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "server-only") {
    return { url: stubUrl, shortCircuit: true };
  }
  if (specifier === "next/headers") {
    return { url: headersStubUrl, shortCircuit: true };
  }
  if (specifier === "next/navigation") {
    return { url: navStubUrl, shortCircuit: true };
  }
  if (specifier === "next/cache") {
    return { url: cacheStubUrl, shortCircuit: true };
  }
  if (specifier.startsWith("@/")) {
    const target = pathToFileURL(process.cwd() + "/" + specifier.slice(2) + ".ts").href;
    return { url: target, shortCircuit: true };
  }
  if (specifier.startsWith(".")) {
    const parentPath = fileURLToPath(context.parentURL);
    const dir = parentPath.slice(0, parentPath.lastIndexOf("/"));
    const rel = specifier.startsWith("./") ? specifier.slice(2) : specifier;
    const candidate = dir + "/" + rel + ".ts";
    if (fs.existsSync(candidate)) {
      return { url: pathToFileURL(candidate).href, shortCircuit: true };
    }
  }
  return nextResolve(specifier, context);
}
`;

register("data:text/javascript," + encodeURIComponent(loaderSource));
