// The Patchwork signature add-in for Outlook. See docs/outlook-addin.md.
//
// Classic Outlook on Windows runs this one file with no page and no imports.
// So keep it plain: no modules, no DOM, no async functions.

var SETTINGS_KEY = "patchworkSignature";

// These files are public, because Outlook loads them with no sign-in. So the
// add-in works only in a mailbox on this domain.
var DOMAIN = "@patchworklabs.org";

function isStaff() {
  var email = String(Office.context.mailbox.userProfile.emailAddress || "").toLowerCase();
  return email.length > DOMAIN.length && email.slice(-DOMAIN.length) === DOMAIN;
}

// Shown until a person changes their details in the add-in. The key is the
// username (the part of the main address before the @). A person who is not
// here still gets a signature, with the name from Outlook.
var TEAM = {
  mayonej: { name: "Jasper Mayone", pronouns: "he/they", title: "Founder & Director of Programs" },
  klukask: { name: "Kieran Klukas", pronouns: "he/him", title: "Board Secretary/Treasurer" },
  petrarcad: { name: "Dominic Petrarca", pronouns: "he/him", title: "Board Member" },
  sidwaa: { name: "Adam Sidwa", pronouns: "he/him", title: "Project Ganymede Administrator" }
};

// What a person gets before they pick.
var DEFAULTS = { newMail: "running-stitch", reply: "reply-thread" };

var TEMPLATES = {
  "running-stitch":
    "<table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:collapse;\"><tr><td style=\"padding-bottom:10px;\"><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:24px;font-weight:bold;color:#2a2050;\">{{name}}{{pronouns}}</div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:20px;color:#5d5584;\">{{title}}</div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:20px;padding-top:6px;\"><a href=\"mailto:{{email}}\" style=\"color:#6c3ec1;text-decoration:none;\">{{email}}</a><span style=\"color:#9b7fd4;\">&nbsp;&middot;&nbsp;</span><a href=\"https://www.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">patchworklabs.org</a><span style=\"color:#9b7fd4;\">&nbsp;&middot;&nbsp;</span><a href=\"https://slack.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">Join our Slack</a></div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:18px;color:#5d5584;\">A 501(c)(3) nonprofit</div></td></tr><tr><td><img src=\"https://www.patchworklabs.org/email/stitch.gif\" width=\"440\" height=\"92\" alt=\"Patchwork Labs\" style=\"display:block;border:0;width:440px;height:92px;\"></td></tr></table>",
  "seam":
    "<table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:collapse;\"><tr><td valign=\"middle\" style=\"padding-right:16px;border-right:2px dashed #9b7fd4;\"><img src=\"https://www.patchworklabs.org/logo.png\" width=\"88\" height=\"88\" alt=\"Patchwork Labs\" style=\"display:block;min-width:88px;border:0;width:88px;height:88px;\"></td><td valign=\"middle\" style=\"padding-left:16px;\"><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:24px;font-weight:bold;color:#2a2050;\">{{name}}{{pronouns}}</div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:20px;color:#5d5584;\">{{title}}, <b style=\"color:#2a2050;\">Patchwork Labs</b></div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:20px;padding-top:6px;\"><a href=\"mailto:{{email}}\" style=\"color:#6c3ec1;text-decoration:none;\">{{email}}</a><br><a href=\"https://www.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">patchworklabs.org</a><span style=\"color:#9b7fd4;\">&nbsp;&middot;&nbsp;</span><a href=\"https://slack.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">Join our Slack</a></div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:18px;color:#5d5584;\">A 501(c)(3) nonprofit</div></td></tr></table>",
  "quilt-block":
    "<table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:collapse;\"><tr><td valign=\"middle\" style=\"padding-right:16px;\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:separate;\"><tr><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#9345DB\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#9345DB;border-right:2px dashed #F4F0FF;border-bottom:2px dashed #F4F0FF;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">P</td><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#5B1BA6\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#5B1BA6;border-right:2px dashed #F4F0FF;border-bottom:2px dashed #F4F0FF;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#48128A\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#48128A;border-bottom:2px dashed #F4F0FF;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">&nbsp;</td></tr><tr><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#6A28CC\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#6A28CC;border-right:2px dashed #F4F0FF;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#2F74E0\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#2F74E0;border-right:2px dashed #F4F0FF;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"36\" height=\"36\" align=\"center\" valign=\"middle\" bgcolor=\"#087F73\" style=\"box-sizing:content-box;width:36px;min-width:36px;height:36px;background-color:#087F73;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:20px;font-weight:bold;color:#ffffff;\">L</td></tr></table></td><td valign=\"middle\"><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:18px;line-height:24px;font-weight:bold;color:#2a2050;\">{{name}}{{pronouns}}</div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:14px;line-height:20px;color:#5d5584;\">{{title}}, <b style=\"color:#2a2050;\">Patchwork Labs</b></div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:20px;padding-top:6px;\"><a href=\"mailto:{{email}}\" style=\"color:#6c3ec1;text-decoration:none;\">{{email}}</a><br><a href=\"https://www.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">patchworklabs.org</a><span style=\"color:#9b7fd4;\">&nbsp;&middot;&nbsp;</span><a href=\"https://slack.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">Join our Slack</a></div><div style=\"font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:12px;line-height:18px;color:#5d5584;\">A 501(c)(3) nonprofit</div></td></tr></table>",
  "reply-thread":
    "<table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:collapse;\"><tr><td style=\"border-top:2px dashed #9b7fd4;padding-top:8px;\"><table cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"border-collapse:collapse;\"><tr><td width=\"12\" height=\"12\" align=\"center\" valign=\"middle\" bgcolor=\"#9345DB\" style=\"box-sizing:content-box;width:12px;min-width:12px;height:12px;background-color:#9345DB;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:1px;line-height:1px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"12\" height=\"12\" align=\"center\" valign=\"middle\" bgcolor=\"#6A28CC\" style=\"box-sizing:content-box;width:12px;min-width:12px;height:12px;background-color:#6A28CC;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:1px;line-height:1px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"12\" height=\"12\" align=\"center\" valign=\"middle\" bgcolor=\"#2F74E0\" style=\"box-sizing:content-box;width:12px;min-width:12px;height:12px;background-color:#2F74E0;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:1px;line-height:1px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td width=\"12\" height=\"12\" align=\"center\" valign=\"middle\" bgcolor=\"#0BAA9A\" style=\"box-sizing:content-box;width:12px;min-width:12px;height:12px;background-color:#0BAA9A;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:1px;line-height:1px;font-weight:bold;color:#ffffff;\">&nbsp;</td><td style=\"padding-left:10px;font-family:'Segoe UI',Helvetica,Arial,sans-serif;font-size:13px;line-height:18px;color:#5d5584;\"><b style=\"color:#2a2050;\">{{name}}</b><span style=\"color:#9b7fd4;\">&nbsp;&middot;&nbsp;</span><a href=\"https://www.patchworklabs.org\" style=\"color:#6c3ec1;text-decoration:none;\">Patchwork Labs</a></td></tr></table></td></tr></table>"
};

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Everything the signature needs, for the person who is signed in.
function getChoice() {
  var profile = Office.context.mailbox.userProfile;
  var saved = Office.context.roamingSettings.get(SETTINGS_KEY) || {};
  var email = profile.emailAddress || "";
  var known = TEAM[email.split("@")[0].toLowerCase()] || {};
  function pick(field, fallback) {
    return typeof saved[field] === "string" ? saved[field] : fallback;
  }
  return {
    newMail: pick("newMail", DEFAULTS.newMail),
    reply: pick("reply", DEFAULTS.reply),
    name: saved.name || known.name || profile.displayName || email,
    pronouns: pick("pronouns", known.pronouns || ""),
    title: pick("title", known.title || ""),
    email: email
  };
}

