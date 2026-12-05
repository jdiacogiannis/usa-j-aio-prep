require("../js/quest-data.js");
var quest = require("../js/quest.js");
var n = quest.verify();
if (n < 44) throw new Error("expected at least 44 lessons, got " + n);
console.log("quest verified", n, "lessons");
