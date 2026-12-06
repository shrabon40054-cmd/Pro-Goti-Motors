const bookingForm = document.getElementById("bookingForm");
const bookingParams = new URLSearchParams(location.search);
const requestedService = bookingParams.get("service");
const requestType = bookingParams.get("request");
if (requestType === "quote" || requestType === "booking") {
  bookingForm.elements.type.value = requestType === "quote" ? "Quote" : "Booking";
}
const serviceSelector = document.getElementById("serviceSelect");
const matchingService = Array.from(serviceSelector.options)
  .find(option => option.dataset.slug === requestedService);
if (matchingService) serviceSelector.value = matchingService.value;
bookingForm.querySelectorAll("button[type=submit]").forEach(button => {
  button.disabled = false;
});

async function sendWorkshopEmail(fields) {
  const response = await fetch("https://formsubmit.co/ajax/progoti2560@gmail.com", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      ...Object.fromEntries(fields),
      _subject: `Pro-Goti Motors – ${fields.get("type")} Request`,
      _template: "table"
    }),
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error("Email request failed");
  const result = await response.json();
  if (!/^(true)$/i.test(String(result.success)) || /activat/i.test(result.message || "")) {
    throw new Error("Email request was not accepted");
  }
}

bookingForm.addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  fields.set("rego", fields.get("rego").trim());
  const feedback = document.getElementById("emailFeedback");
  const sms = document.getElementById("sent");

  if (event.submitter?.value === "sms") {
    const message = [
      `Pro-Goti Motors – ${fields.get("type")} Request`,
      `Name: ${fields.get("name")}`,
      `Phone: ${fields.get("phone")}`,
      `Vehicle: ${fields.get("vehicle")}`,
      `Registration: ${fields.get("rego")}`,
      `Service: ${fields.get("service")}`,
      `Preferred date: ${fields.get("date") || "Flexible"}`,
      `Details: ${fields.get("details") || "Not provided"}`
    ].join("\n");
    document.getElementById("message").value = message;
    document.getElementById("smsLink").href = "sms:+61413513626?body=" + encodeURIComponent(message);
    sms.classList.add("show");
    return;
  }

  if (fields.get("_honey")) return;
  const emailButton = form.querySelector('button[value="email"]');
  emailButton.disabled = true;
  feedback.textContent = "Sending your request…";

  try {
    await sendWorkshopEmail(fields);
    feedback.textContent = "Request submitted. The workshop will contact you to confirm.";
    form.reset();
    sms.classList.remove("show");
  } catch {
    feedback.textContent = "Online sending is unavailable. You can prepare an SMS or call 0413 513 626.";
  } finally {
    emailButton.disabled = false;
  }
});
