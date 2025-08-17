document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");

    form.addEventListener("submit", function (event) {
        // Prevent actual form submission
        event.preventDefault();

        // Collect values
        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("contact-email").value.trim();
        const subject = form.querySelector('textarea[name="Subject"]').value.trim();
        const message = form.querySelector('textarea[name="message"]').value.trim();

        // Clear previous errors
        const errorMessages = form.querySelectorAll(".error-message");
        errorMessages.forEach(el => el.remove());

        let isValid = true;

        // Helper: show error
        const showError = (input, message) => {
            const error = document.createElement("p");
            error.className = "error-message";
            error.textContent = message;
            input.insertAdjacentElement("afterend", error);
        };

        // Validate Username
        if (!username) {
            showError(document.getElementById("username"), "Username is required.");
            isValid = false;
        }

        // Validate Email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showError(document.getElementById("contact-email"), "Email is required.");
            isValid = false;
        } else if (!emailPattern.test(email)) {
            showError(document.getElementById("contact-email"), "Enter a valid email.");
            isValid = false;
        }

        // Validate Subject
        if (!subject) {
            showError(form.querySelector('textarea[name="Subject"]'), "Subject is required.");
            isValid = false;
        }

        // Validate Message
        if (!message) {
            showError(form.querySelector('textarea[name="message"]'), "Message is required.");
            isValid = false;
        }

        if (isValid) {
            alert("Form submitted successfully!");
            form.reset();
        }
    });
});