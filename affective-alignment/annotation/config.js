/* Study settings. Leave `firebase` empty until the IRB has approved the study: the page then runs as a preview and sends
   nothing. After approval, set `firebase` to the web app settings of the study team's Firebase project (backend/README.md)
   and the Prolific links: `completionUrl` (rating task), `completionUrlDecide` and `screenOutUrl` (decision task). Each
   answer is then saved under /aa_ratings as it is given. */
window.STUDY_CONFIG = {
  firebase: { apiKey: "AIzaSyBIorDH--HXJolxqx0NdF8MWO0wmO0_a4A", authDomain: "ivory-plane-406700.firebaseapp.com", databaseURL: "https://ivory-plane-406700-default-rtdb.firebaseio.com", projectId: "ivory-plane-406700", appId: "1:360125182471:web:52f8e72c2c4994686530a2" },
  completionUrl: "https://app.prolific.com/submissions/complete?cc=C9WBZONH",
  completionUrlDecide: "https://app.prolific.com/submissions/complete?cc=C14HV36T",
  screenOutUrl: "",
  version: "annotation-v2.6",
};
