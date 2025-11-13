async function addLanguage() {
  const code = document.getElementById("langCode").value;
  const msg = document.getElementById("langMessage");
  if (!code) return alert("Enter a language code.");

  const res = await fetch("/add_language", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({code})
  });
  const data = await res.json();
  if (res.ok) {
    msg.innerText = "✅ " + data.message;
  } else {
    msg.innerText = "⚠️ " + data.error;
  }
}
