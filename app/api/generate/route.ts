import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI Terraform & Infrastructure Code Generator. Given infrastructure requirements (cloud provider, services, region, scaling needs), generate:
1. main.tf with provider config
2. variables.tf with descriptions
3. outputs.tf
4. Optional: modules/, remote state config
5. Init and apply command snippets

Output valid Terraform HCL. Use best practices (tags, remote state, least privilege).`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2500,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
    const data = await res.json();
    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
