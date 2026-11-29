"use strict";

/* Ligações dos botões (CSP: nada de onclick inline no HTML) */
document.getElementById("btnStart").addEventListener("click", startGame);
document.getElementById("btnRestart").addEventListener("click", startGame);
document.getElementById("nextBtn").addEventListener("click", nextQuestion);

const PER_LEVEL_COUNT = [5, 5, 5, 5];         // questions drawn per difficulty tier
const LEVEL_NAMES = ["warm-up", "hygiene", "hard", "expert"];
const BASE_XP = [10, 14, 18, 22];             // base XP per tier

const RANKS = [
  { xp: 0,   name: "Lost Sheep",   badge: "🐑" },
  { xp: 80,  name: "Aware Cub",    badge: "🐾" },
  { xp: 180, name: "Guardian",     badge: "🛡️" },
  { xp: 300, name: "Sentinel",     badge: "🔒" },
  { xp: 420, name: "Ghost",        badge: "👻" },
  { xp: 540, name: "Digital Hero", badge: "🦸" }
];

const QUESTIONS = [
    
/* ---------- TIER 0 — WARM-UP ---------- */
{ lvl:0, q:"An email arrives: 'Confirm your account NOW or lose access.' The sender shows service@accounts-security-verify.com. What is the correct move?",
a:["Click — the domain contains all the right words","Type the service's real address yourself and log in from there","Reply asking for proof before clicking","Forward it to colleagues as a warning, including the link"],c:1,
e:"Attackers stuff brand keywords into fake domains. Keywords prove nothing — look-alike characters make decoy domains easy. Navigate manually and report the mail." },

{ lvl:0, q:"Which statement about passwords is actually correct?",
a:["Replacing letters with symbols (p@ssw0rd) makes guessing exponentially harder","A longer unique passphrase beats a short complex one, and reuse is the real killer","Changing passwords every 30 days measurably prevents breaches","Long passwords are pointless once you have 2FA"],c:1,
e:"Modern guidance (NIST SP 800-63) dropped forced rotation — it breeds weak variants. Length plus uniqueness per account is what matters, and a password manager handles both effortlessly." },

{ lvl:0, q:"What does enabling 2FA actually protect you from?",
a:["Malware already running on your device","Someone who stole or phished your password alone","Slow websites","Weak Wi-Fi passwords"],c:1,
e:"A second factor neutralizes credential theft, the most common attack path. It does nothing against malware on your own device holding an active session — that is a different threat model." },

{ lvl:0, q:"The safest habit regarding software updates is:",
a:["Waiting a few months so others find the bugs first","Applying security updates promptly on OS, browsers and critical apps","Turning off auto-update because restarts are annoying","Reinstalling your OS whenever an update appears"],c:1,
e:"Breach chains overwhelmingly exploit known, already-patched holes. Waiting leaves you exposed exactly when mass exploitation is active." },

{ lvl:0, q:"A friend sends a weird link: lol is this you?? Best response?",
a:["Click it — friends do not send dangerous links","Treat it as compromised-account bait: verify through another channel, do not click, report","Click on your PC where you have antivirus","Reply yes and wait for details"],c:1,
e:"Compromised accounts send poisoned links constantly. Out-of-band verification before any click is one of the cheapest defenses in existence." },

{ lvl:0, q:"Backing up with the 3-2-1 rule means:",
a:["3 passwords, 2 devices, 1 cloud","3 copies of data, on 2 different kinds of media, with 1 copy off-site","Backup 3 times a day for 21 days","3 accounts on 2 clouds plus 1 USB stick left permanently plugged in"],c:1,
e:"Ransomware encrypts everything reachable, including a permanently attached USB stick. Media diversity and at least one offline, off-site copy defeat the common failure modes." },

{ lvl:0, q:"On a public Wi-Fi network, the HTTPS padlock guarantees:",
a:["The network itself is trustworthy","Only that the connection to that specific site is encrypted — nothing about the network or your other traffic","Nobody can see which sites you visit","That the captive-portal login page is safe"],c:1,
e:"The padlock is per-connection, and a valid lock on a phishing site encrypts you straight to the phisher. It also hides content, not destinations — DNS and SNI can still leak where you browse." },

{ lvl:0, q:"Which is the healthiest approach to app permissions?",
a:["Grant everything requested, revoke only if something misbehaves","Grant only what a feature clearly needs — a torch app needs the flash, not your contacts","Deny everything forever for all apps","Grant freely to open-source apps since they can be trusted"],c:1,
e:"Permission creep is silent surveillance, and open source does not immunize against sloppy code. Minimal grants plus periodic audits is baseline hygiene." },

{ lvl:0, q:"Password123! versus correct-horse-battery-staple: why does the second resist cracking better?",
a:["Spaces are illegal characters for crackers","Entropy scales with length and unpredictability, not with symbol sprinkles","It contains real words, so rainbow tables ignore it","It is shorter, so brute-force loops skip it"],c:1,
e:"Crackers try dictionary words plus common substitutions first. Four random common words give huge length at human-memorable cost; symbol-sprinkling adds almost nothing against modern rule-based attacks." },

{ lvl:0, q:"Best response to a 'You have won! Just pay a small shipping fee' message?",
a:["Pay — small fees are legitimate friction","Recognize the pattern: unexpected prize plus upfront payment equals fraud — report and delete","Check whether the fee seems reasonable first","Share your address so the prize can arrive"],c:1,
e:"Upfront payment for unexpected winnings is one of the oldest cons ever digitized. Your personal data is the second currency they harvest — declining protects both." },

{ lvl:0, q:"A breach leaked your reused password. The fastest way to limit the damage?",
a:["Change it on the breached site only","Change it everywhere it was reused, starting with email, banking and 2FA-protected accounts","Delete the breached account entirely","Wait for the site to notify you first"],c:1,
e:"Credential-stuffing bots fire leaked passwords at thousands of sites within hours. Your inbox is the master key to every reset — it always gets priority." },

{ lvl:0, q:"Incognito or private browsing mode primarily:",
a:["Makes you anonymous online","Keeps browsing off your own device history — nothing more","Encrypts your traffic from the ISP","Blocks all trackers and ads"],c:1,
e:"You remain the same IP, same fingerprint and same logged-in profiles to sites and to your network operator. It is local hygiene, not privacy from the network." },

/* ---------- TIER 1 — HYGIENE ---------- */
{ lvl:1, q:"Why do security practitioners prefer authenticator apps or passkeys over SMS codes?",
a:["SMS crashes during storms","SIM-swapping lets attackers redirect your codes, and SMS travels over signaling systems with a poor security record","SMS codes expire too quickly","TOTP works without your phone"],c:1,
e:"Port-out and SIM-swap fraud is cheap and routine. App codes and, far better, origin-bound passkeys remove that entire attack class." },

{ lvl:1, q:"Using alias emails per service (shop-x@, bank-y@) mainly buys you:",
a:["Faster email delivery","Breach containment plus breaking the join-key that lets companies stitch your profile across services","Better spam filtering on the main mailbox","Legal anonymity in all contexts"],c:1,
e:"One leaked alias tells you exactly who sold you out, and you can kill it. Aliases break cross-service correlation without pretending you are legally anonymous." },

{ lvl:1, q:"Why is metadata (who, when, how often, from where) dangerous even with end-to-end encrypted content?",
a:["It is not — that is fearmongering","Traffic analysis reconstructs your relationships, routines and networks without reading a single word","Metadata exposes your passwords","Encryption algorithms leak metadata into ciphertext"],c:1,
e:"Strong encryption protects the letter, never the envelope. Contact graphs, timing patterns and frequency analysis identify people with unsettling precision." },

{ lvl:1, q:"Clearing cookies regularly improves privacy. What is the catch?",
a:["Cookies instantly regenerate from your IP alone","Tracking falls back to fingerprinting — and a freshly scripted, configuration-perfect browser can be MORE identifiable than a stale one","Clearing cookies makes them larger next time","There is no catch; it solves tracking"],c:1,
e:"Anti-fingerprinting hygiene — fewer extensions, more standard settings, blocking tracker scripts upstream — beats obsessive cookie deletion. Fight the collection, not just the storage." },

{ lvl:1, q:"Verifying a download against a SHA-256 checksum published on the project site is good practice. What does it NOT protect against?",
a:["Random bit corruption during download","A compromise of the same server hosting both the file and the checksum","Getting the wrong version","Accidental truncation"],c:1,
e:"Checksums prove integrity, not authenticity. Whoever controls the page printing the hash can recompute it — which is why signatures from a separately obtained trusted key matter." },

{ lvl:1, q:"MAC address randomization on phones exists because:",
a:["MAC addresses slow down Wi-Fi","A fixed MAC lets networks passively map your movements across locations and time, de-anonymizing supposedly anonymous devices","Duplicate MACs crash routers","It saves battery"],c:1,
e:"Probe requests betray presence; retail analytics and location tracking exploited stable MACs for years. Randomization rotates that identifier per network." },

{ lvl:1, q:"Good browser-extension hygiene means mainly:",
a:["Installing many popular ones — strength in numbers","As few as possible, from verified authors; every extension can read and rewrite every page you visit","Rotating extensions monthly","Only installing extensions with over a million users"],c:1,
e:"Extensions are unreviewed code with page-level power, and historically popular ones have been sold or hijacked and turned malicious. Volume is risk, not protection." },

{ lvl:1, q:"Hardened, de-Googled Android systems (GrapheneOS-style) offer the average user:",
a:["Magical immunity to all malware","A smaller proprietary telemetry surface, faster security patches decoupled from vendor timelines, and auditable components where source is available","Apps that run twice as fast","Relief from ever needing 2FA"],c:1,
e:"Anyone promising immunity is selling something. The real benefits are fewer opaque dataflows and longer, independent patch lifetimes — with verified boot intact." },

{ lvl:1, q:"PII minimization when signing up for a newsletter or shop means:",
a:["Using your legal name for transparency","Giving only what the service truly needs — an aliased email, a lawful pseudonym where allowed, and never a phone number for a mere login","Providing extra data to unlock better deals","Always using your national ID number for verification"],c:1,
e:"Organizations collect because they can, not because they need to. The data-minimization principle (think GDPR Article 5) cuts both their liability and your exposure." },

{ lvl:1, q:"With a cloud-synced password manager, the thing to actually worry about is:",
a:["The provider secretly reading vaults in cleartext","The recovery path — a weak recovery secret, or your master password reused somewhere else that leaked","Sync latency between devices","Vault file size"],c:1,
e:"Zero-knowledge vaults are built so the provider cannot read them. Attackers go around the crypto: phishing the unlock or exploiting a reused master password. Never reuse the master." },

{ lvl:1, q:"The fairest lesson from the xz-utils backdoor attempt (2024)?",
a:["Open source is too dangerous to trust","Open source worked: a maintainer-trust social-engineering attack was caught by community scrutiny before mass deployment","It infected all Linux servers overnight","It was undetectable by design"],c:1,
e:"Trusting friendly contributors is the weak link — but the open process enabled rapid discovery, attribution and a global fix within days. Closed processes give you neither the risk visibility nor the rescue." },

{ lvl:1, q:"Deleting an old post that leaked personal details achieves:",
a:["Complete removal — deletion erases cached copies everywhere","A real reduction of future exposure, though archives, scrapers and caches may retain copies indefinitely","Nothing at all once indexed","Automatic scrubbing of all database backups under GDPR"],c:1,
e:"Deletion shrinks your future attack surface; it does not unwind the past. That is exactly why prevention — delayed posting, detail filtering — beats remediation." },

{ lvl:1, q:"In 2FA terms, what does phishing-resistant actually mean?",
a:["Codes long enough to resist brute force","The factor is origin-bound and cannot be replayed to an attacker's lookalike domain — passkeys and FIDO2, unlike passwords and typed codes","Protection against all zero-days","Hardware tokens never get lost"],c:1,
e:"WebAuthn binds credentials to the registered origin, so a clone site fails cryptographically. No code you type into a fake page offers that — no matter how it arrived." },

{ lvl:1, q:"Dark patterns in privacy contexts are:",
a:["Dark-mode themes for night browsing","Deceptive designs engineered to make you accept tracking or miss opt-outs — confirmshaming, buried toggles, fake urgency","Cookies from onion sites","Inherited phone settings"],c:1,
e:"Consent must be freely given and informed; regulators increasingly treat the worst designs as unlawful. Consent-banner fatigue is the vulnerability being farmed — slow down at those dialogs." },

{ lvl:1, q:"Encrypted DNS (DoH/DoT) to a trusted resolver is a privacy upgrade because:",
a:["It encrypts all traffic automatically","Your DNS queries — the list of sites you resolve — stop flowing plaintext to the ISP or anyone on-path","ISPs are forbidden to log anyway","Slower lookups confuse trackers"],c:1,
e:"Classic DNS leaks every lookup in cleartext. DoH and DoT add confidentiality and integrity — but choosing the resolver is a trust decision, one layer among several, not a total shield." },

/* ---------- TIER 2 — HARD ---------- */
{ lvl:2, q:"Tor versus a commercial VPN — which statement is true?",
a:["Both anonymize you identically; price is the difference","Tor hops through relays so no single party sees both your IP and destination, though the exit sees unencrypted exit traffic — a VPN merely moves that trust from your ISP to the provider","VPNs encrypt and Tor does not, so VPNs are safer","Tor is illegal in most countries"],c:1,
e:"Each tool changes your threat model, it does not grant invincibility. Marketing promises of no-logs are weaker assurance than three-hop routing — but exits can be hostile, and using Tor is itself visible." },

{ lvl:2, q:"Homoglyph and punycode domains like xn--paypa1-style look-alikes fool people because:",
a:["They exploit browser screenshot caching","Unicode look-alike characters are byte-different but visually near-identical domains — nearly impossible to distinguish at normal font sizes","Certificate authorities vouch for site legitimacy","They redirect through special DNS servers"],c:1,
e:"Mitigations live mostly at registrars and CAs, not in your eyeballs. A strong habit: if your password manager refuses to autofill on a familiar site, treat it as a phishing alarm — it compares exact domains." },

{ lvl:2, q:"Wiping a drive before selling a computer — which answer is technically sound?",
a:["Quick format is enough","For SSDs use ATA Secure Erase or full-disk encryption from day one and just discard the key; for spinning HDDs a single overwrite pass suffices — the old 7-pass and 35-pass rituals are obsolete","Delete files and empty the recycle bin","Wave a strong magnet over it"],c:1,
e:"Multi-pass wipes date from long-gone recording densities. SSD wear-leveling dodges naive overwrites entirely, which is why secure erase or crypto-erase is the modern answer." },

{ lvl:2, q:"A zero-day vulnerability means:",
a:["A bug found within 24 hours of release","A flaw with no available patch at the time of active exploitation — zero days of patch runway","Any crash on the latest update","Software released today"],c:1,
e:"The term measures the patch gap. That gap is why defense-in-depth — sandboxing, exploit mitigations, layered detection — exists regardless of how well you patch." },

{ lvl:2, q:"SSH hardening: which change closes the biggest real-world hole?",
a:["Moving the port from 22 to 2222","Disabling password authentication entirely, keys only, with per-device key identities","Renaming the root account","Adding entries to hosts.deny"],c:1,
e:"Port games merely reduce scanner noise. Password-guessing botnets dominate real incident statistics; key-only auth eliminates the entire class." },

{ lvl:2, q:"EXIF metadata in photos you publish online:",
a:["Is stripped automatically by every major platform","May include precise GPS coordinates, device details and timestamps — strip it yourself before upload, since platform behavior varies and raw copies circulate","Is harmless because thumbnails remove it","Exists only in RAW formats"],c:1,
e:"Strip locally with a tool you control. Platform promises change, downstream copies never do, and your metadata is not something you can outsource retroactively." },

{ lvl:2, q:"I self-hosted it because it is free and audited. The most accurate caution?",
a:["Self-hosting is always worse for security","FOSS pedigree does not equal operations discipline: unpatched instances, exposed admin panels and misconfigured proxies made self-hosting a prime compromise vector — you inherit the patching, backups and monitoring","Passed audits last forever","The cloud is always more secure than any home setup"],c:1,
e:"Self-hosting shifts trust to yourself — legitimate and empowering — along with the full ops burden. Freedom pairs with responsibility; it never cancels it." },

{ lvl:2, q:"Forward secrecy in TLS means:",
a:["Certificates renew automatically","Compromise of the server long-term key today does not retroactively decrypt previously captured sessions — each session derives ephemeral keys","Connections can never be terminated","Sessions survive power loss"],c:1,
e:"Forward secrecy forces bulk-surveillance adversaries to attack sessions one by one instead of recording everything and decrypting later with one stolen key." },

{ lvl:2, q:"Which chain provides genuine cryptographic source-authentication for downloaded software?",
a:["The HTTPS padlock on the download link","A SHA-256 listed on the same site as the binary","A signature made with the project key, where you obtained that key through an independent channel","Scanning the file with antivirus afterward"],c:1,
e:"HTTPS secures transport, not the actor at the other end, and a hash on the same compromised server proves nothing. Key authenticity obtained out-of-band is the load-bearing piece." },

{ lvl:2, q:"An Evil Twin access-point attack works because:",
a:["Devices ignore network passwords","Phones automatically re-join known SSID names — the attacker broadcasts Airport_Free_Wifi with a stronger signal and your device connects silently","WPA3 fixed this everywhere automatically","Fake APs only work on ancient operating systems"],c:1,
e:"Countermeasures: prefer tethering over unknown networks, keep a VPN always-on as the default for hostile territory, and disable auto-join for anything untrusted." },

{ lvl:2, q:"Argon2id or bcrypt for stored passwords instead of MD5 or SHA-1 — why?",
a:["MD5 is reversible with a decoder tool","Fast hashes let GPUs test billions of guesses per second; password-hashing functions are deliberately slow and memory-hard, making cracking expensive per guess","The old algorithms stopped working entirely","There is no real difference"],c:1,
e:"The design goal is throttling attacker throughput. Salting is also essential — but salting a fast hash is polishing a broken lock." },

{ lvl:2, q:"Ransomware hit, and you have backups. The optimal sequence?",
a:["Restore immediately from the newest backup","Isolate affected hosts, preserve evidence, verify which backups predate the intrusion, then rebuild — restoring without evicting the intruder risks instant re-encryption","Pay the ransom; decryption is guaranteed","Wipe everything at once before investigating"],c:1,
e:"Intruders persist and sometimes corrupt or stage backups. Restore-before-eviction is re-infection, and paying funds the next victim while rarely buying certainty." },

{ lvl:2, q:"Signal's sealed sender reduces:",
a:["Message content leakage","Metadata visible to Signal's own servers, hiding sender identity from the delivery path","Battery drain","Spread of malware in group chats"],c:1,
e:"Content encryption paired with header minimization shows metadata does not have to leak: engineering for privacy rather than merely around it." },

{ lvl:2, q:"The sharpest durable lesson of Log4Shell-type incidents?",
a:["One language ecosystem is uniquely unsafe","Untended dependency trees in ANY ecosystem rot quietly until they detonate — keep a software inventory, pin dependencies, watch advisories, and rehearse a patch-and-rebuild pipeline","Firewalls missed nothing because Java is irrelevant","Only hobby projects suffer dependency decay"],c:1,
e:"Know what you run, watch what it depends on, and rehearse the rebuild before urgency arrives. Dependency maintenance is ongoing fitness, not a crisis activity." },

{ lvl:2, q:"What actually helps a privacy-conscious person most against fingerprinting?",
a:["Installing the maximum number of privacy extensions","Reducing configuration uniqueness — mainstream-ish, consistent, hardened settings instead of a bizarre plugin zoo","Switching browsers every session","Private mode, which rotates fingerprints"],c:1,
e:"Fingerprinting thrives on composite rarity. A one-of-a-kind privacy setup is a barcode; being boringly standard is defensive. Block the scripts and stay unremarkable." },

{ lvl:2, q:"Official distro repositories versus curl pipe to sudo bash from a website:",
a:["Equivalent — same open source either way","Repositories add package signing, curated builds, dependency tracking and security backports; pipe-to-shell executes unknown-to-you code as root in one shot","Star counts on the repository indicate safety","Reading the script after running it makes it safe"],c:1,
e:"Signing chains and reproducible builds raise the cost of mass compromise. Curl-to-root collapses every safeguard into a leap of faith you cannot audit after the fact." },

{ lvl:2, q:"Correct posture when a service you use shows up in a breach dump?",
a:["Panic-delete every account everywhere","Contain it: rotate that service's password, cascade through any reuse, refresh sessions, and use your password manager's reuse report to find exposure","Dismiss breach news as hype","Wait for the service to email you first"],c:1,
e:"Breach indexes are a free early-warning radar if triaged calmly. Breach-monitoring subscriptions on your email turn this from panic into routine maintenance." },

{ lvl:2, q:"Geotagged photos, routine schedules and recognizable backgrounds together threaten:",
a:["Nobody acting rationally","Physical safety through predictability — OSINT can assemble movement patterns, home layout and family routines from individually innocent posts","Only website databases","Device batteries"],c:1,
e:"The mosaic threat: harmless pieces correlate into a map of your life. Delayed posting, geotag removal and background awareness are the standard countermeasures." },

{ lvl:2, q:"Deepfake voice claiming to be your CEO, urgently requesting a transfer. The reliable defense?",
a:["Video calls prove liveness definitively","Pre-agreed out-of-band verification — callback numbers and challenge phrases — with standing skepticism toward urgent, unusual-channel requests","Calling back on the number the caller provides","Trusting caller ID"],c:1,
e:"Deepfakes clone pressure, not your out-of-band rendezvous. A pre-shared procedure defeats synthetic voices wholesale; caller ID and moving pictures do not." },

{ lvl:2, q:"Clipboard-hijacking malware primarily profits by:",
a:["Reading grocery lists","Swapping cryptocurrency addresses in the clipboard during the moment between copy and paste","Timing keystrokes","Extortion via autocorrect"],c:1,
e:"A two-second paste-glance lapse becomes an irreversible transfer. Countermeasure: verify at least the first and last characters against an address book, or scan QR codes from trusted sources." },

{ lvl:2, q:"Correction for the belief: I use a VPN, so I am private while browsing and banking.",
a:["Correct, provided the provider advertises no-logs","A VPN masks transport-level observation only — it does nothing about fingerprinting, logged-in profiling, or DNS unless configured; match tools to problem classes","VPNs break HTTPS","Nothing matters because banks track everything anyway"],c:1,
e:"VPN: transport masking, hostile-network defense, ISP blending. Fingerprinting: browser hardening. Profiling: alias and account hygiene. Censorship: VPN or Tor. Layers, not one ring." },

{ lvl:2, q:"Professional baseline for networked smart devices in homes with children?",
a:["Consumer IoT toys are safe by default","Minimize and segment — treat mic-and-camera devices as adversary hardware: isolate them on the network, prefer local-first open alternatives, and delay cloud-connected childhood gadgets","Regulation solved this already","Explaining risks aloud makes the devices safe"],c:1,
e:"Connected-toy breaches have exposed recordings of children at scale. Network segmentation and refusing insecure categories is the defensible default, not reassurance." },

{ lvl:2, q:"Layered countermeasure for device seizure at borders?",
a:["Frequent password changes","Full-disk encryption plus lock-screen discipline, sanitized travel devices rebuilt minimal before crossing, and duress considerations for forced unlock","Two antivirus suites simultaneously","High-value credentials in one accessible place for emergencies"],c:1,
e:"Seizure scenarios fail first on lock-screen habits and leftover data, not on crypto strength. Travel with a clean minimal device; the vault stays home." },

{ lvl:2, q:"A friend asks: should I root or jailbreak my phone for control? Fair guidance:",
a:["Always — root equals control equals security","Weigh it: unlocking typically weakens verified boot and attestation, breaks banking apps, and fragments updates — decide per threat model; hardened OEM-locked options also exist","Rooting is impossible today","Jailbreaking is universally illegal"],c:1,
e:"Ownership is legitimate, but attestation and update integrity have real security value. Mature answer: pick per threat model, and know that hardened locked configurations are also an owner-controlled path." },

/* ---------- TIER 3 — EXPERT ---------- */
{ lvl:3, q:"Kerckhoffs's principle states:",
a:["Security must reside in the secrecy of the algorithm","A cryptosystem should remain secure even when everything about it is public except the key","Obfuscation equals security","Keys should never rotate"],c:1,
e:"Design openly and assume the adversary reads the design; concentrate secrecy in changeable keys, never in immovable architecture. Security through obscurity fails precisely when tested." },

{ lvl:3, q:"Side-channel attacks (timing, power, cache traces, Spectre-class) teach that:",
a:["Patching fully restores theoretical guarantees","Implementations leak through physical and microarchitectural channels — constant-time code, cache partitioning and hardware mitigations fight a continuing battle","Leaks are purely mathematical","Removing all CPU caches is the only fix"],c:1,
e:"Perfect algorithms can leak through imperfect execution. This is a permanent cat-and-mouse at the hardware boundary — layered mitigations, not one-and-done fixes." },

{ lvl:3, q:"Air-gapped means:",
a:["Bluetooth is disabled","No network connection at all reaches the machine — yet even then, USB-borne malware and electromagnetic emanations remain documented attack surfaces","The firewall default-deny","Wi-Fi off, Ethernet kept"],c:1,
e:"Stuxnet crossed a physical air gap on removable media. A gap reduces attack surface, it does not abolish it — transfer discipline and hardware control remain in scope." },

{ lvl:3, q:"The operational golden rule of compartmentalization:",
a:["Collect everything centrally for future flexibility","Need-to-know: provision access at minimal granularity and keep contexts separated, because correlation across contexts is how investigators and attackers work","Equal access for the team equals equal risk","Share freely within the trusted circle indefinitely"],c:1,
e:"Blast-radius containment. OSINT work lives on cross-context correlation, so identity and context separation is the structural defense, not an administrative nicety." },

{ lvl:3, q:"Steganography differs from cryptography because:",
a:["Steganography is stronger encryption","Steganography hides the existence of the message; cryptography hides its content while the communication itself may remain visible","Encryption always includes hiding layers","Steganography is obsolete"],c:1,
e:"Combined, they deny both content readers and existence observers. Against metadata-correlation adversaries, hiding that communication happened can matter as much as protecting what it said." },

{ lvl:3, q:"OPSEC discipline for public sharing, distilled:",
a:["Post nothing ever, absolute silence","Assess per disclosure — innocuous fragments (timing, location, photo backgrounds) aggregate into harmful mosaics, so post deliberately, with delay and filtered detail","Transparency always builds community","Separate personal and work accounts and you are done forever"],c:1,
e:"Mosaic theory: individually harmless points sum to a devastating pattern. Delayed, detail-filtered disclosure shrinks the analytic window without retreating from public life entirely." },

{ lvl:3, q:"Cold-boot attacks target:",
a:["CPU registers only","Residual data in RAM shortly after power loss — chips cooled and remounted can yield keys from unencrypted memory","BIOS passwords","Cosmic-ray bit flips"],c:1,
e:"Demonstrated academically with compressed-air cooling and memory transfers. Practical mitigations: memory encryption, key wiping on lock, and powered-off rather than sleep during high-risk transit." },

{ lvl:3, q:"IMSI catchers (stingrays) work by:",
a:["Infecting SIM cards","Broadcasting as fake cell towers to force identifier disclosure or cipher downgrade for interception","Factory baseband backdoors","LTE eliminating identifier exposure completely"],c:1,
e:"Cell-site simulators exploit protocol requirements, and devices largely cannot refuse them. Mitigations are partial: airplane mode plus Wi-Fi, newer protocol features, awareness of the residual risk." },

{ lvl:3, q:"Free Software versus open source — the sharpest distinction?",
a:["Free software costs nothing; open source charges licensing fees","Philosophy: free software centers user freedom as an ethical stance; open source centers the development methodology's practical merits — the license sets overlap heavily","They involve categorically different licenses","The terms are exactly interchangeable in meaning"],c:1,
e:"Same territory, different compasses. The framing matters when choosing licenses: copyleft treats freedom preservation as the point; permissive licenses optimize adoption." },

{ lvl:3, q:"The truth about copyleft virality:",
a:["Any contact with GPL code forces a whole corporation's codebase public","Obligations trigger on specific legal relationships — linking and distribution are nuanced (LGPL, AGPL's network clause) and assessed per case, not by folklore","MIT requires publishing your proprietary source","Copyleft forbids commercial use"],c:1,
e:"Compliance mapping beats folklore panic. Understand which actions trigger which obligations per license — for most compliant scenarios the answer is simply providing source for what you distributed or served." },

{ lvl:3, q:"AGPL differs from GPL precisely because:",
a:["It applies only to government agencies","Its network clause closes the SaaS loophole: serving modified software over a network triggers the source obligation even without distributing binaries","It is less restrictive for proprietary combinations","It requires annual license renewal"],c:1,
e:"AGPL answers the web-service era, where GPL's distribution trigger never fired. Some organizations ban it reflexively; compliance is genuinely achievable — the point is knowing what triggers what." },

{ lvl:3, q:"The reproducible-builds movement delivers:",
a:["Independently verifiable binaries: anyone can rebuild from source and compare byte-for-byte, so the shipped artifact provably matches the published code","A marketing buzzword recycled annually","Vendor self-audits treated as final proof","Centralized government certification of builds"],c:1,
e:"It replaces trust-me with verify-it-yourself — and only open ecosystems can offer it, since closed binaries are unverifiable by definition. Arguably FOSS's quietest security superpower." },

{ lvl:3, q:"Forward-secure ratcheting (the Double Ratchet) primarily serves:",
a:["Preventing retroactive decryption: compromise of current keys does not expose previously captured messages, and session keys advance continuously","Higher message throughput","Server storage savings","Preventing screenshots"],c:1,
e:"Key evolution bounds the blast radius of any single key compromise in both directions. It is resilience engineering: assume exposure will eventually happen, and cap what it can reveal." }

];

