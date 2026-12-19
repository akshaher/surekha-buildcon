import express from "express";

const router = express.Router();
// testing github webhook ....
router.post("/github", (req, res) => {
  console.log("\n========== GITHUB WEBHOOK RECEIVED ==========");

  const event = req.headers["x-github-event"];
  const action = req.body.action;

  console.log("Event:", event);
  console.log("Action:", action);

  if (event === "pull_request") {
    const pr = req.body.pull_request;

    console.log("Repository:", req.body.repository?.full_name);
    console.log("PR Number:", req.body.number);
    console.log("PR Title:", pr?.title);
    console.log("PR Author:", pr?.user?.login);
    console.log("PR URL:", pr?.html_url);
  }

  console.log("============================================\n");

  res.status(200).json({
    success: true,
    message: "GitHub webhook received",
  });
});

export default router;
