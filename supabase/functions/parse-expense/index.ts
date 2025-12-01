import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, categories, accounts } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const today = new Date().toISOString().split('T')[0];
    const categoryList = categories?.map((c: any) => c.name).join(", ") || "Food, Transport, Shopping, Bills, Entertainment";
    const accountList = accounts?.map((a: any) => a.name).join(", ") || "";

    const systemPrompt = `You are an expense parser. Extract expense details from natural language input.
Today's date is ${today}.

Available categories: ${categoryList}
${accountList ? `Available bank accounts: ${accountList}` : ""}

Return a JSON object with these fields:
- amount: number (required)
- description: string (what was purchased)
- category: string (best matching category from the list)
- account: string or null (best matching account from the list, if mentioned)
- date: string in YYYY-MM-DD format (interpret "yesterday", "today", "last week" etc relative to today)

Examples:
"800 petrol from HDFC yesterday" -> {"amount": 800, "description": "Petrol", "category": "Transport", "account": "HDFC", "date": "${new Date(Date.now() - 86400000).toISOString().split('T')[0]}"}
"bought coffee for 150" -> {"amount": 150, "description": "Coffee", "category": "Food", "account": null, "date": "${today}"}
"netflix subscription 199 last week" -> {"amount": 199, "description": "Netflix subscription", "category": "Entertainment", "account": null, "date": "${new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0]}"}

Only return valid JSON, no markdown or explanation.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log("AI response:", content);

    // Parse the JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse expense from input");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Parse expense error:", error);
    const message = error instanceof Error ? error.message : "Failed to parse expense";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
