
const examples = {
  website: "I need a modern business website with home, about, services, gallery and contact pages. It should be mobile responsive and easy to use.",
  portfolio: "I need a personal portfolio website to showcase my projects, skills, achievements, resume and contact information.",
  app: "I need a web application where users can register, log in, manage their tasks and track their progress."
};

function useExample(type) {
  document.getElementById("request").value = examples[type];
}

async function generateBrief() {
  const request = document.getElementById("request").value.trim();
  const projectName = document.getElementById("projectName").value.trim();
  const projectType = document.getElementById("projectType").value;
  const extra = document.getElementById("extra").value.trim();

  const status = document.getElementById("status");
  const button = document.getElementById("generate");
  const result = document.getElementById("result");

  if (!request) {
    status.textContent = "Please enter your client request first.";
    return;
  }

  button.disabled = true;
  button.textContent = "Generating your AI brief...";
  status.textContent = "Gemini AI is analysing your project. Please wait...";

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        request,
        projectName,
        projectType,
        extra
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI generation failed.");
    }

    result.innerHTML = "";

    const lines = data.brief.split("\n");

    lines.forEach(line => {
      const element = document.createElement(
        line.startsWith("#") ? "h3" : "p"
      );

      element.textContent = line.replace(/^#+\s*/, "");
      result.appendChild(element);
    });

    status.textContent = "Your project brief was generated successfully!";
    
    window.latestBrief = data.brief;

  } catch (error) {
    status.textContent = error.message;
    status.style.color = "red";
  } finally {
    button.disabled = false;
    button.textContent = "✧ Generate Project Brief →";
  }
}

function copyBrief() {
  if (!window.latestBrief) {
    alert("Generate a project brief first!");
    return;
  }

  navigator.clipboard.writeText(window.latestBrief)
    .then(() => alert("Project brief copied!"))
    .catch(() => alert("Unable to copy. Please try again."));
}

function downloadBrief() {
  if (!window.latestBrief) {
    alert("Generate a project brief first!");
    return;
  }

  const file = new Blob(
    [window.latestBrief],
    { type: "text/plain" }
  );

  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "BriefReady-Project-Brief.txt";
  link.click();

  URL.revokeObjectURL(link.href);
}
