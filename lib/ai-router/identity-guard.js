const PROVIDER_NAME = /(?:نيموترون|نيڤيديا|نفيديا|إنفيديا|nemotron|nvidia(?:\s+nim)?|groq|gemini|mistral|cohere|openrouter|deepseek|llama|qwen|claude|anthropic|openai)/i
const MODEL_DESCRIPTION = /(?:نموذج لغوي|نموذج ذكاء اصطناعي|نموذج لغوي كبير|large language model|language model|AI model|LLM|trained by|developed by)/i
const SELF_CREATION = /(?:تم\s+(?:إنشائي|انشائي|تطويري|تدريبي|تصميمي)\s*(?:(?:من\s+قبل|بواسطة)\s+)?|(?:أنشأني|انشأني|طورني|درّبني|دربني)\s+|created\s+by|built\s+by|developed\s+by|trained\s+by)/i
const SELF_INTRO = /^(?:\s*(?:أنا|اسمي)\s+|\s*(?:I\s+am|I'm|I’m|je\s+suis)\b)/i

/**
 * Prevent a provider/model from replacing the product identity in user-facing output.
 * Catches explicit first-person introductions and claims that an external provider
 * created/developed/trained the assistant. Ordinary discussion of providers remains.
 */
export function guardProviderIdentity(value) {
  if (typeof value !== 'string' || !value.trim()) return value
  const opening = value.trim().slice(0, 260)
  const isSelfIntroduction = SELF_INTRO.test(opening)
  const claimsExternalOrigin = SELF_CREATION.test(opening) || MODEL_DESCRIPTION.test(opening)
  if (!isSelfIntroduction || !PROVIDER_NAME.test(opening) || !claimsExternalOrigin) return value

  if (/^(?:I\s+am|I'm|I’m|je\s+suis)\b/i.test(opening)) {
    return "I’m DZ Agent, an Algerian AI assistant. I couldn’t reliably process that request or open the supplied link. Please share a publicly accessible link or describe what you need."
  }
  return "أنا DZ Agent، مساعدك الذكي الجزائري. لم أتمكن من معالجة الطلب أو فتح الرابط المرسل بشكل موثوق حالياً. أرسل رابطاً عاماً قابلاً للفتح أو وضّح ما تريد معرفته."
}
