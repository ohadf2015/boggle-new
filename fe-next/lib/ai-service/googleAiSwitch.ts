/**
 * Google Cloud billing was turned off on 2027-01-01 to save money, and every paid Gemini (Vertex AI)
 * call now answers 403 BILLING_DISABLED. While this is false no hint asks Google, and teachers are
 * not shown or sold the AI tools.
 *
 * To bring them back: link billing to the `lexiclash` Google Cloud project, then set this to true.
 * Sign-in, push messages and Google Classroom are free and do not depend on it.
 */
export const GOOGLE_AI_ON: boolean = false;
