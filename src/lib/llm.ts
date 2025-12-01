import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface GenerateResponseOptions {
  systemPrompt: string
  userMessage: string
  conversationHistory?: { role: 'user' | 'assistant'; content: string }[]
  model?: string
  temperature?: number
}

export async function generateLLMResponse({
  systemPrompt,
  userMessage,
  conversationHistory = [],
  model = 'gpt-4o-mini',
  temperature = 0.7,
}: GenerateResponseOptions): Promise<string> {
  try {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: userMessage },
    ]

    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: 500,
    })

    return completion.choices[0]?.message?.content || 'I apologize, but I could not generate a response.'
  } catch (error) {
    console.error('LLM Error:', error)
    throw new Error('Failed to generate AI response')
  }
}
