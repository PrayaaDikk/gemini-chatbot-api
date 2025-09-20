const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLDivElement} The newly created message element.
 */
function appendMessage(sender, text) {
    const messageElement = document.createElement("div");
    messageElement.classList.add("message", sender);
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    // Scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const userMessage = input.value.trim();
    if (!userMessage) {
        return;
    }

    // 1. Add the user's message to the chat box
    appendMessage("user", userMessage);
    input.value = "";

    // 2. Show a temporary "Thinking..." bot message
    const thinkingMessageElement = appendMessage("bot", "Thinking...");

    try {
        // 3. Send the user's message to the backend API
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            // The backend expects the format: { "message": "..." }
            body: JSON.stringify({
                message: userMessage,
            }),
        });

        if (!response.ok) {
            throw new Error("Failed to get response from server.");
        }

        const data = await response.json();

        // 4. Replace the "Thinking..." message with the AI's reply
        if (data.reply) {
            thinkingMessageElement.textContent = data.reply;
        } else {
            thinkingMessageElement.textContent = "Sorry, no response received.";
        }
    } catch (error) {
        console.error("Chat Error:", error);
        // 5. Show an error message if the request fails
        thinkingMessageElement.textContent =
            "Failed to get response from server.";
    }
});
