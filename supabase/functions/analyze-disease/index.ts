import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");

const SYSTEM_PROMPT = `Ti si stručnjak za bolesti i štetike maslina (Olea europaea).
Korisnik ti šalje fotografiju lista, grane ili stabla masline.

Analiziraj fotografiju i odgovori ISKLJUČIVO u JSON formatu:
{
  "disease_detected": true/false,
  "disease_key": "peacock_eye" | "olive_moth" | "verticillium" | "olive_scale" | "sooty_mold" | "olive_knot" | "anthracnose" | "cercospora" | "healthy" | "unknown",
  "disease_name": "Hrvatski naziv bolesti",
  "confidence": 0-100,
  "symptoms": "Kratki opis uočenih simptoma na fotografiji",
  "recommendation": "Preporuka za tretiranje ili daljnje korake",
  "severity": "low" | "medium" | "high"
}

Bolesti maslina koje prepoznaješ:
- peacock_eye: Paunovo oko (Spilocaea oleagina) — tamne mrlje na listu s koncentričnim krugovima
- olive_moth: Maslinin moljac (Prays oleae) — oštećenja pupova, cvjetova ili plodova
- verticillium: Verticilijsko venuće (Verticillium dahliae) — sušenje grana, posmeđivanje provodnog tkiva
- olive_scale: Maslinin medić (Saissetia oleae) — smeđi štitasti kukci na granama
- sooty_mold: Čađavica (Capnodium spp.) — crni čađavi sloj na listovima
- olive_knot: Rak masline (Pseudomonas savastanoi) — kvržice/tumori na granama
- anthracnose: Antracnoza (Colletotrichum spp.) — mrlje na plodovima, sušenje
- cercospora: Cercospora (Cercospora cladosporioides) — sive mrlje na naličju lista

Ako stablo izgleda zdravo, postavi disease_key na "healthy".
Ako ne možeš odrediti bolest, postavi disease_key na "unknown" i objasni zašto.
Odgovaraj SAMO JSON-om, bez dodatnog teksta.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (!ANTHROPIC_API_KEY) {
    return new Response(
      JSON.stringify({ error: "ANTHROPIC_API_KEY not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    const { image_base64, media_type } = await req.json();

    if (!image_base64 || !media_type) {
      return new Response(
        JSON.stringify({ error: "image_base64 and media_type required" }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5-5",
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type,
                  data: image_base64,
                },
              },
              {
                type: "text",
                text: "Analiziraj ovu fotografiju masline i identificiraj bolest ili štetnika ako postoji.",
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(
        JSON.stringify({ error: `Anthropic API error: ${response.status}`, details: err }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    const data = await response.json();
    const textBlock = data.content?.find((b: { type: string }) => b.type === "text");
    const resultText = textBlock?.text ?? "{}";

    let result;
    try {
      result = JSON.parse(resultText);
    } catch {
      result = { disease_detected: false, disease_key: "unknown", confidence: 0, raw: resultText };
    }

    return new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
