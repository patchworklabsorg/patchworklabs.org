# Outlook signature add-in

This add-in puts a Patchwork signature in each new email, reply and forward. Each person picks the design in Outlook. An admin deploys it one time for everybody. The files are in `public/outlook`.

| File | Contents |
|---|---|
| `manifest.xml` | What the admin uploads. It says which files Outlook loads, and when. |
| `signature.js` | The designs, the staff details, and the code that adds the signature. |
| `event.html` | The page that runs `signature.js` when a person starts a message. |
| `picker.html` | The pane where a person picks a design. |

## Deploy it

Do this after the files are live on the site.

1. In the Microsoft 365 admin center, open Settings, Integrated apps, Upload custom apps.
2. Pick Office Add-in as the type, and give this link to the manifest: `https://www.patchworklabs.org/outlook/manifest.xml`
3. Assign it to yourself first and deploy. Microsoft says that it can take 24 to 72 hours to show in Outlook.
4. Test it: write a new email, reply to one, and change the design.
5. Change the assignment to the staff group. Each person must be a direct member, because nested groups do not work.

A new person gets the add-in when you add them to that group.

## What a person sees

- New emails get Running stitch, and replies and forwards get Reply thread, until they pick.
- To pick, write a message and open **Patchwork signature** (it can be under Apps or the three dots). The pick follows them to their other devices.
- The pane is not in Outlook on a phone. The phone uses the pick from the computer.
- "No Patchwork signature" leaves the message and their own Outlook signature alone.
- They can change their name, pronouns and title. The address is always the main address of their mailbox.
- Other mail apps, such as Apple Mail, do not run add-ins.

## Who can use it

Outlook loads the files with no sign-in, so they are public. The add-in checks the main address of the mailbox and does nothing if it is not on `patchworklabs.org`. This stops a person who loads our add-in in their own Outlook. It cannot stop a person who copies the code or a signature. Put no secret in these files.

A person who can merge to this repo can change code that runs in the open emails of staff. Review each change to `public/outlook`.

## Change it

- **A person's title:** edit `TEAM` in `signature.js`. It does not change a title that the person typed. A person who is not in `TEAM` still gets a signature, with the name from Outlook and no title.
- **A design:** edit `TEMPLATES` in `signature.js`. Outlook gets the new file by itself. `src/lib/email-signature.ts` has a copy of Seam for the gift email.
- **The manifest:** raise `Version`, then update the app in the admin center.

Classic Outlook on Windows runs `signature.js` alone, with no page. Do not use imports or `document` in it.

## Why an add-in

Exchange Online lets an admin set one signature for each mailbox, not a choice. We tested `Set-MailboxMessageConfiguration` with `SignatureName` and `SignatureHtmlBody` on 2026-12-28: each write replaces the last one.
