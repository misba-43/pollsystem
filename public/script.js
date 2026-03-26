// script.js

// Collect question and options, send to backend
async function createPoll() {
  const question = document.getElementById("question").value.trim();
  const options = Array.from(document.getElementsByClassName("option"))
                       .map(input => input.value.trim());

  // Validate inputs
  if (!question || options.some(opt => !opt)) {
    alert("Please enter a question and all options.");
    return;
  }

  const pollData = { question, options };

  try {
    const response = await fetch("/api/poll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pollData)
    });

    if (!response.ok) throw new Error("Network response was not OK");

    const result = await response.json();
    displayPoll(result);
  } catch (err) {
    console.error("Error creating poll:", err);
    alert("Failed to create poll. See console for details.");
  }
}

// Display the created poll
function displayPoll(poll) {
  const container = document.getElementById("pollContainer");
  container.innerHTML = ""; // clear previous poll

  const title = document.createElement("h3");
  title.textContent = poll.question;
  container.appendChild(title);

  const ul = document.createElement("ul");
  poll.options.forEach(opt => {
    const li = document.createElement("li");
    li.textContent = opt;
    ul.appendChild(li);
  });

  container.appendChild(ul);
}