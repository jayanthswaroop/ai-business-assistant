exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  let question;
  try {
    ({ question } = JSON.parse(event.body || "{}"));
  } catch {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Invalid JSON request" }),
    };
  }

  if (typeof question !== "string" || !question.trim()) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Please enter a question first." }),
    };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error:
          "Gemini is not configured. Add GEMINI_API_KEY to Netlify environment variables with Functions access, then redeploy.",
      }),
    };
  }

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: question.trim() }] }],
        }),
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.error?.message || "Gemini request failed";
      const error =
        response.status === 400 || response.status === 403
          ? `Gemini rejected the API key or request. Check that GEMINI_API_KEY is a valid Gemini API key with the Generative Language API enabled. Details: ${message}`
          : response.status === 429
            ? `Gemini quota or rate limit reached. Check your Gemini API plan and quota. Details: ${message}`
            : message;
      return {
        statusCode: response.status >= 500 ? 502 : response.status,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error }),
      };
    }

    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!answer) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: "Gemini returned no answer" }),
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: error.message || "Gemini request failed" }),
    };
  }
};
