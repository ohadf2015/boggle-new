import { AI_CATALOG_PATH, HOME_MARKDOWN_PATH, LLMS_TXT_PATH, SERVER_CARD_MEDIA_TYPE, SERVER_CARD_PATH } from '@/lib/mcp/siteInfo';

/**
 * Discovery links for AI agents (AgentReady AR-FIND-04, AR-READ-06), rendered in
 * every locale page's <head>: the AI catalog, llms.txt and the MCP server card.
 * Static tags, identical on server and client, so they never shift head hydration.
 */
export function AgentDiscoveryLinks() {
  return (
    <>
      <link rel="ai-catalog" href={AI_CATALOG_PATH} />
      <link rel="alternate" type="text/plain" href={LLMS_TXT_PATH} title="llms.txt" />
      <link rel="service-desc" type={SERVER_CARD_MEDIA_TYPE} href={SERVER_CARD_PATH} title="LexiClash MCP server" />
    </>
  );
}

/**
 * Markdown mirror of the English homepage (AR-READ-09). Rendered by the /en
 * homepage only; React hoists a <link> into <head>.
 */
export function HomeMarkdownAlternate() {
  return <link rel="alternate" type="text/markdown" href={HOME_MARKDOWN_PATH} title="LexiClash (Markdown)" />;
}