/* ==================== engine ==================== */

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let deck = [], xp = 0, streak = 0, bestStreak = 0, correctCount = 0, idx = 0, answered = false, order = [];
let seenIds = new Set();            // no repeats between runs until the pool is exhausted

function rank(x) {
  let r = RANKS[0];
  for (const k of RANKS) if (x >= k.xp) r = k;
  return r;
}

function buildDeck() {
  const pools = [[], [], [], []];
  QUESTIONS.forEach((q, i) => pools[q.lvl].push(i));

  // drop already-seen questions; reset everything if any tier runs dry
  for (let l = 0; l < 4; l++) {
    if (pools[l].filter(i => !seenIds.has(i)).length < PER_LEVEL_COUNT[l]) {
      seenIds.clear();
      break;
    }
  }

  deck = [];
  for (let l = 0; l < 4; l++) {
    const fresh = pools[l].filter(i => !seenIds.has(i));
    const picks = shuffle(fresh).slice(0, PER_LEVEL_COUNT[l]);
    picks.forEach(i => { deck.push(QUESTIONS[i]); seenIds.add(i); });
  }
  deck = shuffle(deck);                       // interleave difficulties
}

function startGame() {
  buildDeck();
  xp = 0; streak = 0; bestStreak = 0; correctCount = 0; idx = 0;
  document.getElementById("intro").classList.add("hidden");
  document.getElementById("final").classList.add("hidden");
  document.getElementById("game").classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  answered = false;
  const q = deck[idx];
  order = shuffle(q.a.map((_, i) => i));       // answer order shuffled per run

  const lvlName = LEVEL_NAMES[q.lvl];
  document.getElementById("qMeta").innerHTML =
    "[" + (idx + 1) + "/" + deck.length + "] <span class='lvl-tag lvl-" + q.lvl + "'>" + lvlName + "</span> · xp " + xp;
  document.getElementById("qText").textContent = q.q;
  document.getElementById("explain").style.display = "none";
  document.getElementById("nextBtn").style.display = "none";
  updateHUD();

  const box = document.getElementById("answers");
  box.innerHTML = "";
  order.forEach(function(origIdx) {
    const b = document.createElement("button");
    b.textContent = q.a[origIdx];
    b.onclick = function() { answer(origIdx, b); };
    box.appendChild(b);
  });
}

