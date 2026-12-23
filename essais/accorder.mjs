// micro.js importe le lecteur (navigateur) : on isole ici la correction de justesse pour l'essayer sous Node.
globalThis.window ??= globalThis; globalThis.localStorage ??= undefined; export const accorder = async (...a) => (await (await import("../src/son/micro.js")).accorder(...a)).son;
