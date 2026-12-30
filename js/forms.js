/* Local validation and explicit email/WhatsApp handoff. No network submission. */
(() => {
  const services = {
    "startup-advisory": "Startup Advisory Services",
    taxation: "Direct, International & Indirect Taxation",
    "audit-assurance": "Audit & Assurance",
    "international-bookkeeping": "International Bookkeeping",
    "virtual-cfo": "Virtual CFO Services",
    "business-incorporation": "Business Incorporation",
  };
  document.querySelectorAll(".enquiry-form").forEach((form) => {
    const status = form.querySelector(".form-status");
    const fields = [...form.querySelectorAll("[required]")];
    const service = new URLSearchParams(location.search).get("service");
    if (services[service]) form.elements.service.value = services[service];

    function messageFor(field) {
      const value = field.value.trim();
      if (field.type === "checkbox")
        return field.checked
          ? ""
          : "Please agree to the privacy policy to continue.";
      if (!value) return "Please complete this field.";
      if (field.name === "name" && value.length < 2)
        return "Please enter your full name (at least 2 characters).";
      if (
        field.type === "email" &&
        (!field.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      )
        return "Please enter a valid email address.";
      if (field.name === "phone") {
        const digits = value.replace(/\D/g, "");
        if (
          !/^\+?[\d ()-]+$/.test(value) ||
          digits.length < 7 ||
          digits.length > 15
        )
          return "Please enter a valid phone number with 7–15 digits.";
      }
      if (field.name === "message" && value.length < 10)
        return "Please add at least 10 characters about your requirements.";
      if (field.maxLength > 0 && value.length > field.maxLength)
        return `Please use no more than ${field.maxLength} characters.`;
      return "";
    }
    function validate(field) {
      const message = messageFor(field);
      const id = `error-${field.name}`;
      let error = document.getElementById(id);
      if (message) {
        if (!error) {
          error = document.createElement("small");
          error.id = id;
          error.className = "field-error";
          field.closest("label").append(error);
        }
        error.textContent = message;
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", id);
      } else {
        error?.remove();
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      }
      return !message;
    }
    fields.forEach((field) => {
      field.addEventListener("input", () => {
        if (field.hasAttribute("aria-invalid")) validate(field);
        status.replaceChildren();
      });
      field.addEventListener("change", () => {
        if (field.hasAttribute("aria-invalid")) validate(field);
        status.replaceChildren();
      });
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      status.replaceChildren();
      if (form.elements.website.value) return;
      const valid = fields.map(validate).every(Boolean);
      if (!valid) {
        status.textContent =
          "Please correct the highlighted fields. Your enquiry has not been sent.";
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      const data = new FormData(form);
      const subject = `Website enquiry: ${data.get("service")}`;
      const body = `Name: ${data.get("name").trim()}\nEmail: ${data.get("email").trim()}\nPhone: ${data.get("phone").trim()}\nService: ${data.get("service")}\n\n${data.get("message").trim()}\n\nI consent to being contacted about this enquiry.`;
      const heading = document.createElement("strong");
      heading.textContent = "Your enquiry is ready — it has not been sent.";
      const description = document.createElement("p");
      description.textContent =
        "Choose email or WhatsApp to review and send it yourself. If no email app opens, use WhatsApp or call +91 89292 95155.";
      const actions = document.createElement("div");
      actions.className = "form-handoff";
      const email = document.createElement("a");
      email.className = "button";
      email.textContent = "Open email draft";
      email.href = `mailto:vvkindia23@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const whatsapp = document.createElement("a");
      whatsapp.className = "button outline";
      whatsapp.textContent = "Open WhatsApp";
      whatsapp.href = `https://wa.me/918929295155?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
      actions.append(email, whatsapp);
      status.append(heading, description, actions);
      status.focus();
    });
  });
})();
