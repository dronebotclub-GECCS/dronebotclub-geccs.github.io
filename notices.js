/*
  Drone Bot Club — NOTICES (the notice bar under the gallery)
  ---------------------------------------------------------------
  HOW TO ADD A NOTICE
  Add one block to the list below:
       { text: "Recruitment is open", date: "2026-12-15", tag: "New" },

  Fields (only "text" is required):
    text   The notice message.
    date   Optional, written as YYYY-MM-DD. Shown next to the notice.
    tag    Optional small label, e.g. "New", "Important", "Event".
    link   Optional web address. The notice becomes clickable.
    until  Optional, YYYY-MM-DD. The notice disappears automatically after this date.

  - The newest notices should go at the top of the list.
  - One notice is shown as a fixed line; two or more scroll across the bar.
  - To remove a notice: delete its line.
  - If this list is empty (or every notice has expired), the notice bar is hidden.

  The line below is a SAMPLE. Replace or delete it.
*/
const NOTICES = [
  { text: "Preparing for NIDAR 2027 — Mission One", tag: "Mission Update" },
  { text: "Recruitment coming soon — stay tuned for updates", tag: "Coming Soon" },
  {
    text: "We are looking for sponsors to support our autonomous drone systems",
    tag: "Sponsors",
    link: "https://dronebotclub-geccs.github.io/sponsors.html#sponsor-inquiry"
  }
];
