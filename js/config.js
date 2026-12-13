// Where the review chat bar sends requests. Empty until the edit service is deployed
// (see worker/README.md); the bar still opens and says it isn't connected yet.
export const REVIEW = {
  endpoint: "https://runoff-deck-feedback.runoff-g4.workers.dev/feedback",
};
