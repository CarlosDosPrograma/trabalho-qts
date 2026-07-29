function bufferToHex(buffer) {
  const bytes = new Uint8Array(buffer);

  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);

  const hashBuffer = await crypto.subtle.digest("SHA-256", data);

  return bufferToHex(hashBuffer);
}

function generateSalt(length = 16) {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);

  return Array.from(array)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function pbkdf2Hash(password, salt, iterations = 100000, hash = "SHA-256") {
  const encoder = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations,
      hash,
    },
    keyMaterial,
    256
  );

  return bufferToHex(derivedBits);
}

async function buildStoredCredentials(password, mode) {
  if (mode === "plain") {
    return {
      storedValue: password,
      salt: null,
    };
  }

  if (mode === "sha256") {
    return {
      storedValue: await sha256(password),
      salt: null,
    };
  }

  if (mode === "pbkdf2") {
    const salt = generateSalt();
    const storedValue = await pbkdf2Hash(password, salt);

    return {
      storedValue,
      salt,
    };
  }

  throw new Error("Modo inválido.");
}

async function verifyPassword(user, password) {
  if (user.mode === "plain") {
    return user.storedValue === password;
  }

  if (user.mode === "sha256") {
    const hashedPassword = await sha256(password);
    return user.storedValue === hashedPassword;
  }

  if (user.mode === "pbkdf2") {
    const hashedPassword = await pbkdf2Hash(password, user.salt);
    return user.storedValue === hashedPassword;
  }

  return false;
}
