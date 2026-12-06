export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Método não permitido" }) };
  }

  try {
    const { username, code } = JSON.parse(event.body || "{}");

    if (!username || !code) {
      return {
        statusCode: 400,
        body: JSON.stringify({ verified: false, error: "Informe nick e código" })
      };
    }

    // 1. Descobre o User ID pelo nick do Roblox
    const lookupRes = await fetch("https://users.roblox.com/v1/usernames/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usernames: [username.trim()],
        excludeBannedUsers: true
      })
    });

    const lookupData = await lookupRes.json();
    const user = lookupData?.data?.[0];

    if (!user) {
      return {
        statusCode: 200,
        body: JSON.stringify({ verified: false, reason: "Conta não encontrada no Roblox" })
      };
    }

    // 2. Lê o perfil público para pegar a bio (description)
    const profileRes = await fetch(`https://users.roblox.com/v1/users/${user.id}`);
    const profileData = await profileRes.json();

    const bio = profileData?.description || "";
    const verified = bio.includes(code.trim());

    return {
      statusCode: 200,
      body: JSON.stringify({
        verified,
        userId: user.id,
        username: user.name,
        displayName: user.displayName
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ verified: false, error: "Erro ao consultar a API do Roblox" })
    };
  }
}