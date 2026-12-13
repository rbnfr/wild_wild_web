// Reads the emails the API sent, from Mailpit's HTTP API (docker/compose.yml).
const MAILPIT = process.env.MAILPIT_URL ?? "http://localhost:8025";

type Summary = { ID: string; Subject: string };

/** The link in the newest email to `to`, waiting for it to arrive. */
export async function linkFromLatestEmail(
  to: string,
  subject: string,
): Promise<string> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const search = await fetch(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`,
    ).then((response) => response.json() as Promise<{ messages: Summary[] }>);
    const message = search.messages.find((item) => item.Subject === subject);
    if (message) {
      const { Text } = await fetch(
        `${MAILPIT}/api/v1/message/${message.ID}`,
      ).then((response) => response.json() as Promise<{ Text: string }>);
      const link = Text.match(/https?:\/\/\S+#t=[A-Za-z0-9_-]{43}/)?.[0];
      if (link) return link;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No "${subject}" email for ${to}`);
}
