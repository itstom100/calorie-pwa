// Vercel serverless function.
// Keeps the Anthropic API key server-side only — never exposed to the browser.
// Set ANTHROPIC_API_KEY in your Vercel project's Environment Variables.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server missing ANTHROPIC_API_KEY' });
  }

  const { type, description, imageBase64, mediaType } = req.body || {};

  const instructions =
    'Estimate the nutrition of the food shown/described. ' +
    'Respond with ONLY raw JSON, no markdown, no preamble, in this exact shape: ' +
    '{"name": "short food name", "calories": number, "protein": number, "carbs": number, "fat": number}. ' +
    'Use your best judgement for typical serving sizes if not specified or not fully visible. ' +
    'Numbers only, grams for macros, whole numbers.';

  let content;
  if (type === 'image' && imageBase64) {
    content = [
      { type: 'image', source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: imageBase64 } },
      { type: 'text', text: instructions },
    ];
  } else if (type === 'text' && description) {
    content = `${instructions}\n\nFood description: "${description}"`;
  } else {
    return res.status(400).json({ error: 'Provide either a text description or an image' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        // Real API model id — the sandbox-only alias used in Claude.ai artifacts
        // ("claude-sonnet-4-6") does not exist on the public API and was causing
        // every request here to fail.
        model: 'claude-sonnet-5',
        max_tokens: 300,
        messages: [{ role: 'user', content }],
      }),
    });

    const raw = await response.text();

    if (!response.ok) {
      console.error('Anthropic API error', response.status, raw);
      return res.status(502).json({ error: 'Anthropic API error', status: response.status, detail: raw });
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      return res.status(502).json({ error: 'Anthropic returned non-JSON response', detail: raw });
    }

    const text = (data.content || [])
      .map((b) => b.text || '')
      .join('')
      .replace(/```json|```/g, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      console.error('Could not parse model output as JSON', text);
      return res.status(502).json({ error: 'Could not parse nutrition estimate', detail: text });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Estimate handler crashed', err);
    return res.status(500).json({ error: 'Failed to estimate nutrition', detail: String(err) });
  }
}