function answer(origIdx, btn) {
  if (answered) return;
  answered = true;
  const q = deck[idx];
  const buttons = Array.prototype.slice.call(document.getElementById("answers").children);
  buttons.forEach(function(b) { b.disabled = true; });

  // highlight the true answer wherever the shuffle placed it
  const trueBtn = buttons[order.indexOf(q.c)];
  trueBtn.classList.add("correct");

  const ok = origIdx === q.c;
  if (ok) {
    streak++;
    bestStreak = Math.max(bestStreak, streak);
    correctCount++;
    const bonus = Math.min(streak - 1, 4) * 2;
    xp += BASE_XP[q.lvl] + bonus;
  } else {
    btn.classList.add("wrong");
    streak = 0;
  }

  const ex = document.getElementById("explain");
  ex.className = "explain" + (ok ? "" : " bad");
  ex.innerHTML = "<div class='verdict'>" +
    (ok ? "✔ Correct!" : "✘ Trapped you.") +
    (streak >= 3 ? " 🔥 Streak ×" + streak : "") +
    "</div>" + q.e;
  ex.style.display = "block";

  const next = document.getElementById("nextBtn");
  next.textContent = idx === deck.length - 1 ? "See final rank 🏁" : "Next ▶";
  next.style.display = "block";
  updateHUD();
}

