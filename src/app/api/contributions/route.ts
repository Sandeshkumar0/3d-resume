export async function GET(req: Request) {
  const year = Number(new URL(req.url).searchParams.get("year"));
  if (
    !Number.isInteger(year) ||
    year < 2008 ||
    year > new Date().getUTCFullYear()
  )
    return new Response(null, { status: 400 });
  const missing = () => Response.json({ unavailable: true });
  const token = process.env.GITHUB_CONTRIBUTIONS_TOKEN;
  if (!token) return missing();
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `{user(login:"Sandeshkumar0"){contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${year}-12-31T23:59:59Z"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
      }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
    });
    const data = await response.json();
    if (!response.ok || data.errors) return missing();
    return Response.json(
      {
        days: data.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(
          (w: { contributionDays: unknown[] }) => w.contributionDays,
        ),
      },
      { headers: { "Cache-Control": "public,s-maxage=3600" } },
    );
  } catch {
    return missing();
  }
}
