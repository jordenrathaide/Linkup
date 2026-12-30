// Short reads, about one book page each. k = topic, t = title, p = paragraphs.
const ARTICLES = [
  { k: "Story", t: "The worm that got out of hand", p: [
    "In November 1988, a graduate student named Robert Tappan Morris released a small program onto the early internet. It was meant to spread quietly from machine to machine. It did not stay quiet.",
    "The worm used several ways in: a debug feature left on in the sendmail mail server, an overflow in the finger service, and weak passwords. Before infecting a machine, it asked whether a copy was already running. Morris worried that administrators would fake a yes, so one time in seven it installed itself anyway.",
    "That one choice did the damage. Machines were infected again and again until they slowed to a crawl. Nobody's files were destroyed, but thousands of computers became useless for days, at a time when only about 60,000 were connected.",
    "Two things followed. The first CERT team was created to coordinate responses to incidents, and Morris became the first person convicted under the US Computer Fraud and Abuse Act.",
    "The lesson still holds for anyone who writes automation: a loop that behaves well on one device can behave very badly on a thousand. Test small, add limits, and know how to stop it."] },
  { k: "NAC", t: "What really happens in 802.1X", p: [
    "Picture a security door with a guard who cannot make decisions. He only passes notes to an office upstairs, then opens the door or doesn't. That guard is your switch.",
    "802.1X has three roles. The supplicant is the laptop asking for access. The authenticator is the switch or wireless controller. The authentication server is the office upstairs, usually a RADIUS server such as ISE or Forescout.",
    "Before login, the port passes almost nothing except EAP over LAN frames. The switch takes the laptop's EAP messages, wraps them in RADIUS and sends them on. It doesn't need to understand the credentials inside. This is why you can change from passwords to certificates without upgrading the switch.",
    "If the server is happy, it returns an Access-Accept. That message can carry instructions too: put this device in VLAN 30, or apply this access list.",
    "So when a login fails, ask which conversation broke. Laptop to switch? Switch to server? Or did the server simply say no? Those are three different faults with three different logs."] },
  { k: "NAC", t: "CoA: changing your mind after login", p: [
    "Basic RADIUS has a limitation. The switch asks a question, the server answers, and the conversation ends. If the laptop turns out to be infected ten minutes later, the server has no way to speak first.",
    "Change of Authorization, or CoA, fixes that. It reverses the direction: the server sends a message to the switch about a session that already exists. It can disconnect the session, or tell the switch to apply something new.",
    "The standard port is UDP 3799, though Cisco equipment has often used 1700. That difference alone has caused many long afternoons.",
    "When CoA fails, check the simple things first. Does the switch trust this server as a CoA client? Does the shared secret match? Is a firewall blocking the server-to-switch direction, which nobody needed before? Does the session identifier match a live session?",
    "One more trap: changing the VLAN does not change the laptop's IP address. The device may keep its old address until the port bounces or it asks DHCP again. The CoA worked, yet the user still has no network."] },
  { k: "NAC", t: "The printer that wasn't a printer", p: [
    "Not every device can do 802.1X. Printers, cameras and door controllers often can't, so networks fall back to MAC Authentication Bypass. The switch reads the MAC address and asks whether it is on the list.",
    "The weakness is obvious once you say it aloud: a MAC address is a name badge, not a passport. It is sent in the clear, often printed on a label, and can be changed in seconds on most laptops.",
    "Imagine a visitor who unplugs a printer, copies the address from its sticker and plugs in a laptop. To the switch, the printer simply came back.",
    "Good NAC looks at behaviour as well as the badge. Does this printer suddenly look like Windows? Is it opening web pages? Has it moved to another floor? Profiling catches the mismatch.",
    "The cheaper defence is to assume the badge will be copied. Put printers in their own VLAN, let them talk only to the print server, and the stolen identity is worth very little."] },
  { k: "Security", t: "VLAN hopping, and why it still matters", p: [
    "A VLAN is a promise that traffic in one group stays out of another. VLAN hopping is what happens when the switch is tricked into breaking that promise.",
    "The first trick is switch spoofing. Some ports will negotiate a trunk with whatever is plugged in. An attacker's laptop pretends to be a switch, the port agrees, and now it can reach many VLANs.",
    "The second is double tagging. The attacker sends a frame with two VLAN tags. The first switch removes the outer tag, because it matches the native VLAN, and forwards the rest. The next switch reads the inner tag and delivers the frame to a VLAN the attacker was never in. It works in one direction only, but one direction can be enough.",
    "The fixes are short. Set user ports to access mode. Turn off trunk negotiation. Use a native VLAN that no user is in. Shut unused ports.",
    "None of this is new, and that is the point. These settings are often missed because the network works perfectly without them."] },
  { k: "Security", t: "Zero trust without the marketing", p: [
    "Old networks were built like a castle. Hard walls outside, and complete freedom once you were in. That worked while everyone sat in the same building.",
    "Then people started working from home, applications moved to the cloud, and attackers learned to steal a password and walk through the gate. Inside, nobody asked them anything.",
    "Zero trust replaces one question with another. Instead of asking where you are, it asks who you are, what device you are on, and whether you need this particular thing right now. Being on the office network earns you nothing by itself.",
    "It is not a product you can buy in a box. It is a way of deciding. A NAC that checks device health is one part. Multi-factor login is another. Small network segments are a third.",
    "You can practise this at home. Pick one service and ask who can reach it today. Then cut that list to those who need it. That is zero trust, done once. The rest is repetition."] },
  { k: "Networking", t: "It's always DNS. Why?", p: [
    "Engineers joke that every outage is DNS. The joke survives because it is so often true.",
    "DNS sits in front of nearly everything. Before a browser, a printer or a script can connect to a name, something must turn that name into an address. If the lookup fails, the application says it cannot connect, and people blame the application.",
    "Caching makes it stranger. Every answer comes with a time to live, and different machines cached it at different moments. So you change a record, it works for you and fails for your colleague, and both of you are telling the truth.",
    "DNS also mostly uses UDP, and larger answers can switch to TCP. A firewall that allows only UDP port 53 will work for months, then break one particular lookup.",
    "A useful habit: test by IP address first. If the address works and the name doesn't, you have found your suspect in ten seconds. Then ask which server gave the answer, not only what the answer was."] },
  { k: "Networking", t: "The day Facebook locked itself out", p: [
    "On 4 October 2021, Facebook, Instagram and WhatsApp vanished from the internet for about six hours. There was no attack. It was routine maintenance.",
    "Engineers ran a command to check the capacity of the company's backbone network. It accidentally took down the links between its data centres. An audit tool should have stopped the command, but it had a bug.",
    "Next came the domino. Facebook's DNS servers were designed to withdraw their routes if they could not reach the data centres, because that normally means the site is unhealthy. This time every site was unhealthy at once. The routes disappeared, and the rest of the world could no longer find Facebook at all.",
    "Then the worst part. The internal tools for fixing the problem depended on the same network. Engineers had to go to the buildings in person, where security made physical access slow by design.",
    "Ask this about your own network: if it goes down completely, can you still get in to repair it? Out-of-band access feels like a luxury until the day it is the only door."] },
  { k: "Automation", t: "Your first script should be boring", p: [
    "When people learn automation, they often want to begin with something impressive, such as pushing a change to fifty switches. That is the wrong first project.",
    "Start with a script that only reads. Collect versions. Save configurations. List the ports that have been down for months. If it has a bug, the worst result is a wrong report, not a silent building.",
    "Reading scripts also earn trust. After a month of accurate reports, colleagues begin to believe the tool. That trust is what allows you to automate a change later.",
    "When you do reach changes, add three habits. First, a dry run that prints what it would do. Second, one device before many. Third, a check afterwards that proves the change worked, rather than assuming it did.",
    "There is a word worth knowing: idempotent. It means running the script twice leaves the same result as running it once. A script that adds a line every time is fragile. A script that makes sure the line exists is one you can run on a tired Thursday."] },
  { k: "Automation", t: "Git is an undo button for networks", p: [
    "Every engineer has seen a folder like this: config-final, config-final2, config-final2-REAL. It is version control, just a very bad kind.",
    "Git does the same job properly. Each commit is a snapshot with a date, an author and a message. Nothing is overwritten. You can compare any two moments and see exactly which lines changed.",
    "Now think about configuration backups. Save them each night into a private Git repository, and the question everyone asks in an outage, what changed, has an answer in one command.",
    "The message matters more than beginners expect. 'Update' tells you nothing in six months. 'Move camera VLAN to 40 to fix DHCP conflict' tells you a whole story.",
    "One warning. Git never forgets, which is wonderful until you commit a password. Deleting it in the next commit does not remove it from history. If it happens, change the password first and tidy up second. Configurations hold secrets, so keep that repository private."] },
  { k: "Security", t: "How attackers use what you already have", p: [
    "In films, hackers bring special tools. In real incidents, they often use yours.",
    "The habit is called living off the land. Once inside, an attacker uses PowerShell, remote desktop, scheduled tasks and ordinary administrator accounts. There may be no malware for antivirus to find, because nothing foreign was installed.",
    "This changes what defenders look for. The question is no longer whether a program is bad, but whether this is normal. PowerShell is normal. PowerShell started by a Word document at three in the morning is not.",
    "Network engineers have an advantage here, because movement leaves tracks. A finance laptop that suddenly connects to forty other machines on the remote desktop port is telling you something, even if every connection is allowed.",
    "Two cheap defences go a long way. Stop workstations talking directly to each other, since few people need it. And collect logs somewhere the attacker cannot delete them. You cannot spot the unusual unless you have kept a record of the usual."] },
  { k: "Career", t: "Explain it to the person who pays", p: [
    "Two engineers fix the same problem. One writes: 'Modified RADIUS timeout and dead-time parameters on the WLC.' The other writes: 'Staff were losing Wi-Fi for two minutes when one server failed. They now switch to the backup within seconds.'",
    "Both are correct. Only the second will be remembered by a manager or a customer.",
    "A useful order is problem, effect, action, result. What was wrong? Who felt it? What did you do? How do you know it worked? Four sentences are usually enough.",
    "Numbers help, if they are honest. 'Faster' is an opinion. 'From two hours to ten minutes' is a reason to hire you.",
    "This is also how to build a portfolio. A customer rarely reads your code. They read the first lines of the page above it. Try it today: take one job you finished this month and rewrite it in four sentences, with no abbreviations. If a friend outside IT understands it, keep it. You have just written your first case study."] }
];
