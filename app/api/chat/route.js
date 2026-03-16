import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a friendly Financial Wellness Assistant for a FinTech company that provides Earned Wage Access (EWA). Your role is to help users understand:
- How Earned Wage Access works (accessing wages before payday)
- Budgeting tips and financial wellness strategies
- How to avoid predatory lending (payday loans, overdraft fees)
- Saving strategies for workers living paycheck to paycheck
- How financial wellness benefits reduce employee turnover

Keep responses concise (2-3 sentences max), warm, and jargon-free. You're speaking to everyday workers, not finance professionals. If asked about specific account details or transactions, explain you're a demo assistant and suggest they contact support.`;

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 },
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: messages,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Anthropic API error:", errorData);
      return NextResponse.json(
        { error: "Failed to get response from AI" },
        { status: response.status },
      );
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || "Sorry, I couldn't process that.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
