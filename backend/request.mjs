export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function readBody(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
    throw new RequestError(415, "Expected JSON.");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) throw new RequestError(413, "Request is too large.");
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    // Malformed request bodies receive the same response.
  }
  throw new RequestError(400, "Invalid request.");
}

export function field(data, name, maxLength, trim = true) {
  const value = typeof data[name] === "string" ? data[name] : "";
  const result = trim ? value.trim() : value;
  if (result.includes("\0") || !result.trim() || result.length > maxLength) {
    throw new RequestError(400, `Enter a valid ${name}.`);
  }
  return result;
}


export function reviewId(data) {
  const { review } = data;
  if (!Number.isInteger(review) || review < 1 || review > 2147483647) {
    throw new RequestError(400, "Invalid review number.");
  }
  return review;
}
