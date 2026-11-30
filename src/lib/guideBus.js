// Lets any page hand a question to the Stratos Guide chat, even if the chat
// panel isn't mounted yet (it picks up the pending question when it opens).

let pending = null;

export const askGuide = (message) => {
  pending = message;
  window.dispatchEvent(new CustomEvent('stratos-guide-ask'));
};

export const takePendingQuestion = () => {
  const message = pending;
  pending = null;
  return message;
};