function nextQuestion() {
  idx++;
  if (idx >= deck.length) return finish();
  renderQuestion();
}

function updateHUD() {
  const r = rank(xp);
  const top = RANKS[RANKS.length - 1].xp + 60;
  const next = RANKS.find(function(k) { return k.xp > xp; });
  const nextXp = next ? next.xp : top;
  document.getElementById("rankLabel").textContent = "RANK " + RANKS.indexOf(r) + " · " + r.name;
  document.getElementById("xpLabel").textContent = "XP: " + xp + " / " + top;
  document.getElementById("streakLabel").textContent = streak >= 2 ? "🔥 streak ×" + streak : "";
  document.getElementById("xpBar").style.width = Math.min(100, (xp / nextXp) * 100) + "%";
}

const FINAL_TIPS = [
  "Unique passphrase per account, managed by a password manager — zero reuse",
  "Phishing-resistant 2FA (passkeys / authenticator app) on email, banking, everything critical",
  "Patch promptly; follow advisories for what you run",
  "Alias emails + minimal PII at signup — break the profile-stitching chain",
  "3-2-1 backups with one offline, off-site copy",
  "Signed downloads verified out-of-band — checksums alone are not authenticity",
  "Threat-model first, tools second: know WHO you are hiding WHAT from",
  "Support, audit and contribute to FLOSS — transparency is a shared defense"
];

function finish() {
  document.getElementById("game").classList.add("hidden");
  document.getElementById("final").classList.remove("hidden");
  const r = rank(xp);
  const pct = Math.round((correctCount / deck.length) * 100);
  document.getElementById("finalBadge").textContent = r.badge;
  document.getElementById("finalRank").textContent = r.name;
  document.getElementById("finalScore").textContent =
    xp + " XP · " + correctCount + "/" + deck.length + " correct (" + pct + "%) · best streak ×" + bestStreak;
  const tips = document.getElementById("finalTips");
  tips.innerHTML = "";
  FINAL_TIPS.forEach(function(t) {
    const li = document.createElement("li");
    li.textContent = t;
    tips.appendChild(li);
  });
}
