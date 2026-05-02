/**
 * gemini.js — Gemini API integration + prompt templates
 * Uses Google AI Studio's free tier for hook/script generation.
 * Prompt templates derived from the Slideshow Skill articles:
 *   - Curiosity gap hooks (Keeton, Alex Nguyen)
 *   - Ranked lists, "hear me out", "non-negotiables" formats (Adrian Solarz)
 *   - Emotional specificity scoring (Keeton's week 2 methodology)
 *   - Hook structure: emotional trigger + curiosity gap
 */

const Gemini = (() => {

  const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

  /**
   * Call the Gemini API.
   * @param {string} apiKey - Google AI Studio API key
   * @param {string} prompt - The prompt text
   * @returns {Promise<string>} - The generated text
   */
  async function call(apiKey, prompt) {
    const url = `${API_URL}?key=${apiKey}`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.9,
        topP: 0.95,
        maxOutputTokens: 4096
      }
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Gemini API error ${res.status}: ${err}`);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');
    return text;
  }

  // ─── FORMAT TEMPLATES ────────────────────────────────────────
  // Each template defines the structure instructions that Gemini
  // uses to generate a slideshow script.

  const FORMAT_TEMPLATES = {
    curiosity_gap: {
      name: 'Curiosity Gap',
      description: 'Hook with a shocking/curious statement, then reveal the answer across slides',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): A shocking or curiosity-triggering statement that stops the scroll. Must be specific, not generic. Example: "why you wake up at 3am drenched in sweat and your doctor says it's normal" NOT "health tips". Under 12 words.
- Slides 2 to N-1 (CONTENT): Each slide reveals one piece of the answer. Short, punchy, one key point per slide. Under 15 words each.
- Slide N (CTA): A call to action. "Follow for more" or "Save this before it gets taken down" or similar. Under 10 words.`
    },

    ranked_list: {
      name: 'Ranked List',
      description: 'Count down from #5 to #1, revealing the best item last',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): "Top 5 [niche topic] ranked" or "5 [things] that actually work, ranked" — curiosity gap created by not revealing #1 yet. Under 12 words.
- Slides 2 to N-1 (CONTENT): Each slide is one ranked item, starting from the lowest rank (#5 or whatever) and counting down. Format: "#5: [item] — [one-line reason]". Under 15 words each.
- Slide N (CTA): "#1 revealed. Follow for more rankings like this." Under 10 words.`
    },

    hear_me_out: {
      name: 'Hear Me Out',
      description: 'Aspirational lifestyle build with a closer line',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): "Hear me out, if my life isn't like this by [timeframe], I've [consequence]." Under 15 words.
- Slides 2 to N-1 (CONTENT): Each slide describes one lifestyle detail or aspiration. One sentence per slide, specific and vivid. Under 15 words each.
- Slide N (CTA): "I'm telling you, that's all I'm asking for. Follow for more." Under 12 words.`
    },

    non_negotiables: {
      name: 'Non-Negotiables',
      description: 'List of standards/rules that earn high save rates',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): "[N] non-negotiables for [target audience]" or "my [N] non-negotiables that changed everything". Under 12 words.
- Slides 2 to N-1 (CONTENT): Each slide is one non-negotiable with a brief reason why it matters. Format: "[standard] — because [reason]". Under 15 words each. These earn high save rates because viewers want to reference them later.
- Slide N (CTA): "Save this. You'll thank yourself later. Follow for more." Under 10 words.`
    },

    green_flags: {
      name: 'Green Flags',
      description: 'Positive indicators that get shared in DMs at high rates',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): "[N] green flags that [audience] overlook" or "green flags you didn't know were green flags". Under 12 words.
- Slides 2 to N-1 (CONTENT): Each slide shows one specific positive indicator. Format: "[green flag] — it means [interpretation]". Under 15 words each. These get sent in DMs at high rates because sharing is an act of identification.
- Slide N (CTA): "Send this to someone who needs to see it. Follow for more." Under 12 words.`
    },

    before_after: {
      name: 'Before / After',
      description: 'Transformation narrative that makes the after state feel achievable',
      instructions: `The slideshow follows this structure:
- Slide 1 (HOOK): "I used to [painful before state]. Here's what changed everything." Under 15 words.
- Slides 2-3 (BEFORE): Describe the before state in detail — the frustration, the failed attempts. Under 15 words each.
- Slides 4 to N-2 (DISCOVERY): The turning point and the mechanism that created the change. One step per slide. Under 15 words each.
- Slide N-1 (AFTER): The specific transformation result. Concrete, not aspirational. Under 15 words.
- Slide N (CTA): "You can do this too. Follow for more." Under 10 words.`
    }
  };

  /**
   * Build the master prompt for generating slideshow scripts.
   * @param {string} niche - The target niche/topic
   * @param {string} formatStyle - Key from FORMAT_TEMPLATES
   * @param {number} slideCount - Number of slides
   * @param {number} batchSize - How many scripts to generate
   * @returns {string} - The full prompt
   */
  function buildPrompt(niche, formatStyle, slideCount, batchSize) {
    const template = FORMAT_TEMPLATES[formatStyle] || FORMAT_TEMPLATES.curiosity_gap;

    return `You are a viral TikTok slideshow content expert. Your job is to generate slideshow scripts that are engineered to go viral.

NICHE: "${niche}"
FORMAT: ${template.name} — ${template.description}
SLIDE COUNT: ${slideCount} slides total
BATCH SIZE: Generate ${batchSize} different scripts

${template.instructions}

CRITICAL RULES (from analysis of top-performing slideshows):
1. Hook specificity is everything. "why you wake up at 3am drenched in sweat" gets 30x more views than "health tips". The more specific the pain, the higher the completion rate.
2. Each slide must give the viewer a reason to keep swiping. They are 0.5 seconds away from scrolling unless they gain something.
3. Content must be one of: Educational, Story-based (emotion/curiosity), or Entertaining.
4. Under no circumstances use generic openers like "Did you know" or "Here are some tips".
5. Text per slide must be SHORT — under 15 words for content slides, under 12 for hooks.
6. The CTA should encourage saves or shares, not just follows.

OUTPUT FORMAT — return valid JSON only, no markdown, no code fences:
{
  "scripts": [
    {
      "id": 1,
      "hook": "slide 1 text here",
      "slides": ["slide 2 text", "slide 3 text", ...],
      "cta": "final slide text here"
    },
    ...
  ]
}

Generate ${batchSize} scripts now.`;
  }

  /**
   * Generate slideshow scripts via Gemini.
   * @param {string} apiKey
   * @param {string} niche
   * @param {string} formatStyle
   * @param {number} slideCount
   * @param {number} batchSize
   * @returns {Promise<Array>} - Array of script objects
   */
  async function generateScripts(apiKey, niche, formatStyle, slideCount, batchSize) {
    const prompt = buildPrompt(niche, formatStyle, slideCount, batchSize);
    const raw = await call(apiKey, prompt);

    // Parse JSON from response (Gemini sometimes wraps in markdown)
    let jsonStr = raw.trim();
    const fenceMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
      jsonStr = fenceMatch[1].trim();
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      throw new Error(`Failed to parse Gemini response as JSON: ${e.message}\n\nRaw: ${raw.slice(0, 500)}`);
    }

    const scripts = parsed.scripts || [];
    if (scripts.length === 0) {
      throw new Error('Gemini returned no scripts');
    }

    // Normalize each script: combine hook + slides + cta into a single texts array
    return scripts.map((s, i) => ({
      id: s.id || i + 1,
      texts: [s.hook, ...s.slides, s.cta],
      hook: s.hook,
      cta: s.cta
    }));
  }

  return {
    call,
    generateScripts,
    buildPrompt,
    FORMAT_TEMPLATES
  };

})();
