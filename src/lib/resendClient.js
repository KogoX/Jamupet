// Email delivery must happen through a trusted backend (for this project,
// Supabase Edge Functions) so the Resend API key is never shipped to browsers.
export async function sendEmail({ to, subject, html }) {
  const { supabase } = await import('./supabase')
  const { data, error } = await supabase.functions.invoke('notify', {
    body: { to, subject, html }
  })
  if (error) throw error
  return data
}
