export async function submitContactMessage(data: Record<string, FormDataEntryValue>) {
  const response = await fetch('/.netlify/functions/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error('The contact function did not accept the message.')
}
