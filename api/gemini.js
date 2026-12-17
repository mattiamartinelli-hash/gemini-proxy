export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { content, instructions, isFile } = req.body;
  const key = process.env.GEMINI_API_KEY;

  const parts = [];
  if (isFile) {
    const base64 = content.split(",")[1];
    parts.push({ inline_data: { mime_type: "application/pdf", data: base64 } });
  } else {
    parts.push({ text: content });
  }

  parts.push({ text: `Analizza il contenuto e restituisci SOLO JSON valido con schema:
{"pages":[{"blocks":[{"type":"heading_1","content":"...","font_family":"...","font_size":32,"color":"#111","position":{"x":5,"y":5,"w":90,"h":10}}]}],"theme":{"primary_color":"#1a1a2e","secondary_color":"#16213e","background":"#ffffff"}}
Regole:
- Tono formale/accademico → font serif (Playfair Display)
- Tono creativo/marketing → font sans-serif (Inter, Poppins)
- Tono tecnico → monospace (JetBrains Mono)
- h1=32px, h2=22px, paragrafo=14px
- Inserisci "image_slot" dove il contesto suggerisce una figura
- Position in percentuale (0-100)
- Istruzioni extra dell'utente: ${instructions || "nessuna"}` });

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: "application/json" }
      })
    }
  );
  const data = await response.json();
  res.json(data);
}   
