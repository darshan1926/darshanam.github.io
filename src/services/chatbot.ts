import { answerFromKnowledge } from '../data/assistant-knowledge'

export async function getAssistantAnswer(message: string, schedulingConfigured: boolean) {
  let answer = answerFromKnowledge(message, schedulingConfigured)
  try {
    const response = await fetch('/.netlify/functions/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }), signal: AbortSignal.timeout(12000),
    })
    if (response.ok) {
      const body = await response.json() as { answer?: string }
      if (typeof body.answer === 'string' && body.answer.length > 0 && body.answer.length < 2600) answer = body.answer
    }
  } catch { /* The verified local knowledge base remains available without the optional function. */ }
  return answer
}
