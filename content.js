// EVERYTHING YOU WANT TO CHANGE LIVES IN THIS FILE.
// Edit the text between quotes, save, and refresh the page.
window.SITE = {
  name: "Niklesh Giragama",
  headline: "I build software, AI tools and small machines.",
  intro: "Software engineering master's student at San Jose State, with a computer science degree from UC Santa Cruz. Based in San Jose.",
  email: "nikleshg104@gmail.com",
  github: "https://github.com/nikleshg",
  linkedin: "https://www.linkedin.com/in/niklesh-giragama-8231551b9/",

  // The first six projects each get a full screen and their own particle shape
  // ("short" names it). Shapes follow this order, so keep the order or edit js/particles.js.
  // "status" is optional. Add "link" only for public code.
  projects: [
    { title: "Job Applier", short: "Job Applier", type: "AI", status: "In progress", line: "Tailored applications, reviewed and submitted by a person", text: "A local app that finds matching jobs, drafts a tailored resume and cover letter for the ones you approve, and fills in the application for you to check before submitting.", tags: "Node.js, Claude Code, browser automation" },
    { title: "AI video pipeline", short: "Video pipeline", type: "AI", status: "In progress", line: "From a script file to a finished vertical video", text: "Turns a script into a short animated video with AI-generated shots and voice, reusing finished clips so reruns cost less. Includes a 3D chessboard renderer for episodes that replay real games.", tags: "Python, ffmpeg, generative AI" },
    { title: "Kalshi BTC fair-value model", short: "Market model", type: "Data", line: "Testing a simple model against a live market", text: "A probability model for 15-minute Bitcoin markets, tested on held-out data with backtests and paper trading. The market price was slightly more accurate than the model, and the write-up shows the numbers.", tags: "Python, backtesting, statistics", link: "https://github.com/nikleshg/kalshi-btc-fair-value" },
    { title: "Weather forecaster", short: "Weather", type: "Data", status: "In progress", line: "Daily high forecasts, tested with rules fixed in advance", text: "Forecasts city high temperatures and checks them against market prices with paper trades only. Test rules are written down before the results come in, including the ones that failed.", tags: "Python, ensemble forecasts, forward testing" },
    { title: "Napkin-to-Code", short: "Napkin-to-Code", type: "AI", line: "A sketch becomes a working web page", text: "Draw or photograph a wireframe, get HTML back, then change it in plain English. FastAPI and Gemini, with sandboxed previews and an automated 16-sketch benchmark.", tags: "Gemini, FastAPI, JavaScript", link: "https://nikleshg.github.io/napkin-to-code-app/" },
    { title: "AI Waste Classifier", short: "Waste classifier", type: "AI", line: "Sorting waste with computer vision", text: "ResNet50 transfer learning across 6 materials: 95% on held-out TrashNet photos, 40% on messy landfill photos. Grad-CAM shows where it looked, and it runs entirely in your browser.", tags: "PyTorch, ResNet50, Grad-CAM, ONNX", link: "https://nikleshg.github.io/ai-waste-classifier/" },
    { title: "SportsFinder", type: "Apps", line: "Organizing pickup games nearby", text: "A cross-platform app for coordinating pickup sports, with the Google Maps API, Firebase sign-in and saved profiles.", tags: "React Native, Firebase" }
  ],

  education: [
    { when: "Expected May 2028", role: "M.S. Software Engineering", org: "San Jose State University", text: "Coursework includes software systems and enterprise software platforms." },
    { when: "July 2025", role: "B.S. Computer Science", org: "UC Santa Cruz", text: "GPA 3.6/4.0. Coursework in AI, machine learning, deep learning, software engineering and computer architecture." }
  ],

  experience: [
    { when: "May – Aug 2026", role: "Software & Process Engineer Intern", org: "Stryker", text: "Built a manufacturing platform (Python, Flask, React) with a live supervisor dashboard, and cut build times by 10% by automating operator data entry and authorization checks." },
    { when: "Jan – May 2026", role: "Test Engineer Intern", org: "UL Solutions", text: "Ran conducted cellular tests and wrote Python scripts to automate hardware validation and analyze RF logs." },
    { when: "Jun – Aug 2024", role: "AI Intern", org: "Integem Inc.", text: "Cut image recognition training time by 25% by optimizing CNN training, and brought AI and robotics workshops to Nvidia Jetson." }
  ],

  // The "How I use AI" section.
  ai: "I use Claude Code every day as a coding partner: planning features, writing and debugging code, running tests and reviewing changes, often with several agents on separate tasks. I used it to build a job application assistant and this site. I also build AI into projects: Napkin-to-Code uses the Gemini API to turn a hand-drawn wireframe into a web page, and my video pipeline uses generative video and voice models. I treat the output as a draft, so I test it, read the code and check claims against the source before I rely on it.",

  toolkit: [
    ["Languages", "Python, C, C++, Java, JavaScript, Swift, Kotlin, SQL, Bash"],
    ["Machine learning", "PyTorch, TensorFlow, Scikit-learn, NumPy"],
    ["Apps and web", "React, React Native, Flask, FastAPI, Firebase"],
    ["Hardware", "Arduino, Nvidia Jetson"],
    ["Outside work", "Games, short animated videos and Arduino builds"]
  ]
};
