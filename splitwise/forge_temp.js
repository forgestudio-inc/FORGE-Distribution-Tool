
// ═══════════════════════════════════════════════════════════
// FORGE — Viral Distribution Engine
// Single-file, no AI, no API, no frameworks
// ═══════════════════════════════════════════════════════════

(function() {
  'use strict';

  // ─── ASPECT RATIOS ──────────────────────────────────────
  const RATIOS = {
    tiktok:    { w: 1080, h: 1920, label: '9:16' },
    instagram: { w: 1080, h: 1350, label: '4:5' },
    pinterest: { w: 1000, h: 1500, label: '2:3' }
  };

  // ─── HOOK LIBRARY (30 placeholders across 6 categories) ─
  const DEFAULT_HOOKS = [
    { cat: 'curiosity_gap', text: 'why you keep waking up at 3am drenched in sweat' },
    { cat: 'curiosity_gap', text: 'the $0 thing that fixed my sleep in 2 days' },
    { cat: 'curiosity_gap', text: 'I stopped doing this one thing and my anxiety disappeared' },
    { cat: 'curiosity_gap', text: 'the 10-second habit nobody talks about that changed everything' },
    { cat: 'curiosity_gap', text: 'why your morning routine is actually making you tired' },
    { cat: 'ranked_list', text: '5 morning habits ranked from worst to best' },
    { cat: 'ranked_list', text: 'top 3 supplements nobody talks about' },
    { cat: 'ranked_list', text: '4 productivity apps ranked by someone who tried them all' },
    { cat: 'ranked_list', text: '5 side hustles ranked by how fast you actually get paid' },
    { cat: 'ranked_list', text: '3 budgeting methods ranked from useless to life-changing' },
    { cat: 'hear_me_out', text: "hear me out — if my life isn't like this by 30 I'm done" },
    { cat: 'hear_me_out', text: 'hear me out, this one app replaced my entire workflow' },
    { cat: 'hear_me_out', text: "hear me out — you don't need a gym to get shredded" },
    { cat: 'hear_me_out', text: 'hear me out, the best investment right now is boring' },
    { cat: 'hear_me_out', text: "hear me out — you're not lazy, you're just doing this wrong" },
    { cat: 'non_negotiables', text: '5 non-negotiables that changed my energy levels' },
    { cat: 'non_negotiables', text: 'my 3 non-negotiables for a clean house with zero effort' },
    { cat: 'non_negotiables', text: '4 non-negotiables for anyone working from home' },
    { cat: 'non_negotiables', text: '6 non-negotiables I follow every single Sunday' },
    { cat: 'non_negotiables', text: '3 non-negotiables that took me from broke to stable' },
    { cat: 'green_flags', text: "5 green flags you didn't know were green flags" },
    { cat: 'green_flags', text: 'green flags in a friendship everyone ignores' },
    { cat: 'green_flags', text: 'green flags your boss actually likes you' },
    { cat: 'green_flags', text: 'green flags that your relationship will last' },
    { cat: 'green_flags', text: '3 green flags you are healing and doing better than you think' },
    { cat: 'before_after', text: 'I used to scroll for 3 hours before bed. Heres what changed' },
    { cat: 'before_after', text: 'before: anxious. after: unbothered. heres the switch' },
    { cat: 'before_after', text: 'I went from $0 savings to $10k in 6 months. heres the exact plan' },
    { cat: 'before_after', text: 'before: couldnt run a mile. after: ran a 5k. heres how' },
    { cat: 'before_after', text: 'I spent $200/mo on coffee. Then I did this one thing' }
  ];

  const CAT_LABELS = {
    curiosity_gap: 'Curiosity Gap',
    ranked_list: 'Ranked List',
    hear_me_out: 'Hear Me Out',
    non_negotiables: 'Non-Negotiables',
    green_flags: 'Green Flags',
    before_after: 'Before / After',
    custom: 'Custom'
  };

  // ─── STATE ──────────────────────────────────────────────
  const state = {
    currentStep: 1,
    platform: 'tiktok',
    slidesPerDay: 3,
    numDays: 10,
    slidesPerPost: 6,
    selectedHooks: new Set(),
    activeCatFilter: null,
    // Enhanced slide structure: { id, text, bgDataUrl, textX, textY, textPos,
    //   role, layout, s, b, visual_query, background_mood, validated }
    slides: [],
    currentSlideIndex: 0,
    bgLibrary: [],        // { id, dataUrl }
    isDragging: false,
    dragOffset: { x: 0, y: 0 },
    // Generated script metadata
    activeScript: null,
    wordCountWarning: false
  };

  // Helper: count words in text
  function _wordCount(text) {
    return (text || '').trim().split(/\s+/).filter(w => w.length > 0).length;
  }

  // Helper: get display text from enhanced slide
  function _getSlideDisplayText(slide) {
    if (slide.s && slide.b) return slide.s + '\n\n' + slide.b;
    if (slide.s) return slide.s;
    return slide.text || '';
  }

  // Load hooks from localStorage or use defaults
  let hooks = JSON.parse(localStorage.getItem('forge_hooks')) || [...DEFAULT_HOOKS];

  // ═══════════════════════════════════════════════════════════════════════════
  // FORGE CONTENT INTELLIGENCE SYSTEM
  // Embedded from FORGE Content Intelligience.json
  // ═══════════════════════════════════════════════════════════════════════════
  const FORGE_INTELLIGENCE = {
    "meta": {
      "name": "FORGE Distribution Engine — Content Intelligence Dataset",
      "version": "1.0.0",
      "brand_handle": "@tryforge",
      "brand_tagline": "Workout, nutrition, grooming. One plan.",
      "status": "LIVE BETA — all CTAs must drive immediate signups"
    },
    "target_audience": {
      "primary": {
        "age_range": "16–26",
        "gender": "Male",
        "identity": "Young man actively trying to improve how he looks, feels, and is perceived",
        "core_truth": "He wants real information from a peer who figured it out — not a polished brand, not a coach",
        "emotional_drivers": ["Fear of being perceived as behind", "Desire for social confidence", "Wanting to be physically respected", "Curiosity about what he's been doing wrong", "Aspiration toward a specific version of himself"],
        "content_allergies": ["Hype and exclamation marks", "Overly polished influencer energy", "Generic advice he's heard before", "Moralizing or lecturing tone", "Ads that feel like ads"]
      },
      "segments": {
        "gym_cynic": { "label": "The Gym Cynic", "hook_type": "Rating/ranking — calls out bad advice or ranks options with a score", "content_pillars": ["fitness_splits", "workout_programs", "gym_mistakes", "recovery"] },
        "life_upgrader": { "label": "The Life Upgrader", "hook_type": "Lifestyle headline — sells the outcome before the method", "content_pillars": ["morning_routines", "discipline", "30_day_transformation", "habits"] },
        "glow_up_focused": { "label": "The Glow-Up Guy", "hook_type": "Question hook — numbered desired outcome as question", "content_pillars": ["grooming", "skincare", "style", "confidence", "attractiveness"] },
        "self_educator": { "label": "The Self-Educator", "hook_type": "Numbered how-to — detailed, credible, explains the reason", "content_pillars": ["skincare_basics", "affordable_grooming", "nutrition_basics"] }
      }
    },
    "visual_design_system": {
      "universal_rules": {
        "text_color": "white_only", "exclamation_marks": false, "emojis": false, "background_brightness": "dark_to_moody", "handle_format": "♪ @tryforge", "word_count_per_slide": "15–40 words maximum", "cta_on_content_slides": false, "cta_placement": "last_slide_only"
      },
      "background_mood_palette": {
        "dark_gym": { "description": "Gym environment — dark rubber floors, weight racks, lockers, low light", "use_for": ["fitness", "splits", "training tips"] },
        "moody_personal": { "description": "Personal lifestyle shots — bedroom, bathroom mirror, outdoor night", "use_for": ["opinion slides", "rating slides", "hook slides"] },
        "warm_aspirational": { "description": "Indoor lifestyle — natural light, warm rooms, morning scenes", "use_for": ["morning routine", "discipline", "transformation arc"] },
        "cool_product": { "description": "Product flat lays on fabric or surface, close-up macro shots", "use_for": ["grooming products", "skincare", "nutrition items"] },
        "cinematic_bw": { "description": "Black and white or heavily desaturated — film still quality", "use_for": ["last_slide_only", "follow hooks"] }
      },
      "photo_subject_types": {
        "physique_shot": "Creator's body — mirror selfie, back flex, gym pose",
        "pov_close_up": "POV shot of hands, arms, feet in gym context",
        "product_in_hand": "Product held up toward camera",
        "product_flat_lay": "Products arranged on fabric/surface from above",
        "lifestyle_candid": "Real moments — in bed, at desk, in car",
        "face_close_up": "Close crop of face — used for grooming/skin topics"
      }
    },
    "layout_formats": {
      "SINGLE": { "id": "SINGLE", "best_for": ["rating slides", "opinion slides", "question hooks", "day/routine slides"], "text_zones": { "upper_left": "Used for score/label", "center": "Used for verdict or body copy", "lower_center": "Used for body copy when image subject is in upper half" } },
      "GRID": { "id": "GRID", "best_for": ["lifestyle topic slides", "aspirational content", "multi-photo tip slides"], "text_zones": { "headline": "Centered at grid split line", "subtext": "Centered block below headline" } },
      "QUESTION_HOOK": { "id": "QUESTION_HOOK", "text_structure": "X. [Desired outcome]?", "word_count": "2–4 words maximum", "body_copy": false },
      "LAST_BONUS": { "id": "LAST_BONUS", "text_structure": "Bonus tip:\n[Genuine tip]. [Natural FORGE mention]" },
      "LAST_FOLLOW": { "id": "LAST_FOLLOW", "text_options": ["Follow for more", "Follow for part 2", "Sign up now — link in bio"], "forge_cta_version": "Get your plan — tryforge.app" }
    },
    "copy_system": {
      "tone_modes": {
        "blunt_peer": { "label": "Blunt Peer", "use_for": ["rating_scripts", "ranking_scripts", "gym_mistake_scripts"], "example_phrases": ["forget it", "just ass", "dogshit", "actually works", "nobody talks about this"] },
        "aspirational_guide": { "label": "Aspirational Guide", "use_for": ["transformation_scripts", "morning_routine_scripts", "discipline_scripts"], "example_phrases": ["fix your", "upgrade your", "how to", "in 30 days", "start here"] },
        "utility_straight": { "label": "Utility Straight", "use_for": ["grooming_scripts", "quick_tip_scripts", "attractiveness_scripts"], "example_phrases": ["gives you", "makes you look", "clears your", "instantly", "simple"] },
        "educational_practical": { "label": "Educational Practical", "use_for": ["skincare_scripts", "nutrition_detail_scripts"], "example_phrases": ["apply when", "stops", "protects", "your skin will", "after X weeks"] }
      },
      "copy_structures": {
        "RATING": { "id": "RATING", "layout": "SINGLE", "slides": [{"role": "hook", "format": "Ranking [topic] I've actually tried", "word_count": "5–8 words"}, {"role": "item", "format": "[Item name] [X/10]\\n\\n[1-word verdict]\\n\\n[2–3 sentence blunt take]", "word_count": "15–35 words"}, {"role": "bonus_cta", "format": "Bonus tip:\n[Genuine tip]. FORGE builds your plan in minutes."}] },
        "QUESTION_HOOK": { "id": "QUESTION_HOOK", "layout": "QUESTION_HOOK then SINGLE alternating", "slides": [{"role": "topic_intro", "format": "[X] tips to [desired outcome]"}, {"role": "question", "format": "[N]. [Desired outcome]?", "word_count": "2–4 words"}, {"role": "answer", "format": "[Short imperative action]\\n\\n[1-sentence benefit or method]", "word_count": "10–20 words"}, {"role": "last_cta", "format": "Follow for more / Get your plan — tryforge.app"}] },
        "LIFESTYLE_GRID": { "id": "LIFESTYLE_GRID", "layout": "GRID", "slides": [{"role": "cover", "format": "[imperative verb phrase]\\n• [3–5 word action]\\n• [3–5 word action]\\n• [3–5 word action]", "word_count": "15–25 words total"}, {"role": "detail_slides", "format": "Each bullet expanded into its own grid slide"}, {"role": "last_cta", "format": "Save and like if this hit. tryforge.app"}] },
        "DAY_ROUTINE": { "id": "DAY_ROUTINE", "layout": "SINGLE", "slides": [{"role": "hook", "format": "The [topic] that helped me [specific result]"}, {"role": "day", "format": "Day [N]: [Focus area]\\n\\n-[specific tip 1]\\n-[specific tip 2]\\n-[specific tip 3]", "word_count": "20–35 words"}, {"role": "bonus_cta", "format": "Bonus tip:\n[Genuine tip]. FORGE gives you the full plan."}] }
      }
    },
    "script_generation_rules": {
      "topic_pillars": {
        "fitness": { "subtopics": ["splits", "workout_programs", "exercises_by_muscle", "gym_mistakes", "progressive_overload", "recovery"], "tone_mode": "blunt_peer", "primary_structure": "RATING", "background_mood": "dark_gym", "photo_subject": "physique_shot" },
        "nutrition": { "subtopics": ["protein_sources", "meal_timing", "bulking_foods", "cutting_foods", "supplements", "hydration"], "tone_mode": "blunt_peer", "primary_structure": "RATING", "background_mood": "cool_product", "photo_subject": "product_flat_lay" },
        "grooming": { "subtopics": ["skincare_routine", "hair_routine", "teeth_whitening", "lip_care", "body_care", "fragrance"], "tone_mode": "utility_straight", "primary_structure": "QUESTION_HOOK", "background_mood": "cool_product", "photo_subject": "face_close_up" },
        "transformation": { "subtopics": ["30_day_arc", "morning_routines", "discipline_habits", "confidence", "style", "mindset"], "tone_mode": "aspirational_guide", "primary_structure": "LIFESTYLE_GRID", "background_mood": "warm_aspirational", "photo_subject": "lifestyle_candid" }
      },
      "slide_count_rules": { "minimum": 5, "maximum": 8, "optimal": 6 },
      "forge_mention_rules": {
        "placement": "last_slide_only",
        "approved_cta_phrases": ["Get your plan at tryforge.app", "FORGE builds your plan in minutes — sign up now", "Workout, nutrition, grooming. One plan. tryforge.app", "Already live. Try it free — tryforge.app"]
      }
    },
    "visual_query_system": {
      "query_templates_by_mood": {
        "dark_gym": ["dark gym aesthetic moody", "gym locker room low light", "weight room dark photography", "dumbbell rack dark aesthetic"],
        "physique_shot": ["mirror selfie dark gym", "physique check moody lighting", "shirtless back flex dark"],
        "moody_personal": ["outdoor night dark moody", "snowstorm night dark aesthetic", "dark outdoor portrait"],
        "warm_aspirational": ["dark bedroom ambient light", "moody bedroom aesthetic night", "LED bedroom dark vibe"],
        "cool_product": ["skincare products flat lay dark", "grooming products dark background", "supplements dark aesthetic"],
        "cinematic_bw": ["dark moody portrait cinematic", "black white portrait moody", "dark aesthetic portrait cinematic"]
      }
    },
    "anti_patterns": {
      "copy_never_do": ["Using exclamation marks", "Using emojis in slides", "Saying 'coming soon', 'launching soon'", "Pitching FORGE before the last slide", "Generic motivational phrases", "Hedging language", "Overclaiming"],
      "visual_never_do": ["Bright white or clean studio backgrounds", "Stock photo people", "Inconsistent tonal palette", "More than 40 words per slide"],
      "structural_never_do": ["FORGE CTA on slide 1 or 2", "Same background photo across slides", "Slide count above 8"]
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // SCRIPT GENERATION ENGINE
  // ═══════════════════════════════════════════════════════════════════════════
  const ScriptEngine = {
    // Map topic to pillar
    mapTopicToPillar(topic) {
      const t = topic.toLowerCase();
      const pillars = FORGE_INTELLIGENCE.script_generation_rules.topic_pillars;
      for (const [pillar, data] of Object.entries(pillars)) {
        if (data.subtopics.some(st => t.includes(st.replace('_', ' ')) || t.includes(st.split('_')[0]))) {
          return pillar;
        }
      }
      // Fallback detection
      if (t.includes('protein') || t.includes('gym') || t.includes('workout') || t.includes('split') || t.includes('lift')) return 'fitness';
      if (t.includes('food') || t.includes('meal') || t.includes('eat') || t.includes('calorie') || t.includes('diet')) return 'nutrition';
      if (t.includes('skin') || t.includes('groom') || t.includes('hair') || t.includes('face') || t.includes('wash')) return 'grooming';
      if (t.includes('routine') || t.includes('habit') || t.includes('morning') || t.includes('discipline') || t.includes('transform')) return 'transformation';
      return 'fitness'; // default
    },

    // Get rules for a pillar
    getPillarRules(pillar) {
      return FORGE_INTELLIGENCE.script_generation_rules.topic_pillars[pillar] || FORGE_INTELLIGENCE.script_generation_rules.topic_pillars.fitness;
    },

    // Determine audience segment from pillar
    getAudienceSegment(pillar) {
      const segmentMap = {
        'fitness': 'gym_cynic',
        'nutrition': 'gym_cynic',
        'grooming': 'glow_up_focused',
        'transformation': 'life_upgrader'
      };
      return segmentMap[pillar] || 'gym_cynic';
    },

    // Get hook type for segment
    getHookType(segment) {
      return FORGE_INTELLIGENCE.target_audience.segments[segment]?.hook_type || 'Rating/ranking';
    },

    // Generate CTA based on tone
    getLastSlideCTA(toneMode) {
      const ctas = {
        blunt_peer: "Bonus tip: Track everything. FORGE builds your full plan — workout, nutrition, grooming. One plan. tryforge.app",
        aspirational_guide: "FORGE gives you the full 30-day plan. Workout, nutrition, grooming. One plan. tryforge.app",
        utility_straight: "Get your full plan at tryforge.app",
        educational_practical: "FORGE builds your plan around your goals. Already live — tryforge.app"
      };
      return ctas[toneMode] || ctas.blunt_peer;
    },

    // Generate visual query for a slide
    generateVisualQuery(slideRole, backgroundMood, topic) {
      const templates = FORGE_INTELLIGENCE.visual_query_system.query_templates_by_mood[backgroundMood] ||
                       FORGE_INTELLIGENCE.visual_query_system.query_templates_by_mood.dark_gym;
      const baseQuery = templates[Math.floor(Math.random() * templates.length)];

      // Add topic-specific modifier
      const topicModifiers = {
        fitness: ['physique', 'gym', 'workout', 'strength'],
        nutrition: ['meal prep', 'protein', 'food', 'nutrition'],
        grooming: ['clear skin', 'grooming', 'skincare', 'face'],
        transformation: ['lifestyle', 'routine', 'discipline', 'morning']
      };
      const pillar = this.mapTopicToPillar(topic);
      const modifiers = topicModifiers[pillar] || ['aesthetic'];
      const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];

      return `${baseQuery} ${modifier}`;
    },

    // Validate script against anti-patterns
    validateScript(script) {
      const violations = [];
      const antiPatterns = FORGE_INTELLIGENCE.anti_patterns;

      // Copy checks
      const copyForbiddenPatterns = [
        { pattern: /!/g, message: "Exclamation marks not allowed" },
        { pattern: /coming soon/i, message: "'Coming soon' language not allowed" },
        { pattern: /launching soon/i, message: "'Launching soon' language not allowed" },
        { pattern: /beta dropping/i, message: "'Beta dropping' language not allowed" },
        { pattern: /opens soon/i, message: "'Opens soon' language not allowed" },
        { pattern: /believe in yourself/i, message: "Generic motivational phrase not allowed" },
        { pattern: /you got this/i, message: "Generic motivational phrase not allowed" },
        { pattern: /results may vary/i, message: "Hedging language not allowed" },
        { pattern: /this will change your life/i, message: "Overclaiming not allowed" },
        { pattern: /the only .* you need/i, message: "Overclaiming not allowed" }
      ];

      script.slides.forEach((slide, idx) => {
        const text = (slide.s || '') + ' ' + (slide.b || '');

        // Check forbidden patterns
        copyForbiddenPatterns.forEach(({ pattern, message }) => {
          if (pattern.test(text)) {
            violations.push({ slide: idx + 1, type: 'copy', message });
          }
        });

        // Word count check
        const wordCount = text.trim().split(/\s+/).filter(w => w.length > 0).length;
        if (wordCount > 40) {
          violations.push({ slide: idx + 1, type: 'visual', message: `Word count (${wordCount}) exceeds 40 words` });
        }

        // FORGE mention check (only on last slide)
        if (idx < script.slides.length - 1) {
          if (/forge|tryforge/i.test(text)) {
            violations.push({ slide: idx + 1, type: 'structural', message: "FORGE mention before last slide" });
          }
        }
      });

      // Slide count check
      if (script.slides.length > 8) {
        violations.push({ slide: 'all', type: 'structural', message: "Slide count exceeds 8" });
      }

      return { valid: violations.length === 0, violations };
    },

    // Auto-fix violations where possible
    autoFix(script) {
      const fixed = JSON.parse(JSON.stringify(script));

      fixed.slides.forEach((slide, idx) => {
        if (slide.s) slide.s = slide.s.replace(/!/g, '.');
        if (slide.b) slide.b = slide.b.replace(/!/g, '.');

        // Truncate long body text
        if (slide.b) {
          const words = slide.b.trim().split(/\s+/);
          if (words.length > 40) {
            slide.b = words.slice(0, 38).join(' ') + '...';
          }
        }

        // Remove FORGE mentions from non-last slides
        if (idx < fixed.slides.length - 1) {
          if (slide.s) slide.s = slide.s.replace(/forge|tryforge/gi, 'this');
          if (slide.b) slide.b = slide.b.replace(/forge|tryforge/gi, 'this');
        }
      });

      return fixed;
    },

    // Generate complete script
    generateScript(topic, platform, audienceSegment, structureType) {
      const pillar = this.mapTopicToPillar(topic);
      const rules = this.getPillarRules(pillar);
      const tone = rules.tone_mode;
      const structure = structureType || rules.primary_structure;
      const mood = rules.background_mood;
      const segment = audienceSegment || this.getAudienceSegment(pillar);

      // Build slides based on structure
      const slides = this.buildSlides(structure, topic, tone, mood, segment);

      const script = {
        id: `GEN-${pillar.toUpperCase()}-${Date.now()}`,
        title: `${topic} — ${structure}`,
        format: platform === 'instagram' ? '4:5' : '9:16',
        platform: platform,
        tone: tone,
        audience_segment: segment,
        structure: structure,
        background_mood: mood,
        slides: slides
      };

      // Validate and auto-fix
      const validation = this.validateScript(script);
      if (!validation.valid) {
        const fixed = this.autoFix(script);
        fixed.validated = true;
        fixed.violations = validation.violations;
        return fixed;
      }

      script.validated = true;
      script.violations = [];
      return script;
    },

    // Build slides for a specific structure
    buildSlides(structure, topic, tone, mood, segment) {
      const slides = [];
      const hookType = this.getHookType(segment);
      const cta = this.getLastSlideCTA(tone);

      switch (structure) {
        case 'RATING':
          slides.push(
            { role: 'hook', layout: 'SINGLE', s: `Ranking ${topic} I've actually tried`, b: null, visual_query: this.generateVisualQuery('hook', mood, topic), background_mood: mood },
            { role: 'item', layout: 'SINGLE', s: 'Option 1 — 6/10', b: 'Average choice.\n\nWorks for some people, but there are better options out there.', visual_query: this.generateVisualQuery('item', mood, topic), background_mood: mood },
            { role: 'item', layout: 'SINGLE', s: 'Option 2 — 8/10', b: 'Actually works.\n\nThis is what most people should be doing. Simple and effective.', visual_query: this.generateVisualQuery('item', mood, topic), background_mood: mood },
            { role: 'item', layout: 'SINGLE', s: 'Option 3 — 4/10', b: 'Skip this one.\n\nUnless you have specific needs, this is a waste of time.', visual_query: this.generateVisualQuery('item', mood, topic), background_mood: mood },
            { role: 'bonus_cta', layout: 'LAST_BONUS', s: 'Bonus tip:', b: cta, visual_query: this.generateVisualQuery('bonus_cta', 'cinematic_bw', topic), background_mood: 'cinematic_bw' }
          );
          break;

        case 'QUESTION_HOOK':
          slides.push(
            { role: 'topic_intro', layout: 'SINGLE', s: `5 things that will actually ${topic}`, b: 'Part 1', visual_query: this.generateVisualQuery('topic_intro', mood, topic), background_mood: mood },
            { role: 'question', layout: 'QUESTION_HOOK', s: `1. ${topic}?`, b: null, visual_query: this.generateVisualQuery('question', mood, topic), background_mood: mood },
            { role: 'answer', layout: 'SINGLE', s: 'Do this daily', b: 'Consistency beats intensity. Small daily actions compound.', visual_query: this.generateVisualQuery('answer', mood, topic), background_mood: mood },
            { role: 'question', layout: 'QUESTION_HOOK', s: `2. Better results?`, b: null, visual_query: this.generateVisualQuery('question', mood, topic), background_mood: mood },
            { role: 'answer', layout: 'SINGLE', s: 'Track everything', b: 'What gets measured gets managed. Data shows you the truth.', visual_query: this.generateVisualQuery('answer', mood, topic), background_mood: mood },
            { role: 'last_cta', layout: 'LAST_FOLLOW', s: 'Follow for more', b: cta, visual_query: this.generateVisualQuery('last_cta', 'cinematic_bw', topic), background_mood: 'cinematic_bw' }
          );
          break;

        case 'LIFESTYLE_GRID':
          slides.push(
            { role: 'cover', layout: 'GRID', s: `fix your ${topic}`, b: '• consistent schedule\n• no snoozing\n• move immediately', visual_query: this.generateVisualQuery('cover', mood, topic), background_mood: mood },
            { role: 'detail', layout: 'SINGLE', s: 'consistent schedule', b: 'Your body craves rhythm. Same time, every day. Weekends included.', visual_query: this.generateVisualQuery('detail', mood, topic), background_mood: mood },
            { role: 'detail', layout: 'SINGLE', s: 'no snoozing', b: 'The snooze button is a trap. One alarm. Get up. No negotiation.', visual_query: this.generateVisualQuery('detail', mood, topic), background_mood: mood },
            { role: 'detail', layout: 'SINGLE', s: 'move immediately', b: 'Ten minutes of movement changes your whole day. Start before your mind objects.', visual_query: this.generateVisualQuery('detail', mood, topic), background_mood: mood },
            { role: 'last_cta', layout: 'LAST_FOLLOW', s: 'Save this if it hit', b: cta, visual_query: this.generateVisualQuery('last_cta', 'cinematic_bw', topic), background_mood: 'cinematic_bw' }
          );
          break;

        case 'DAY_ROUTINE':
          slides.push(
            { role: 'hook', layout: 'SINGLE', s: `The ${topic} that actually works`, b: null, visual_query: this.generateVisualQuery('hook', mood, topic), background_mood: mood },
            { role: 'day', layout: 'SINGLE', s: 'Day 1-7: Foundation', b: '- Start with the basics\n- Do not skip\n- Build the habit first', visual_query: this.generateVisualQuery('day', mood, topic), background_mood: mood },
            { role: 'day', layout: 'SINGLE', s: 'Day 8-14: Progress', b: '- Add one new element\n- Track your results\n- Adjust as needed', visual_query: this.generateVisualQuery('day', mood, topic), background_mood: mood },
            { role: 'day', layout: 'SINGLE', s: 'Day 15-21: Lock it in', b: '- This is now normal\n- Increase intensity\n- Results start showing', visual_query: this.generateVisualQuery('day', mood, topic), background_mood: mood },
            { role: 'bonus_cta', layout: 'LAST_BONUS', s: 'Bonus tip:', b: cta, visual_query: this.generateVisualQuery('bonus_cta', 'cinematic_bw', topic), background_mood: 'cinematic_bw' }
          );
          break;

        default:
          // Default to RATING structure
          return this.buildSlides('RATING', topic, tone, mood, segment);
      }

      return slides;
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // GENERATED SCRIPT LIBRARY
  // ═══════════════════════════════════════════════════════════════════════════
  let generatedScripts = [];
  let activeScriptIndex = -1;

  // ─── DOM HELPERS ────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ─── INIT ───────────────────────────────────────────────
  function init() {
    _bindStep1();
    _bindStep2();
    _bindStep3();
    _bindStep4();
    _bindNav();
    _bindReset();
    _bindScriptGenerator();
    _updateStepIndicators();
    _updateScheduleSummary();
    _renderHookCategories();
    _renderHookList();
  }

  // ─── STEP NAVIGATION ────────────────────────────────────
  function _bindNav() {
    $('btnNext').addEventListener('click', () => {
      if (state.currentStep === 4) {
        _exportBatch();
        return;
      }
      if (state.currentStep === 2) _generateSlides();
      if (state.currentStep === 3) { _saveCurrentSlide(); _renderExportGrid(); }
      goToStep(state.currentStep + 1);
    });
    $('btnBack').addEventListener('click', () => {
      if (state.currentStep > 1) goToStep(state.currentStep - 1);
    });
  }

  function goToStep(n) {
    state.currentStep = n;
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    $('step' + n).classList.add('active');
    $('btnBack').disabled = n === 1;
    $('btnNext').textContent = n === 4 ? '🚀 Export All' : 'Next →';
    if (n === 3) _renderAssemble();
    _updateStepIndicators();
  }

  function _updateStepIndicators() {
    document.querySelectorAll('.step-dot').forEach(dot => {
      const s = parseInt(dot.dataset.step);
      dot.className = 'step-dot' + (s === state.currentStep ? ' active' : s < state.currentStep ? ' done' : '');
    });
  }

  // ─── STEP 1: MISSION ────────────────────────────────────
  function _bindStep1() {
    document.querySelectorAll('.platform-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.platform-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        state.platform = card.dataset.platform;
        _updateScheduleSummary();
      });
    });

    $('slidesPerDay').addEventListener('input', e => { state.slidesPerDay = parseInt(e.target.value) || 1; _updateScheduleSummary(); });
    $('numDays').addEventListener('input', e => { state.numDays = parseInt(e.target.value) || 1; _updateScheduleSummary(); });
    $('slidesPerPost').addEventListener('change', e => { state.slidesPerPost = parseInt(e.target.value); _updateScheduleSummary(); });
  }

  function _updateScheduleSummary() {
    const total = state.slidesPerDay * state.numDays;
    $('totalSlideshows').textContent = total;
    $('totalSlides').textContent = total * state.slidesPerPost;
    $('aspectLabel').textContent = RATIOS[state.platform].label;
    $('neededCount').textContent = total;
  }

  // ─── SCRIPT GENERATOR BINDING ───────────────────────────
  function _bindScriptGenerator() {
    $('btnGenerateScript').addEventListener('click', () => {
      const topic = $('genTopic').value.trim();
      const platform = $('genPlatform').value;
      const audience = $('genAudience').value;
      const structure = $('genStructure').value;

      if (!topic) { alert('Enter a topic to generate a script'); return; }

      $('genStatus').textContent = 'Generating...';
      $('genValidation').style.display = 'none';

      // Generate script
      const script = ScriptEngine.generateScript(topic, platform, audience || null, structure || null);

      // Store in generated scripts library
      generatedScripts.push(script);
      activeScriptIndex = generatedScripts.length - 1;
      state.activeScript = script;

      // Set as active platform
      state.platform = platform;
      document.querySelectorAll('.platform-card').forEach(c => c.classList.toggle('selected', c.dataset.platform === platform));

      // Show validation results
      const validation = ScriptEngine.validateScript(script);
      $('genValidation').style.display = 'block';
      if (validation.valid) {
        $('genValidationContent').innerHTML = '<span style="color:var(--accent)">All checks passed. Script is ready.</span>';
      } else {
        $('genValidationContent').innerHTML = validation.violations.map(v =>
          `<div style="color:#FF6B6B;">Slide ${v.slide} [${v.type}]: ${v.message}</div>`
        ).join('');
      }

      // Render preview cards
      _renderGeneratedScriptCards();
      $('genStatus').textContent = 'Script generated.';
    });

    // Sync main platform selector with generator platform
    document.querySelectorAll('.platform-card').forEach(card => {
      card.addEventListener('click', () => {
        $('genPlatform').value = card.dataset.platform;
      });
    });
    $('genPlatform').addEventListener('change', e => {
      state.platform = e.target.value;
      document.querySelectorAll('.platform-card').forEach(c => c.classList.toggle('selected', c.dataset.platform === e.target.value));
      _updateScheduleSummary();
    });
  }

  function _renderGeneratedScriptCards() {
    const container = $('genScriptPreview');
    const cards = $('genScriptCards');
    container.style.display = 'block';
    cards.innerHTML = '';

    generatedScripts.forEach((script, idx) => {
      const card = document.createElement('div');
      card.style.cssText = 'padding:12px 14px;background:var(--elevated);border:1px solid var(--border);border-radius:8px;cursor:pointer;transition:all .15s;';

      const toneLabel = FORGE_INTELLIGENCE.copy_system.tone_modes[script.tone]?.label || script.tone;
      const segmentLabel = FORGE_INTELLIGENCE.target_audience.segments[script.audience_segment]?.label || script.audience_segment;

      const hookType = FORGE_INTELLIGENCE.target_audience.segments[script.audience_segment]?.hook_type || '';
      const emotionalTrigger = FORGE_INTELLIGENCE.copy_system.tone_modes[script.tone]?.label || script.tone;
      card.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span style="font-size:10px;background:var(--accent);color:var(--text-on-lime);padding:2px 8px;border-radius:10px;font-weight:700;">${script.structure}</span>
          <span style="font-size:10px;background:var(--border);color:var(--text-secondary);padding:2px 8px;border-radius:10px;font-weight:700;">${toneLabel}</span>
          <span style="font-size:10px;background:var(--border);color:var(--text-secondary);padding:2px 8px;border-radius:10px;font-weight:700;">${segmentLabel}</span>
        </div>
        <div style="font-size:14px;font-weight:700;color:var(--text-primary);margin-bottom:4px;">${script.title}</div>
        <div style="font-size:11px;color:var(--text-secondary);margin-bottom:2px;">${script.slides.length} slides · ${script.platform.toUpperCase()}</div>
        <div style="font-size:10px;color:var(--text-tertiary);">Emotional trigger: ${emotionalTrigger} · Hook type: ${hookType.split(' —')[0]}</div>
      `;

      card.addEventListener('click', () => {
        activeScriptIndex = idx;
        state.activeScript = script;
        _activateGeneratedScript(script);
      });

      // Highlight active
      if (idx === activeScriptIndex) {
        card.style.borderColor = 'var(--accent)';
      }

      cards.appendChild(card);
    });
  }

  function _activateGeneratedScript(script) {
    // Convert script slides to state slides
    state.slides = script.slides.map((slide, i) => ({
      id: i,
      text: _getSlideDisplayText(slide),
      s: slide.s,
      b: slide.b,
      role: slide.role,
      layout: slide.layout,
      visual_query: slide.visual_query,
      background_mood: slide.background_mood,
      bgDataUrl: null,
      textX: null,
      textY: null,
      textPos: i === 0 ? 'top' : i === script.slides.length - 1 ? 'bottom' : 'center',
      slideshowIndex: 0,
      slideInSlideshow: i
    }));
    state.currentSlideIndex = 0;
    state.platform = script.platform;

    // Update UI
    _renderGeneratedScriptCards();
    alert(`Script "${script.title}" activated with ${script.slides.length} slides. Go to Step 3 to assemble.`);
  }

  // ─── STEP 2: QUERY ──────────────────────────────────────
  function _renderHookCategories() {
    const container = $('hookCategories');
    container.innerHTML = '';
    // "All" button
    const allBtn = document.createElement('button');
    allBtn.className = 'hook-cat-btn' + (state.activeCatFilter === null ? ' active' : '');
    allBtn.textContent = 'All';
    allBtn.addEventListener('click', () => { state.activeCatFilter = null; _renderHookCategories(); _renderHookList(); });
    container.appendChild(allBtn);

    Object.entries(CAT_LABELS).forEach(([cat, label]) => {
      const btn = document.createElement('button');
      btn.className = 'hook-cat-btn' + (state.activeCatFilter === cat ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => { state.activeCatFilter = cat; _renderHookCategories(); _renderHookList(); });
      container.appendChild(btn);
    });
  }

  function _renderHookList() {
    const container = $('hookList');
    container.innerHTML = '';
    const filtered = state.activeCatFilter ? hooks.filter(h => h.cat === state.activeCatFilter) : hooks;

    filtered.forEach((hook, i) => {
      const idx = hooks.indexOf(hook);
      const div = document.createElement('div');
      div.className = 'hook-item' + (state.selectedHooks.has(idx) ? ' selected' : '');
      div.innerHTML = `<div class="check"></div><div class="hook-text">${hook.text}</div><div class="hook-cat-tag">${CAT_LABELS[hook.cat]}</div>`;
      div.addEventListener('click', () => {
        if (state.selectedHooks.has(idx)) state.selectedHooks.delete(idx);
        else state.selectedHooks.add(idx);
        _renderHookList();
        _updateHookCounter();
      });
      container.appendChild(div);
    });
    _updateHookCounter();
  }

  function _updateHookCounter() {
    $('selectedCount').textContent = state.selectedHooks.size;
  }

  function _bindStep2() {
    $('btnAddCustom').addEventListener('click', () => {
      const raw = $('customHooks').value.trim();
      if (!raw) return;
      const lines = raw.split('\n').filter(l => l.trim());
      lines.forEach(line => {
        hooks.push({ cat: 'custom', text: line.trim() });
      });
      localStorage.setItem('forge_hooks', JSON.stringify(hooks));
      $('customHooks').value = '';
      _renderHookList();
    });

    // Also render visual queries when entering step 2 if we have an active generated script
    const step2Observer = new MutationObserver(() => {
      if (state.currentStep === 2 && state.activeScript) {
        _renderVisualQueries();
      }
    });
    step2Observer.observe($('step2'), { attributes: true, attributeFilter: ['class'] });
  }

  function _renderVisualQueries() {
    const panel = $('visualQueryPanel');
    const list = $('visualQueryList');

    if (!state.activeScript || !state.slides.length) {
      panel.style.display = 'none';
      return;
    }

    panel.style.display = 'block';
    list.innerHTML = '';

    state.slides.forEach((slide, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 10px;background:var(--elevated);border:1px solid var(--border);border-radius:6px;';

      const roleBadge = document.createElement('span');
      roleBadge.textContent = slide.role || `Slide ${idx + 1}`;
      roleBadge.style.cssText = 'font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--text-tertiary);font-weight:700;min-width:80px;flex-shrink:0;';

      const moodBadge = document.createElement('span');
      moodBadge.textContent = slide.background_mood || 'dark';
      moodBadge.style.cssText = 'font-size:10px;background:var(--border);color:var(--text-secondary);padding:2px 8px;border-radius:10px;flex-shrink:0;';

      const chip = document.createElement('button');
      chip.textContent = slide.visual_query || 'dark moody aesthetic';
      chip.style.cssText = 'flex:1;background:var(--bg);border:1px solid var(--border);border-radius:6px;padding:6px 10px;color:var(--text-primary);font-size:12px;text-align:left;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      chip.title = 'Click to copy';

      chip.addEventListener('click', () => {
        navigator.clipboard.writeText(chip.textContent).then(() => {
          const original = chip.textContent;
          chip.textContent = 'Copied.';
          chip.style.borderColor = 'var(--accent)';
          setTimeout(() => { chip.textContent = original; chip.style.borderColor = ''; }, 1500);
        });
      });

      row.appendChild(roleBadge);
      row.appendChild(moodBadge);
      row.appendChild(chip);
      list.appendChild(row);
    });
  }

  // ─── GENERATE SLIDES FROM SELECTED HOOKS ─────────────────
  function _generateSlides() {
    const total = state.slidesPerDay * state.numDays;
    state.slides = [];

    const selectedIndices = [...state.selectedHooks];
    // If not enough hooks selected, cycle through what we have
    for (let i = 0; i < total; i++) {
      const hookIdx = selectedIndices.length > 0 ? selectedIndices[i % selectedIndices.length] : i % hooks.length;
      const hook = hooks[hookIdx] || hooks[i % hooks.length];

      // Generate sub-slides for this slideshow
      const subSlides = _expandHookToSlides(hook.text, state.slidesPerPost);
      subSlides.forEach((subSlide, si) => {
        state.slides.push({
          id: state.slides.length,
          text: subSlide.text || subSlide,
          role: subSlide.role || 'item',
          layout: subSlide.layout || 'SINGLE',
          s: subSlide.s || (typeof subSlide === 'string' ? subSlide : subSlide.text),
          b: subSlide.b || null,
          visual_query: subSlide.visual_query || null,
          background_mood: subSlide.background_mood || null,
          bgDataUrl: null,
          textX: null,   // null = use default position
          textY: null,
          textPos: si === 0 ? 'top' : si === subSlides.length - 1 ? 'bottom' : 'center',
          slideshowIndex: i,
          slideInSlideshow: si
        });
      });
    }
  }

  function _expandHookToSlides(hookText, count) {
    const slides = [];
    // Hook slide
    slides.push({ text: hookText.toUpperCase(), role: 'hook', layout: 'SINGLE', s: hookText.toUpperCase(), b: null });

    const contentCount = count - 2;
    // Generate contextual content slides based on the hook
    for (let i = 0; i < contentCount; i++) {
      const num = i + 1;
      const total = contentCount;
      let s, b = null;
      if (hookText.includes('ranked') || hookText.includes('top') || hookText.includes('#')) {
        s = `#${total - i}: edit this`;
        b = `Point ${num} of ${total}. Add your specific take here.`;
      } else if (hookText.includes('non-negotiable') || hookText.includes('green flag')) {
        s = `${num}. edit this`;
        b = `Point ${num} of ${total}. Add your specific take here.`;
      } else if (hookText.includes('before') || hookText.includes('used to')) {
        s = i < contentCount / 2 ? `Step ${num}: edit this` : `Result ${num}: edit this`;
        b = `Add your specific take here.`;
      } else {
        s = `Point ${num}: edit this`;
        b = `Add your specific take here.`;
      }
      slides.push({ text: b ? s + '\n\n' + b : s, role: 'item', layout: 'SINGLE', s, b });
    }

    // CTA
    slides.push({ text: 'Follow for more ↓', role: 'last_cta', layout: 'LAST_FOLLOW', s: 'Follow for more', b: 'tryforge.app' });
    return slides;
  }

  // ─── STEP 3: ASSEMBLE ──────────────────────────────────
  function _renderAssemble() {
    if (state.slides.length === 0) return;
    _renderSlideList();
    _renderBgGrid();
    _loadSlide(state.currentSlideIndex);
  }

  function _renderSlideList() {
    const container = $('slideList');
    container.innerHTML = '';
    state.slides.forEach((slide, i) => {
      const div = document.createElement('div');
      div.className = 'slide-thumb' + (i === state.currentSlideIndex ? ' active' : '');
      const previewStyle = slide.bgDataUrl ? `background-image:url(${slide.bgDataUrl})` : '';
      const displayText = _getSlideDisplayText(slide);
      const roleLabel = slide.role ? `[${slide.role}] ` : '';
      div.innerHTML = `<span class="thumb-num">${i + 1}</span><div class="thumb-preview" style="${previewStyle}"></div><span class="thumb-text">${roleLabel}${displayText.slice(0, 30)}</span>`;
      div.addEventListener('click', () => { _saveCurrentSlide(); state.currentSlideIndex = i; _loadSlide(i); _renderSlideList(); });
      container.appendChild(div);
    });
  }

  function _renderBgGrid() {
    const grid = $('bgGrid');
    grid.innerHTML = '';
    state.bgLibrary.forEach((bg, i) => {
      const div = document.createElement('div');
      div.className = 'bg-thumb';
      div.style.backgroundImage = `url(${bg.dataUrl})`;
      div.addEventListener('click', () => {
        const slide = state.slides[state.currentSlideIndex];
        if (slide) { slide.bgDataUrl = bg.dataUrl; _loadSlide(state.currentSlideIndex); }
      });
      grid.appendChild(div);
    });
  }

  function _loadSlide(index) {
    const slide = state.slides[index];
    if (!slide) return;

    const ratio = RATIOS[state.platform];
    const canvas = $('slideCanvas');

    // Set canvas dimensions (scaled to fit viewport)
    const maxH = window.innerHeight - 160;
    const maxW = (window.innerWidth - 540) * 0.6;
    const scale = Math.min(maxW / ratio.w, maxH / ratio.h, 1);
    const displayW = Math.round(ratio.w * scale);
    const displayH = Math.round(ratio.h * scale);

    canvas.style.width = displayW + 'px';
    canvas.style.height = displayH + 'px';
    canvas.dataset.realW = ratio.w;
    canvas.dataset.realH = ratio.h;
    canvas.dataset.scale = scale;

    // Background
    if (slide.bgDataUrl) {
      canvas.style.backgroundImage = `url(${slide.bgDataUrl})`;
    } else {
      canvas.style.backgroundImage = 'none';
      canvas.style.backgroundColor = 'var(--card)';
    }

    // Text
    const textEl = $('slideText');
    const displayText = _getSlideDisplayText(slide);
    textEl.textContent = displayText;
    $('textEditArea').value = displayText;

    // Update word counter
    const count = _wordCount(displayText);
    $('wordCounter').textContent = `${count} / 40 words`;
    $('wordCounter').style.color = count > 35 ? '#FF6B6B' : count > 30 ? '#FFB347' : 'var(--text-tertiary)';
    $('wordCountWarning').style.display = count > 35 ? 'block' : 'none';
    $('exclamationWarning').style.display = /!/.test(displayText) ? 'block' : 'none';

    // Position
    _positionText(slide, displayW, displayH);

    // Highlight active bg thumb
    document.querySelectorAll('.bg-thumb').forEach(t => t.classList.remove('active'));
  }

  function _positionText(slide, canvasW, canvasH) {
    const textEl = $('slideText');
    const pos = slide.textPos || 'center';

    // If user has dragged, use their position
    if (slide.textX !== null && slide.textY !== null) {
      textEl.style.left = slide.textX + 'px';
      textEl.style.top = slide.textY + 'px';
      textEl.style.transform = 'none';
      return;
    }

    // Default positions
    textEl.style.transform = 'translateX(-50%)';
    switch (pos) {
      case 'top':
        textEl.style.left = '50%';
        textEl.style.top = '12%';
        break;
      case 'center':
        textEl.style.left = '50%';
        textEl.style.top = '50%';
        textEl.style.transform = 'translate(-50%, -50%)';
        break;
      case 'bottom':
      default:
        textEl.style.left = '50%';
        textEl.style.top = '78%';
        break;
    }
  }

  function _saveCurrentSlide() {
    const slide = state.slides[state.currentSlideIndex];
    if (!slide) return;
    const val = $('textEditArea').value || $('slideText').textContent;
    slide.text = val;
    if (slide.role) {
      const parts = val.split('\n\n');
      slide.s = parts[0] || '';
      slide.b = parts[1] || null;
    }
  }

  function _bindStep3() {
    // Background upload
    const bgZone = $('bgUploadZone');
    const bgInput = $('bgFileInput');

    bgZone.addEventListener('click', () => bgInput.click());
    bgZone.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); bgZone.style.borderColor = 'var(--accent)'; });
    bgZone.addEventListener('dragleave', e => { e.stopPropagation(); bgZone.style.borderColor = ''; });
    bgZone.addEventListener('drop', e => {
      e.preventDefault(); e.stopPropagation();
      bgZone.style.borderColor = '';
      _handleBgFiles(e.dataTransfer.files);
    });
    bgInput.addEventListener('change', e => _handleBgFiles(e.target.files));

    // Text editing with word count and exclamation mark detection
    $('textEditArea').addEventListener('input', e => {
      const textEl = $('slideText');
      const val = e.target.value;
      textEl.textContent = val;
      state.slides[state.currentSlideIndex].text = val;

      // Update s and b from combined text
      const slide = state.slides[state.currentSlideIndex];
      if (slide.role) {
        const parts = val.split('\n\n');
        slide.s = parts[0] || '';
        slide.b = parts[1] || null;
      }

      // Word count
      const count = _wordCount(val);
      $('wordCounter').textContent = `${count} / 40 words`;
      $('wordCounter').style.color = count > 35 ? '#FF6B6B' : count > 30 ? '#FFB347' : 'var(--text-tertiary)';
      $('wordCountWarning').style.display = count > 35 ? 'block' : 'none';

      // Exclamation mark detection
      const hasExclamation = /!/.test(val);
      $('exclamationWarning').style.display = hasExclamation ? 'block' : 'none';
    });

    // Double-click to edit inline
    $('slideText').addEventListener('dblclick', e => {
      e.stopPropagation();
      const el = e.target;
      el.contentEditable = 'true';
      el.focus();
      // Select all text
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    });

    $('slideText').addEventListener('blur', e => {
      e.target.contentEditable = 'false';
      const text = e.target.textContent;
      const slide = state.slides[state.currentSlideIndex];
      slide.text = text;
      $('textEditArea').value = text;
      if (slide.role) {
        const parts = text.split('\n\n');
        slide.s = parts[0] || '';
        slide.b = parts[1] || null;
      }

      // Recount
      const count = _wordCount(text);
      $('wordCounter').textContent = `${count} / 40 words`;
      $('wordCounter').style.color = count > 35 ? '#FF6B6B' : count > 30 ? '#FFB347' : 'var(--text-tertiary)';
      $('wordCountWarning').style.display = count > 35 ? 'block' : 'none';
      $('exclamationWarning').style.display = /!/.test(text) ? 'block' : 'none';
    });

    // ─── DRAG TEXT (with stopPropagation) ──────────────────
    const textEl = $('slideText');

    textEl.addEventListener('mousedown', e => {
      e.stopPropagation(); // ← CRITICAL: prevents upload modal trigger
      if (textEl.contentEditable === 'true') return;
      state.isDragging = true;
      textEl.classList.add('dragging');
      const rect = textEl.getBoundingClientRect();
      state.dragOffset.x = e.clientX - rect.left;
      state.dragOffset.y = e.clientY - rect.top;
    });

    document.addEventListener('mousemove', e => {
      if (!state.isDragging) return;
      e.stopPropagation();
      const canvas = $('slideCanvas');
      const canvasRect = canvas.getBoundingClientRect();
      let x = e.clientX - canvasRect.left - state.dragOffset.x;
      let y = e.clientY - canvasRect.top - state.dragOffset.y;
      // Constrain within canvas
      x = Math.max(0, Math.min(x, canvasRect.width - textEl.offsetWidth));
      y = Math.max(0, Math.min(y, canvasRect.height - textEl.offsetHeight));
      textEl.style.left = x + 'px';
      textEl.style.top = y + 'px';
      textEl.style.transform = 'none';
      const slide = state.slides[state.currentSlideIndex];
      slide.textX = x;
      slide.textY = y;
    });

    document.addEventListener('mouseup', () => {
      if (state.isDragging) {
        state.isDragging = false;
        textEl.classList.remove('dragging');
      }
    });

    // Position buttons
    document.querySelectorAll('.pos-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pos-btn').forEach(b => { b.style.borderColor = ''; b.style.color = ''; });
        btn.style.borderColor = 'var(--accent)';
        btn.style.color = 'var(--accent)';
        const pos = btn.dataset.pos;
        const slide = state.slides[state.currentSlideIndex];
        slide.textPos = pos;
        slide.textX = null;
        slide.textY = null;
        const canvas = $('slideCanvas');
        _positionText(slide, canvas.offsetWidth, canvas.offsetHeight);
      });
    });

    // Add/Remove slide
    $('btnAddSlide').addEventListener('click', () => {
      _saveCurrentSlide();
      const newSlide = {
        id: state.slides.length,
        text: 'New slide — edit this',
        s: 'New slide — edit this',
        b: null,
        role: 'item',
        layout: 'SINGLE',
        visual_query: null,
        background_mood: null,
        bgDataUrl: null,
        textX: null, textY: null,
        textPos: 'center',
        slideshowIndex: state.slides[state.currentSlideIndex]?.slideshowIndex || 0,
        slideInSlideshow: 0
      };
      state.slides.splice(state.currentSlideIndex + 1, 0, newSlide);
      // Re-index
      state.slides.forEach((s, i) => s.id = i);
      state.currentSlideIndex++;
      _renderSlideList();
      _loadSlide(state.currentSlideIndex);
    });

    $('btnRemoveSlide').addEventListener('click', () => {
      if (state.slides.length <= 1) return;
      state.slides.splice(state.currentSlideIndex, 1);
      state.slides.forEach((s, i) => s.id = i);
      if (state.currentSlideIndex >= state.slides.length) state.currentSlideIndex = state.slides.length - 1;
      _renderSlideList();
      _loadSlide(state.currentSlideIndex);
    });

    // Randomize all backgrounds
    $('btnApplyAllBgs').addEventListener('click', () => {
      if (state.bgLibrary.length === 0) { alert('Upload background images first'); return; }
      state.slides.forEach(slide => {
        const bg = state.bgLibrary[Math.floor(Math.random() * state.bgLibrary.length)];
        slide.bgDataUrl = bg.dataUrl;
      });
      _loadSlide(state.currentSlideIndex);
      _renderSlideList();
    });

    // Duplicate slide
    $('btnDuplicateSlide').addEventListener('click', () => {
      _saveCurrentSlide();
      const src = state.slides[state.currentSlideIndex];
      const dup = { ...src, id: state.slides.length, textX: null, textY: null };
      state.slides.splice(state.currentSlideIndex + 1, 0, dup);
      state.slides.forEach((s, i) => s.id = i);
      state.currentSlideIndex++;
      _renderSlideList();
      _loadSlide(state.currentSlideIndex);
    });
  }

  function _handleBgFiles(fileList) {
    Array.from(fileList).filter(f => f.type.startsWith('image/')).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        state.bgLibrary.push({ id: state.bgLibrary.length, dataUrl: e.target.result });
        _renderBgGrid();
        // Auto-apply to current slide if it has no bg
        const slide = state.slides[state.currentSlideIndex];
        if (slide && !slide.bgDataUrl) {
          slide.bgDataUrl = e.target.result;
          _loadSlide(state.currentSlideIndex);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  // ─── STEP 4: EXPORT ────────────────────────────────────
  function _renderExportGrid() {
    _saveCurrentSlide();
    const grid = $('exportGrid');
    grid.innerHTML = '';

    state.slides.forEach((slide, i) => {
      const div = document.createElement('div');
      div.className = 'export-thumb';
      if (slide.bgDataUrl) div.style.backgroundImage = `url(${slide.bgDataUrl})`;
      else div.style.backgroundColor = 'var(--card)';
      const roleLabel = slide.role ? `[${slide.role}] ` : '';
      div.innerHTML = `<div class="thumb-label">${roleLabel}${i + 1}</div>`;
      grid.appendChild(div);
    });
  }

  function _bindStep4() {
    $('btnExportAll').addEventListener('click', () => _exportBatch());
    $('btnExportCurrent').addEventListener('click', () => _exportSingle(state.currentSlideIndex));
  }

  async function _exportSingle(index) {
    await document.fonts.ready; // ← FONT-LOCK: wait for Inter
    const slide = state.slides[index];
    if (!slide) return;

    const dataUrl = await _captureSlide(slide);
    const link = document.createElement('a');
    link.download = `forge_slide_${index + 1}.png`;
    link.href = dataUrl;
    link.click();
  }

  async function _exportBatch() {
    await document.fonts.ready; // ← FONT-LOCK: wait for Inter

    const total = state.slides.length;
    $('exportProgress').classList.remove('hidden');
    $('btnExportAll').disabled = true;

    const zip = new JSZip();
    const folder = zip.folder('forge_slides');

    for (let i = 0; i < total; i++) {
      const slide = state.slides[i];
      const dataUrl = await _captureSlide(slide);

      // Convert dataURL to blob for JSZip
      const blob = _dataUrlToBlob(dataUrl);
      folder.file(`slide_${String(i + 1).padStart(3, '0')}.png`, blob);

      const pct = Math.round(((i + 1) / total) * 100);
      $('progressFill').style.width = pct + '%';
      $('progressPct').textContent = pct + '%';
      $('progressDetail').textContent = `${i + 1} / ${total} slides`;

      // Yield to UI
      await new Promise(r => setTimeout(r, 10));
    }

    const content = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
    saveAs(content, `forge_batch_${Date.now()}.zip`);

    $('btnExportAll').disabled = false;
    setTimeout(() => $('exportProgress').classList.add('hidden'), 2000);
  }

  async function _captureSlide(slide) {
    const ratio = RATIOS[state.platform];

    // Build a temporary off-screen DOM node at full resolution
    const container = document.createElement('div');
    container.style.cssText = `
      width:${ratio.w}px; height:${ratio.h}px; position:fixed; left:-9999px; top:0;
      overflow:hidden; background-size:cover; background-position:center;
      background-color:#1A1A1A;
      ${slide.bgDataUrl ? `background-image:url(${slide.bgDataUrl})` : ''}
    `;

    const textDiv = document.createElement('div');
    // Handle s and b fields for proper line break rendering
    const displayText = _getSlideDisplayText(slide);
    // Replace \n with <br> for export rendering
    textDiv.innerHTML = displayText.replace(/\n/g, '<br>');
    textDiv.style.cssText = `
      position:absolute; max-width:50%; text-align:center;
      font-family:'Inter',sans-serif; font-weight:700; font-size:34px;
      color:#FFFFFF; line-height:1.25;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-kerning: normal;
      text-shadow:
        -1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000,
        0px -1.5px 0 #000, 0px 1.5px 0 #000, -1.5px 0px 0 #000, 1.5px 0px 0 #000;
    `;

    // Position text
    if (slide.textX !== null && slide.textY !== null) {
      // Scale from display coords to real coords
      const canvas = $('slideCanvas');
      const scale = parseFloat(canvas.dataset.scale) || 1;
      textDiv.style.left = (slide.textX / scale) + 'px';
      textDiv.style.top = (slide.textY / scale) + 'px';
    } else {
      const pos = slide.textPos || 'center';
      textDiv.style.transform = 'translateX(-50%)';
      switch (pos) {
        case 'top': textDiv.style.left = '50%'; textDiv.style.top = '12%'; break;
        case 'center': textDiv.style.left = '50%'; textDiv.style.top = '50%'; textDiv.style.transform = 'translate(-50%,-50%)'; break;
        case 'bottom': default: textDiv.style.left = '50%'; textDiv.style.top = '78%'; break;
      }
    }

    container.appendChild(textDiv);
    document.body.appendChild(container);

    // Wait for font + image
    await document.fonts.ready;
    if (slide.bgDataUrl) {
      await new Promise(resolve => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = slide.bgDataUrl;
      });
    }

    let dataUrl;
    try {
      dataUrl = await htmlToImage.toPng(container, {
        width: ratio.w,
        height: ratio.h,
        pixelRatio: 2,
        style: { transform: 'none' }
      });
    } catch (err) {
      console.error('Capture error:', err);
      dataUrl = '';
    }

    document.body.removeChild(container);
    return dataUrl;
  }

  function _dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mime = parts[0].match(/:(.*?);/)[1];
    const b64 = atob(parts[1]);
    const arr = new Uint8Array(b64.length);
    for (let i = 0; i < b64.length; i++) arr[i] = b64.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  // ─── RESET ──────────────────────────────────────────────
  function _bindReset() {
    $('btnReset').addEventListener('click', () => {
      if (!confirm('Reset everything? This clears all slides and selections.')) return;
      state.selectedHooks.clear();
      state.slides = [];
      state.bgLibrary = [];
      state.currentSlideIndex = 0;
      goToStep(1);
      _renderHookList();
    });
  }

  // ─── BOOT ───────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);

})();