function buildHtml(design, person) {
  var html = TEMPLATES[design];
  var pronouns = person.pronouns
    ? ' <span style="font-size:13px;font-weight:normal;color:#5d5584;">' + escapeHtml(person.pronouns) + "</span>"
    : "";
  if (!person.title) html = html.split("{{title}}, ").join("");
  // One pass, so text that a person types is never read as a placeholder.
  var values = {
    name: escapeHtml(person.name),
    pronouns: pronouns,
    title: escapeHtml(person.title),
    email: escapeHtml(person.email)
  };
  return html.replace(/\{\{(\w+)\}\}/g, function (all, key) { return values[key]; });
}

function buildText(design, person) {
  if (design === "reply-thread") return person.name + ", Patchwork Labs";
  return person.name + "\n" + (person.title ? person.title + ", " : "") + "Patchwork Labs\n" + person.email + "\nhttps://www.patchworklabs.org";
}

// Puts the picked signature in the open message. done(error) always runs.
function applySignature(done) {
  if (!isStaff()) return done(null);
  var item = Office.context.mailbox.item;
  var person = getChoice();
  item.getComposeTypeAsync(function (type) {
    var kind = type.status === Office.AsyncResultStatus.Succeeded ? type.value.composeType : "newMail";
    var design = kind === "newMail" ? person.newMail : person.reply;
    // "none", or a design that a later version removed: leave the message and
    // the person's own Outlook signature alone.
    if (!TEMPLATES[design]) return done(null);

    function set(content, coercionType, next) {
      item.body.setSignatureAsync(content, { coercionType: coercionType }, function (result) {
        next(result.status === Office.AsyncResultStatus.Succeeded ? null : result.error);
      });
    }
    // Turn off the Outlook signature for this message, or there are two.
    item.disableClientSignatureAsync(function () {
      set(buildHtml(design, person), Office.CoercionType.Html, function (error) {
        if (!error) return done(null);
        // A plain text message refuses HTML.
        set(buildText(design, person), Office.CoercionType.Text, done);
      });
    });
  });
}

// Outlook calls this for each new message, reply and forward.
function onNewMessageCompose(event) {
  try {
    applySignature(function () { event.completed(); });
  } catch (error) {
    event.completed();
  }
}

if (typeof Office !== "undefined" && Office.actions && Office.actions.associate) {
  Office.actions.associate("onNewMessageCompose", onNewMessageCompose);
}
