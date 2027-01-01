import { createInterface } from "node:readline";
import { hashPassword } from "../infrastructure/http/passwordHash.js";

/**
 * Genera el valor de LOGIN_PASSWORD_HASH para el .env. La contraseña se pide por teclado sin verse en
 * pantalla (no va como argumento, para que no quede en el historial de la terminal) y nunca se guarda
 * en claro en ningún sitio.
 */
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
let asking = false;
const original = out._writeToOutput.bind(rl);
out._writeToOutput = (s: string) => (asking ? undefined : original(s));

process.stdout.write("Contraseña: ");
asking = true;
rl.question("", (password) => {
  asking = false;
  process.stdout.write("\n");
  rl.close();
  if (password.length < 12) {
    console.error("Usa al menos 12 caracteres.");
    process.exit(1);
  }
  console.log(hashPassword(password));
});
