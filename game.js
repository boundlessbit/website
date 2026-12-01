"use strict";

/* ---- Idioma ---------------------------------------------------------------
   1) ?lang=pt-PT|en-US no URL (app.js passa o idioma ativo ao abrir o modal)
   2) localStorage "lang" (mesma origem — herda a escolha do site)
   3) idioma do navegador                                                     */
function detectLang() {
  const p = new URLSearchParams(location.search).get("lang");
  if (p === "pt-PT" || p === "en-US") return p;
  try {
    const s = localStorage.getItem("lang");
    if (s === "pt-PT" || s === "en-US") return s;
  } catch (_) { /* armazenamento bloqueado */ }
  return navigator.language && navigator.language.toLowerCase().startsWith("pt")
    ? "pt-PT" : "en-US";
}

const LANG = detectLang();
const L = LANG.startsWith("pt") ? "pt" : "en";
document.documentElement.lang = LANG;

/* ---- Textos de interface -------------------------------------------------- */
const UI = {
  "pt-PT": {
    docTitle: "Zero → Hero · Jogo de Higiene Digital",
    introP1: "Um desafio <strong>nunca-igual</strong> de higiene digital, privacidade, segurança, liberdade e FLOSS. A ordem das perguntas, a ordem das respostas e a mistura de dificuldade são reembaralhadas a cada ronda — muitas respostas parecem certas, mas só uma <em>realmente</em> é. Lê com atenção.",
    introP2: "Sacode <strong>20 perguntas aleatórias</strong> de um cofre em crescimento, ganha XP escalado pela dificuldade, acumula bónus de sequência e sobe de <strong>Ovelha Perdida</strong> a <strong>Herói Digital</strong>. Cada resposta explica <em>porquê</em>.",
    introTagline: "«Sem privacidade, não existe liberdade; sem liberdade, nenhuma segurança merece ser desejada.»",
    btnStart: "▶ Sacode a tua missão",
    rankPrefix: "POSTO ", streakOn: "🔥 sequência ×",
    verdictOk: "✔ Correto!", verdictBad: "✘ Caíste na armadilha.",
    streakSuffix: " 🔥 Sequência ×", nextBtn: "Próxima ▶", finalBtn: "Ver posto final 🏁",
    scoreFmt: (xp, ok, total, pct, best) => xp + " XP · " + ok + "/" + total + " certas (" + pct + "%) · melhor sequência ×" + best,
    tipsTitle: "O teu checklist de herói — aplica-o hoje:",
    btnRestart: "↻ Nova missão",
    credit: "Criado para <a href=\"https://ethics.click/\">ethics.click</a> · segurança, privacidade &amp; liberdade através da educação"
  },
  "en-US": {
    docTitle: "Zero → Hero · Digital Hygiene Game",
    introP1: "A <strong>never-the-same</strong> challenge on digital hygiene, privacy, security, freedom and FLOSS. Question order, answer order and difficulty mix are reshuffled every run — many answers look right, but only one <em>really</em> is. Read carefully.",
    introP2: "You draw <strong>20 random questions</strong> from a growing vault, earn XP scaled by difficulty, stack streak bonuses, and climb from <strong>Lost Sheep</strong> to <strong>Digital Hero</strong>. Every answer explains <em>why</em>.",
    introTagline: "\"Without privacy, there is no freedom; without freedom, there is no security worth having.\"",
    btnStart: "▶ Draw your mission",
    rankPrefix: "RANK ", streakOn: "🔥 streak ×",
    verdictOk: "✔ Correct!", verdictBad: "✘ Trapped you.",
    streakSuffix: " 🔥 Streak ×", nextBtn: "Next ▶", finalBtn: "See final rank 🏁",
    scoreFmt: (xp, ok, total, pct, best) => xp + " XP · " + ok + "/" + total + " correct (" + pct + "%) · best streak ×" + best,
    tipsTitle: "Your hero checklist — apply it today:",
    btnRestart: "↻ Run a fresh mission",
    credit: "Built for <a href=\"https://ethics.click/\">ethics.click</a> · security, privacy &amp; freedom through education"
  }
};
const T = UI[LANG];

/* Ligações dos botões (CSP: nada de onclick inline no HTML) */
document.getElementById("btnStart").addEventListener("click", startGame);
document.getElementById("btnRestart").addEventListener("click", startGame);
document.getElementById("nextBtn").addEventListener("click", nextQuestion);

const PER_LEVEL_COUNT = [5, 5, 5, 5];
const LEVEL_NAMES = {
  "pt-PT": ["aquecimento", "higiene", "avançado", "expert"],
  "en-US": ["warm-up", "hygiene", "hard", "expert"]
};
const BASE_XP = [10, 14, 18, 22];

const RANKS = [
  { xp: 0,   badge: "🐑", name: { pt: "Ovelha Perdida", en: "Lost Sheep"   } },
  { xp: 80,  badge: "🐾", name: { pt: "Filhote Atento", en: "Aware Cub"    } },
  { xp: 180, badge: "🛡️", name: { pt: "Guardião",       en: "Guardian"     } },
  { xp: 300, badge: "🔒", name: { pt: "Sentinela",      en: "Sentinel"     } },
  { xp: 420, badge: "👻", name: { pt: "Fantasma",       en: "Ghost"        } },
  { xp: 540, badge: "🦸", name: { pt: "Herói Digital",  en: "Digital Hero" } }
];

/* ==================== perguntas ==================== */

const QUESTIONS = [

/* ---------- ESCALÃO 0 — AQUECIMENTO ---------- */
{ lvl:0, c:1,
  q:{ pt:"Chega um email: “Confirme a sua conta AGORA ou perde o acesso.” O remetente mostra service@accounts-security-verify.com. Qual é a atitude correta?", en:"An email arrives: 'Confirm your account NOW or lose access.' The sender shows service@accounts-security-verify.com. What is the correct move?" },
  a:[{ pt:"Clicar — o domínio contém todas as palavras certas", en:"Click — the domain contains all the right words" },
     { pt:"Escrever o endereço real do serviço e iniciar sessão a partir daí", en:"Type the service's real address yourself and log in from there" },
     { pt:"Responder a pedir prova antes de clicar", en:"Reply asking for proof before clicking" },
     { pt:"Reencaminhar aos colegas como aviso, incluindo o link", en:"Forward it to colleagues as a warning, including the link" }],
  e:{ pt:"Os atacantes enchem domínios falsos com palavras-chave da marca. Palavras-chave não provam nada — caracteres semelhantes tornam os domínios-isco fáceis. Navegue manualmente e reporte o email.", en:"Attackers stuff brand keywords into fake domains. Keywords prove nothing — look-alike characters make decoy domains easy. Navigate manually and report the mail." } },

{ lvl:0, c:1,
  q:{ pt:"Qual afirmação sobre palavras-passe está efetivamente correta?", en:"Which statement about passwords is actually correct?" },
  a:[{ pt:"Substituir letras por símbolos (p@ssw0rd) torna a adivinhação exponencialmente mais difícil", en:"Replacing letters with symbols (p@ssw0rd) makes guessing exponentially harder" },
     { pt:"Uma frase-passe longa e única supera uma curta e complexa, e a reutilização é o verdadeiro assassino", en:"A longer unique passphrase beats a short complex one, and reuse is the real killer" },
     { pt:"Mudar palavras-passe a cada 30 dias evita, de forma mensurável, brechas", en:"Changing passwords every 30 days measurably prevents breaches" },
     { pt:"Palavras-passe longas são inúteis quando se tem 2FA", en:"Long passwords are pointless once you have 2FA" }],
  e:{ pt:"A orientação moderna (NIST SP 800-63) abandonou a rotação forçada — que produz variantes fracas. O que importa é comprimento mais unicidade por conta, e um gestor de palavras-passe trata de ambos sem esforço.", en:"Modern guidance (NIST SP 800-63) dropped forced rotation — it breeds weak variants. Length plus uniqueness per account is what matters, and a password manager handles both effortlessly." } },

{ lvl:0, c:1,
  q:{ pt:"Contra o que protege realmente ativar 2FA?", en:"What does enabling 2FA actually protect you from?" },
  a:[{ pt:"Malware já em execução no seu dispositivo", en:"Malware already running on your device" },
     { pt:"Alguém que roubou ou pescou apenas a sua palavra-passe", en:"Someone who stole or phished your password alone" },
     { pt:"Sites lentos", en:"Slow websites" },
     { pt:"Palavras-passe Wi-Fi fracas", en:"Weak Wi-Fi passwords" }],
  e:{ pt:"Um segundo fator neutraliza o roubo de credenciais, o vetor de ataque mais comum. Não faz nada contra malware no seu próprio dispositivo com uma sessão ativa — esse é outro modelo de ameaça.", en:"A second factor neutralizes credential theft, the most common attack path. It does nothing against malware on your own device holding an active session — that is a different threat model." } },

{ lvl:0, c:1,
  q:{ pt:"O hábito mais seguro relativamente a atualizações de software é:", en:"The safest habit regarding software updates is:" },
  a:[{ pt:"Esperar alguns meses para outros descobrirem os bugs primeiro", en:"Waiting a few months so others find the bugs first" },
     { pt:"Aplicar prontamente as atualizações de segurança no SO, navegadores e apps críticas", en:"Applying security updates promptly on OS, browsers and critical apps" },
     { pt:"Desligar as atualizações automáticas porque reiniciar incomoda", en:"Turning off auto-update because restarts are annoying" },
     { pt:"Reinstalar o SO sempre que surge uma atualização", en:"Reinstalling your OS whenever an update appears" }],
  e:{ pt:"As cadeias de intrusão exploram maioritariamente falhas conhecidas e já corrigidas. Esperar expõe-o precisamente quando a exploração em massa está ativa.", en:"Breach chains overwhelmingly exploit known, already-patched holes. Waiting leaves you exposed exactly when mass exploitation is active." } },

{ lvl:0, c:1,
  q:{ pt:"Um amigo envia um link estranho: “lol isto és tu??” Melhor resposta?", en:"A friend sends a weird link: lol is this you?? Best response?" },
  a:[{ pt:"Clicar — amigos não enviam links perigosos", en:"Click it — friends do not send dangerous links" },
     { pt:"Tratar como isco de conta comprometida: verificar por outro canal, não clicar, reportar", en:"Treat it as compromised-account bait: verify through another channel, do not click, report" },
     { pt:"Clicar no PC, onde tenho antivírus", en:"Click on your PC where you have antivirus" },
     { pt:"Responder sim e esperar por detalhes", en:"Reply yes and wait for details" }],
  e:{ pt:"Contas comprometidas enviam links envenenados constantemente. Verificação fora de banda antes de qualquer clique é uma das defesas mais baratas que existem.", en:"Compromised accounts send poisoned links constantly. Out-of-band verification before any click is one of the cheapest defenses in existence." } },

{ lvl:0, c:1,
  q:{ pt:"Fazer cópias de segurança com a regra 3-2-1 significa:", en:"Backing up with the 3-2-1 rule means:" },
  a:[{ pt:"3 palavras-passe, 2 dispositivos, 1 nuvem", en:"3 passwords, 2 devices, 1 cloud" },
     { pt:"3 cópias dos dados, em 2 tipos diferentes de suporte, com 1 cópia fora do local", en:"3 copies of data, on 2 different kinds of media, with 1 copy off-site" },
     { pt:"Backup 3 vezes ao dia durante 21 dias", en:"Backup 3 times a day for 21 days" },
     { pt:"3 contas em 2 nuvens mais 1 pen USB permanentemente ligada", en:"3 accounts on 2 clouds plus 1 USB stick left permanently plugged in" }],
  e:{ pt:"O ransomware cifra tudo o que alcança, incluindo uma pen USB permanentemente ligada. Diversidade de suportes e pelo menos uma cópia offline e fora do local derrotam os modos de falha comuns.", en:"Ransomware encrypts everything reachable, including a permanently attached USB stick. Media diversity and at least one offline, off-site copy defeat the common failure modes." } },

{ lvl:0, c:1,
  q:{ pt:"Numa rede Wi-Fi pública, o cadeado HTTPS garante:", en:"On a public Wi-Fi network, the HTTPS padlock guarantees:" },
  a:[{ pt:"Que a própria rede é fiável", en:"The network itself is trustworthy" },
     { pt:"Apenas que a ligação a esse site específico é cifrada — nada sobre a rede ou o resto do seu tráfego", en:"Only that the connection to that specific site is encrypted — nothing about the network or your other traffic" },
     { pt:"Que ninguém vê que sites visita", en:"Nobody can see which sites you visit" },
     { pt:"Que a página de login do portal cativo é segura", en:"That the captive-portal login page is safe" }],
  e:{ pt:"O cadeado é por ligação, e um cadeado válido num site de phishing cifra-o diretamente até ao phisher. Também esconde o conteúdo, não os destinos — DNS e SNI podem ainda revelar onde navega.", en:"The padlock is per-connection, and a valid lock on a phishing site encrypts you straight to the phisher. It also hides content, not destinations — DNS and SNI can still leak where you browse." } },

{ lvl:0, c:1,
  q:{ pt:"Qual é a abordagem mais saudável às permissões de aplicações?", en:"Which is the healthiest approach to app permissions?" },
  a:[{ pt:"Conceder tudo o que pedirem, revogar só se algo se portar mal", en:"Grant everything requested, revoke only if something misbehaves" },
     { pt:"Conceder apenas o que uma funcionalidade claramente exige — uma lanterna precisa do flash, não dos seus contactos", en:"Grant only what a feature clearly needs — a torch app needs the flash, not your contacts" },
     { pt:"Negar tudo para sempre em todas as apps", en:"Deny everything forever for all apps" },
     { pt:"Conceder livremente a apps open source, porque são de confiança", en:"Grant freely to open-source apps since they can be trusted" }],
  e:{ pt:"A acumulação de permissões é vigilância silenciosa, e open source não imuniza contra código descuidado. Concessões mínimas mais auditorias periódicas é a higiene de base.", en:"Permission creep is silent surveillance, and open source does not immunize against sloppy code. Minimal grants plus periodic audits is baseline hygiene." } },

{ lvl:0, c:1,
  q:{ pt:"Password123! versus correct-horse-battery-staple: por que razão a segunda resiste melhor a cracking?", en:"Password123! versus correct-horse-battery-staple: why does the second resist cracking better?" },
  a:[{ pt:"Espaços são caracteres ilegais para os crackers", en:"Spaces are illegal characters for crackers" },
     { pt:"A entropia cresce com o comprimento e a imprevisibilidade, não com símbolos espalhados", en:"Entropy scales with length and unpredictability, not with symbol sprinkles" },
     { pt:"Contém palavras reais, portanto as rainbow tables ignoram-na", en:"It contains real words, so rainbow tables ignore it" },
     { pt:"É mais curta, portanto o brute-force salta-a", en:"It is shorter, so brute-force loops skip it" }],
  e:{ pt:"Os crackers experimentam primeiro palavras de dicionário com substituições comuns. Quatro palavras comuns aleatórias dão enorme comprimento a custo memorizável; polvilhar símbolos quase não conta contra ataques modernos baseados em regras.", en:"Crackers try dictionary words plus common substitutions first. Four random common words give huge length at human-memorable cost; symbol-sprinkling adds almost nothing against modern rule-based attacks." } },

{ lvl:0, c:1,
  q:{ pt:"Melhor resposta a um “Ganhaste! Basta pagar uma pequena taxa de envio”?", en:"Best response to a 'You have won! Just pay a small shipping fee' message?" },
  a:[{ pt:"Pagar — pequenas taxas são atrito legítimo", en:"Pay — small fees are legitimate friction" },
     { pt:"Reconhecer o padrão: prémio inesperado mais pagamento adiantado é igual a fraude — reportar e apagar", en:"Recognize the pattern: unexpected prize plus upfront payment equals fraud — report and delete" },
     { pt:"Verificar primeiro se a taxa parece razoável", en:"Check whether the fee seems reasonable first" },
     { pt:"Partilhar o endereço para o prémio chegar", en:"Share your address so the prize can arrive" }],
  e:{ pt:"Pagamento adiantado por prémios inesperados é um dos golpes mais antigos jamais digitalizados. Os seus dados pessoais são a segunda moeda que eles colhem — recusar protege ambos.", en:"Upfront payment for unexpected winnings is one of the oldest cons ever digitized. Your personal data is the second currency they harvest — declining protects both." } },

{ lvl:0, c:1,
  q:{ pt:"Uma brecha expôs a sua palavra-passe reutilizada. A forma mais rápida de limitar o dano?", en:"A breach leaked your reused password. The fastest way to limit the damage?" },
  a:[{ pt:"Mudá-la só no site violado", en:"Change it on the breached site only" },
     { pt:"Mudá-la em todo o lado onde foi reutilizada, começando pelo email, banca e contas com 2FA", en:"Change it everywhere it was reused, starting with email, banking and 2FA-protected accounts" },
     { pt:"Apagar por completo a conta violada", en:"Delete the breached account entirely" },
     { pt:"Esperar primeiro que o site notifique", en:"Wait for the site to notify you first" }],
  e:{ pt:"Bots de credential-stuffing disparam palavras-passe vazadas contra milhares de sites em poucas horas. A sua caixa de entrada é a chave-mestra de todos os resets — tem sempre prioridade.", en:"Credential-stuffing bots fire leaked passwords at thousands of sites within hours. Your inbox is the master key to every reset — it always gets priority." } },

{ lvl:0, c:1,
  q:{ pt:"O modo anónimo/incognito, sobretudo:", en:"Incognito or private browsing mode primarily:" },
  a:[{ pt:"Torna-o anónimo online", en:"Makes you anonymous online" },
     { pt:"Mantém a navegação fora do histórico do seu próprio dispositivo — nada mais", en:"Keeps browsing off your own device history — nothing more" },
     { pt:"Cifra o seu tráfego face ao ISP", en:"Encrypts your traffic from the ISP" },
     { pt:"Bloqueia todos os rastreadores e anúncios", en:"Blocks all trackers and ads" }],
  e:{ pt:"Continua a ser o mesmo IP, mesma impressão digital e mesmos perfis autenticados, para os sites e para o operador da rede. É higiene local, não privacidade face à rede.", en:"You remain the same IP, same fingerprint and same logged-in profiles to sites and to your network operator. It is local hygiene, not privacy from the network." } },

/* ---------- ESCALÃO 1 — HIGIENE ---------- */
{ lvl:1, c:1,
  q:{ pt:"Por que preferem os praticantes de segurança apps de autenticação ou passkeys a códigos SMS?", en:"Why do security practitioners prefer authenticator apps or passkeys over SMS codes?" },
  a:[{ pt:"SMS falha durante tempestades", en:"SMS crashes during storms" },
     { pt:"SIM-swapping permite aos atacantes redirecionar os seus códigos, e o SMS viaja por sistemas de sinalização com fraca reputação de segurança", en:"SIM-swapping lets attackers redirect your codes, and SMS travels over signaling systems with a poor security record" },
     { pt:"Códigos SMS expiram depressa demais", en:"SMS codes expire too quickly" },
     { pt:"TOTP funciona sem o seu telefone", en:"TOTP works without your phone" }],
  e:{ pt:"Fraude de port-out e SIM-swap é barata e rotineira. Códigos de app e, muito melhor, passkeys vinculadas à origem eliminam toda essa classe de ataque.", en:"Port-out and SIM-swap fraud is cheap and routine. App codes and, far better, origin-bound passkeys remove that entire attack class." } },

{ lvl:1, c:1,
  q:{ pt:"Usar emails-alias por serviço (loja-x@, banco-y@) compra sobretudo:", en:"Using alias emails per service (shop-x@, bank-y@) mainly buys you:" },
  a:[{ pt:"Entrega de email mais rápida", en:"Faster email delivery" },
     { pt:"Contenção de brechas mais quebrar a chave-de-junção que permite às empresas coser o seu perfil entre serviços", en:"Breach containment plus breaking the join-key that lets companies stitch your profile across services" },
     { pt:"Melhor filtragem de spam na caixa principal", en:"Better spam filtering on the main mailbox" },
     { pt:"Anonimato legal em todos os contextos", en:"Legal anonymity in all contexts" }],
  e:{ pt:"Um alias vazado diz-lhe exatamente quem o vendeu, e pode matá-lo. Aliases quebram a correlação entre serviços sem fingir anonimato legal.", en:"One leaked alias tells you exactly who sold you out, and you can kill it. Aliases break cross-service correlation without pretending you are legally anonymous." } },

{ lvl:1, c:1,
  q:{ pt:"Por que são os metadados (quem, quando, com que frequência, de onde) perigosos mesmo com conteúdo cifrado ponta-a-ponta?", en:"Why is metadata (who, when, how often, from where) dangerous even with end-to-end encrypted content?" },
  a:[{ pt:"Não são — é medo gratuito", en:"It is not — that is fearmongering" },
     { pt:"A análise de tráfego reconstrói relações, rotinas e redes sem ler uma única palavra", en:"Traffic analysis reconstructs your relationships, routines and networks without reading a single word" },
     { pt:"Metadados expõem palavras-passe", en:"Metadata exposes your passwords" },
     { pt:"Algoritmos de cifragem vazam metadados no ciphertext", en:"Encryption algorithms leak metadata into ciphertext" }],
  e:{ pt:"Cifragem forte protege a carta, nunca o envelope. Grafos de contactos, padrões temporais e análise de frequência identificam pessoas com precisão desconcertante.", en:"Strong encryption protects the letter, never the envelope. Contact graphs, timing patterns and frequency analysis identify people with unsettling precision." } },

{ lvl:1, c:1,
  q:{ pt:"Limpar cookies regularmente melhora a privacidade. Qual é a contrapartida?", en:"Clearing cookies regularly improves privacy. What is the catch?" },
  a:[{ pt:"Os cookies regeneram-se instantaneamente só a partir do seu IP", en:"Cookies instantly regenerate from your IP alone" },
     { pt:"O rastreio recai na fingerprinting — e um navegador recentemente limpo e perfeitamente padronizado pode ser MAIS identificável do que um usado", en:"Tracking falls back to fingerprinting — and a freshly scripted, configuration-perfect browser can be MORE identifiable than a stale one" },
     { pt:"Limpar cookies torna-os maiores na próxima vez", en:"Clearing cookies makes them larger next time" },
     { pt:"Não há contrapartida; resolve o rastreio", en:"There is no catch; it solves tracking" }],
  e:{ pt:"Higiene anti-fingerprinting — menos extensões, definições mais padrão, bloqueio de scripts de rastreio a montante — supera a obsessão por apagar cookies. Combata a recolha, não só o armazenamento.", en:"Anti-fingerprinting hygiene — fewer extensions, more standard settings, blocking tracker scripts upstream — beats obsessive cookie deletion. Fight the collection, not just the storage." } },

{ lvl:1, c:1,
  q:{ pt:"Verificar um download contra um checksum SHA-256 publicado no site do projeto é boa prática. Contra o que NÃO protege?", en:"Verifying a download against a SHA-256 checksum published on the project site is good practice. What does it NOT protect against?" },
  a:[{ pt:"Corrupção aleatória de bits durante o download", en:"Random bit corruption during download" },
     { pt:"Uma compromissão do mesmo servidor que aloja o ficheiro e o checksum", en:"A compromise of the same server hosting both the file and the checksum" },
     { pt:"Receber a versão errada", en:"Getting the wrong version" },
     { pt:"Truncamento acidental", en:"Accidental truncation" }],
  e:{ pt:"Checksums provam integridade, não autenticidade. Quem controla a página que imprime o hash pode recalculá-lo — por isso assinaturas de uma chave de confiança obtida por outro canal é que contam.", en:"Checksums prove integrity, not authenticity. Whoever controls the page printing the hash can recompute it — which is why signatures from a separately obtained trusted key matter." } },

{ lvl:1, c:1,
  q:{ pt:"A randomização de endereços MAC nos telefones existe porque:", en:"MAC address randomization on phones exists because:" },
  a:[{ pt:"Endereços MAC abrandam o Wi-Fi", en:"MAC addresses slow down Wi-Fi" },
     { pt:"Um MAC fixo permite às redes mapear passivamente os seus movimentos entre locais e ao longo do tempo, desanonimizando dispositivos supostamente anónimos", en:"A fixed MAC lets networks passively map your movements across locations and time, de-anonymizing supposedly anonymous devices" },
     { pt:"MACs duplicados fazem crash aos routers", en:"Duplicate MACs crash routers" },
     { pt:"Poupa bateria", en:"It saves battery" }],
  e:{ pt:"Pedidos probe denunciam presença; análises de retalho e rastreio de localização exploraram MACs estáveis durante anos. A randomização roda esse identificador por rede.", en:"Probe requests betray presence; retail analytics and location tracking exploited stable MACs for years. Randomization rotates that identifier per network." } },

{ lvl:1, c:1,
  q:{ pt:"Boa higiene de extensões de navegador significa sobretudo:", en:"Good browser-extension hygiene means mainly:" },
  a:[{ pt:"Instalar muitas populares — força em número", en:"Installing many popular ones — strength in numbers" },
     { pt:"As menos possível, de autores verificados; qualquer extensão pode ler e reescrever cada página que visita", en:"As few as possible, from verified authors; every extension can read and rewrite every page you visit" },
     { pt:"Rodar extensões mensalmente", en:"Rotating extensions monthly" },
     { pt:"Instalar só extensões com mais de um milhão de utilizadores", en:"Only installing extensions with over a million users" }],
  e:{ pt:"Extensões são código não revisto com poder ao nível da página, e historicamente populares foram vendidas ou sequestradas e tornadas maliciosas. Volume é risco, não proteção.", en:"Extensions are unreviewed code with page-level power, and historically popular ones have been sold or hijacked and turned malicious. Volume is risk, not protection." } },

{ lvl:1, c:1,
  q:{ pt:"Sistemas Android endurecidos e de-Googled (estilo GrapheneOS) oferecem ao utilizador médio:", en:"Hardened, de-Googled Android systems (GrapheneOS-style) offer the average user:" },
  a:[{ pt:"Imunidade mágica a todo o malware", en:"Magical immunity to all malware" },
     { pt:"Menor superfície proprietária de telemetria, patches de segurança mais rápidos desacoplados dos prazos do fabricante, e componentes auditáveis onde a fonte está disponível", en:"A smaller proprietary telemetry surface, faster security patches decoupled from vendor timelines, and auditable components where source is available" },
     { pt:"Apps a correr duas vezes mais depressa", en:"Apps that run twice as fast" },
     { pt:"Dispensa de precisar de 2FA", en:"Relief from ever needing 2FA" }],
  e:{ pt:"Quem promete imunidade está a vender algo. Os benefícios reais são menos fluxos de dados opacos e ciclos de correção mais longos e independentes — com verified boot intacto.", en:"Anyone promising immunity is selling something. The real benefits are fewer opaque dataflows and longer, independent patch lifetimes — with verified boot intact." } },

{ lvl:1, c:1,
  q:{ pt:"Minimização de PII ao registar-se numa newsletter ou loja significa:", en:"PII minimization when signing up for a newsletter or shop means:" },
  a:[{ pt:"Usar o nome legal, por transparência", en:"Using your legal name for transparency" },
     { pt:"Dar apenas o que o serviço realmente precisa — um email-alias, um pseudónimo lícito onde permitido, e nunca um número de telefone para um mero login", en:"Giving only what the service truly needs — an aliased email, a lawful pseudonym where allowed, and never a phone number for a mere login" },
     { pt:"Fornecer dados extra para desbloquear melhores ofertas", en:"Providing extra data to unlock better deals" },
     { pt:"Usar sempre o número de identificação nacional para verificação", en:"Always using your national ID number for verification" }],
  e:{ pt:"As organizações recolhem porque podem, não porque precisam. O princípio da minimização de dados (pense no artigo 5.º do RGPD) reduz a responsabilidade deles e a sua exposição.", en:"Organizations collect because they can, not because they need to. The data-minimization principle (think GDPR Article 5) cuts both their liability and your exposure." } },

{ lvl:1, c:1,
  q:{ pt:"Com um gestor de palavras-passe sincronizado na nuvem, o que deve realmente preocupar é:", en:"With a cloud-synced password manager, the thing to actually worry about is:" },
  a:[{ pt:"O fornecedor ler secretamente os cofres em texto claro", en:"The provider secretly reading vaults in cleartext" },
     { pt:"O caminho de recuperação — um segredo de recuperação fraco, ou a palavra-passe mestra reutilizada noutro sítio que vazou", en:"The recovery path — a weak recovery secret, or your master password reused somewhere else that leaked" },
     { pt:"A latência de sincronização entre dispositivos", en:"Sync latency between devices" },
     { pt:"O tamanho do ficheiro do cofre", en:"Vault file size" }],
  e:{ pt:"Cofres zero-knowledge são construídos para o fornecedor não os conseguir ler. Os atacantes contornam a criptografia: phishing do desbloqueio ou uma palavra-passe mestra reutilizada. Nunca reutilize a mestra.", en:"Zero-knowledge vaults are built so the provider cannot read them. Attackers go around the crypto: phishing the unlock or exploiting a reused master password. Never reuse the master." } },

{ lvl:1, c:1,
  q:{ pt:"A lição mais justa da tentativa de backdoor no xz-utils (2024)?", en:"The fairest lesson from the xz-utils backdoor attempt (2024)?" },
  a:[{ pt:"Open source é demasiado perigoso para confiar", en:"Open source is too dangerous to trust" },
     { pt:"O open source funcionou: um ataque de engenharia social à confiança nos mantenedores foi apanhado pelo escrutínio da comunidade antes da implantação em massa", en:"Open source worked: a maintainer-trust social-engineering attack was caught by community scrutiny before mass deployment" },
     { pt:"Infetou todos os servidores Linux durante a noite", en:"It infected all Linux servers overnight" },
     { pt:"Era indetetável por construção", en:"It was undetectable by design" }],
  e:{ pt:"Confiar em contribuidores simpáticos é o elo fraco — mas o processo aberto permitiu descoberta rápida, atribuição e correção global em dias. Processos fechados não dão nem a visibilidade do risco nem o resgate.", en:"Trusting friendly contributors is the weak link — but the open process enabled rapid discovery, attribution and a global fix within days. Closed processes give you neither the risk visibility nor the rescue." } },

{ lvl:1, c:1,
  q:{ pt:"Apagar uma publicação antiga que vazou dados pessoais consegue:", en:"Deleting an old post that leaked personal details achieves:" },
  a:[{ pt:"Remoção completa — apagar elimina as cópias em cache em todo o lado", en:"Complete removal — deletion erases cached copies everywhere" },
     { pt:"Uma redução real da exposição futura, embora arquivos, scrapers e caches possam reter cópias indefinidamente", en:"A real reduction of future exposure, though archives, scrapers and caches may retain copies indefinitely" },
     { pt:"Nada depois de indexado", en:"Nothing at all once indexed" },
     { pt:"Limpeza automática de todos os backups de bases de dados ao abrigo do RGPD", en:"Automatic scrubbing of all database backups under GDPR" }],
  e:{ pt:"Apagar reduz a sua superfície de ataque futura; não desfaz o passado. É precisamente por isso que a prevenção — publicação atrasada, filtragem de detalhes — supera a remediação.", en:"Deletion shrinks your future attack surface; it does not unwind the past. That is exactly why prevention — delayed posting, detail filtering — beats remediation." } },

{ lvl:1, c:1,
  q:{ pt:"Em termos de 2FA, o que significa realmente à prova de phishing?", en:"In 2FA terms, what does phishing-resistant actually mean?" },
  a:[{ pt:"Códigos longos suficientes para resistir a brute force", en:"Codes long enough to resist brute force" },
     { pt:"O fator está vinculado à origem e não pode ser repetido ao atacante num domínio-irmão — passkeys e FIDO2, ao contrário de palavras-passe e códigos digitados", en:"The factor is origin-bound and cannot be replayed to an attacker's lookalike domain — passkeys and FIDO2, unlike passwords and typed codes" },
     { pt:"Proteção contra todos os zero-days", en:"Protection against all zero-days" },
     { pt:"Tokens de hardware nunca se perdem", en:"Hardware tokens never get lost" }],
  e:{ pt:"O WebAuthn vincula as credenciais à origem registada, logo um site-clon falha criptograficamente. Nenhum código digitado numa página falsa oferece isso — independentemente de como chegou.", en:"WebAuthn binds credentials to the registered origin, so a clone site fails cryptographically. No code you type into a fake page offers that — no matter how it arrived." } },

{ lvl:1, c:1,
  q:{ pt:"Dark patterns em contexto de privacidade são:", en:"Dark patterns in privacy contexts are:" },
  a:[{ pt:"Temas de modo escuro para navegar à noite", en:"Dark-mode themes for night browsing" },
     { pt:"Desenhos enganosos concebidos para o fazer aceitar rastreio ou perder os opt-outs — confirmshaming, alternadores escondidos, urgência falsa", en:"Deceptive designs engineered to make you accept tracking or miss opt-outs — confirmshaming, buried toggles, fake urgency" },
     { pt:"Cookies de sites onion", en:"Cookies from onion sites" },
     { pt:"Definições herdadas do telefone", en:"Inherited phone settings" }],
  e:{ pt:"O consentimento tem de ser livre e informado; os reguladores tratam cada vez mais os piores desenhos como ilegais. A fadiga dos banners de consentimento é a vulnerabilidade explorada — não tenha pressa nesses diálogos.", en:"Consent must be freely given and informed; regulators increasingly treat the worst designs as unlawful. Consent-banner fatigue is the vulnerability being farmed — slow down at those dialogs." } },

{ lvl:1, c:1,
  q:{ pt:"DNS cifrado (DoH/DoT) para um resolver de confiança é uma melhoria de privacidade porque:", en:"Encrypted DNS (DoH/DoT) to a trusted resolver is a privacy upgrade because:" },
  a:[{ pt:"Cifra automaticamente todo o tráfego", en:"It encrypts all traffic automatically" },
     { pt:"As suas consultas DNS — a lista de sites que resolve — deixam de fluir em texto claro para o ISP ou para quem estiver no caminho", en:"Your DNS queries — the list of sites you resolve — stop flowing plaintext to the ISP or anyone on-path" },
     { pt:"Os ISPs são proibidos de registar de qualquer forma", en:"ISPs are forbidden to log anyway" },
     { pt:"Consultas mais lentas confundem os rastreadores", en:"Slower lookups confuse trackers" }],
  e:{ pt:"O DNS clássico vaza cada consulta em texto claro. DoH e DoT acrescentam confidencialidade e integridade — mas escolher o resolver é uma decisão de confiança, uma camada entre várias, não um escudo total.", en:"Classic DNS leaks every lookup in cleartext. DoH and DoT add confidentiality and integrity — but choosing the resolver is a trust decision, one layer among several, not a total shield." } },

/* ---------- ESCALÃO 2 — AVANÇADO ---------- */
{ lvl:2, c:1,
  q:{ pt:"Tor versus VPN comercial — qual afirmação é verdadeira?", en:"Tor versus a commercial VPN — which statement is true?" },
  a:[{ pt:"Ambos anonimizam igualmente; o preço é a diferença", en:"Both anonymize you identically; price is the difference" },
     { pt:"O Tor salta por relés, de modo que nenhum partido vê simultaneamente o seu IP e o destino — embora a saída veja tráfego não cifrado —, enquanto uma VPN apenas move essa confiança do ISP para o fornecedor", en:"Tor hops through relays so no single party sees both your IP and destination, though the exit sees unencrypted exit traffic — a VPN merely moves that trust from your ISP to the provider" },
     { pt:"VPNs cifram e o Tor não, logo as VPNs são mais seguras", en:"VPNs encrypt and Tor does not, so VPNs are safer" },
     { pt:"Tor é ilegal na maioria dos países", en:"Tor is illegal in most countries" }],
  e:{ pt:"Cada ferramenta muda o seu modelo de ameaça, não concede invencibilidade. Promessas de no-logs são garantia mais fraca que o roteamento de três saltos — mas as saídas podem ser hostis, e usar o Tor é por si visível.", en:"Each tool changes your threat model, it does not grant invincibility. Marketing promises of no-logs are weaker assurance than three-hop routing — but exits can be hostile, and using Tor is itself visible." } },

{ lvl:2, c:1,
  q:{ pt:"Domínios homoglifo e punycode estilo xn--paypa1 enganam as pessoas porque:", en:"Homoglyph and punycode domains like xn--paypa1-style look-alikes fool people because:" },
  a:[{ pt:"Exploram a cache de capturas do navegador", en:"They exploit browser screenshot caching" },
     { pt:"Caracteres Unicode semelhantes são bytes diferentes mas domínios visualmente quase idênticos — quase impossíveis de distinguir em tamanhos normais de letra", en:"Unicode look-alike characters are byte-different but visually near-identical domains — nearly impossible to distinguish at normal font sizes" },
     { pt:"As autoridades certificadoras atestam a legitimidade do site", en:"Certificate authorities vouch for site legitimacy" },
     { pt:"Redirecionam através de servidores DNS especiais", en:"They redirect through special DNS servers" }],
  e:{ pt:"As mitigações vivem sobretudo nos registadores e CAs, não nos seus olhos. Bom hábito: se o gestor de palavras-passe se recusa a preencher automaticamente num site familiar, trate-o como alarme de phishing — compara domínios exatos.", en:"Mitigations live mostly at registrars and CAs, not in your eyeballs. A strong habit: if your password manager refuses to autofill on a familiar site, treat it as a phishing alarm — it compares exact domains." } },

{ lvl:2, c:1,
  q:{ pt:"Apagar um disco antes de vender um computador — qual resposta é tecnicamente sólida?", en:"Wiping a drive before selling a computer — which answer is technically sound?" },
  a:[{ pt:"Uma formatação rápida chega", en:"Quick format is enough" },
     { pt:"Para SSDs use ATA Secure Erase ou cifragem total do disco desde o primeiro dia e descarte apenas a chave; para HDDs uma única passagem de sobreposição basta — os rituais antigos de 7 e 35 passagens estão obsoletos", en:"For SSDs use ATA Secure Erase or full-disk encryption from day one and just discard the key; for spinning HDDs a single overwrite pass suffices — the old 7-pass and 35-pass rituals are obsolete" },
     { pt:"Apagar ficheiros e esvaziar a reciclagem", en:"Delete files and empty the recycle bin" },
     { pt:"Passar um íman forte por cima", en:"Wave a strong magnet over it" }],
  e:{ pt:"As limpezas multipassagem datam de densidades de gravação desaparecidas. O wear-leveling dos SSDs esconde-se das sobreposições ingénuas — por isso secure erase ou crypto-erase é a resposta moderna.", en:"Multi-pass wipes date from long-gone recording densities. SSD wear-leveling dodges naive overwrites entirely, which is why secure erase or crypto-erase is the modern answer." } },

{ lvl:2, c:1,
  q:{ pt:"Uma vulnerabilidade zero-day significa:", en:"A zero-day vulnerability means:" },
  a:[{ pt:"Um bug encontrado em 24 horas após o lançamento", en:"A bug found within 24 hours of release" },
     { pt:"Uma falha sem correção disponível no momento da exploração ativa — zero dias de margem de correção", en:"A flaw with no available patch at the time of active exploitation — zero days of patch runway" },
     { pt:"Qualquer crash na última atualização", en:"Any crash on the latest update" },
     { pt:"Software lançado hoje", en:"Software released today" }],
  e:{ pt:"O termo mede a janela sem correção. Essa janela é a razão da defesa em profundidade — sandboxing, mitigações de exploração, deteção em camadas — independentemente de quão bem corrige.", en:"The term measures the patch gap. That gap is why defense-in-depth — sandboxing, exploit mitigations, layered detection — exists regardless of how well you patch." } },

{ lvl:2, c:1,
  q:{ pt:"Endurecimento de SSH: que alteração fecha a maior brecha real?", en:"SSH hardening: which change closes the biggest real-world hole?" },
  a:[{ pt:"Mudar a porta de 22 para 2222", en:"Moving the port from 22 to 2222" },
     { pt:"Desativar completamente a autenticação por palavra-passe, só chaves, com identidades de chave por dispositivo", en:"Disabling password authentication entirely, keys only, with per-device key identities" },
     { pt:"Renomear a conta root", en:"Renaming the root account" },
     { pt:"Acrescentar entradas ao hosts.deny", en:"Adding entries to hosts.deny" }],
  e:{ pt:"Jogos de porta reduzem apenas o ruído dos scanners. Botnets de adivinhação de palavras-passe dominam as estatísticas de incidentes reais; autenticação só por chaves elimina toda a classe.", en:"Port games merely reduce scanner noise. Password-guessing botnets dominate real incident statistics; key-only auth eliminates the entire class." } },

{ lvl:2, c:1,
  q:{ pt:"Metadados EXIF em fotos que publica online:", en:"EXIF metadata in photos you publish online:" },
  a:[{ pt:"São removidos automaticamente por todas as grandes plataformas", en:"Is stripped automatically by every major platform" },
     { pt:"Podem incluir coordenadas GPS precisas, detalhes do dispositivo e datas — remova-os você mesmo antes de publicar, porque o comportamento das plataformas varia e cópias em bruto circulam", en:"May include precise GPS coordinates, device details and timestamps — strip it yourself before upload, since platform behavior varies and raw copies circulate" },
     { pt:"São inofensivos porque as miniaturas os removem", en:"Is harmless because thumbnails remove it" },
     { pt:"Existem só em formatos RAW", en:"Exists only in RAW formats" }],
  e:{ pt:"Remova localmente com uma ferramenta que controla. As promessas das plataformas mudam, as cópias a jusante nunca, e os seus metadados não são algo que possa delegar retroativamente.", en:"Strip locally with a tool you control. Platform promises change, downstream copies never do, and your metadata is not something you can outsource retroactively." } },

{ lvl:2, c:1,
  q:{ pt:"“Hospedei eu mesmo porque é grátis e auditado.” A cautela mais precisa?", en:"I self-hosted it because it is free and audited. The most accurate caution?" },
  a:[{ pt:"Self-hosting é sempre pior para a segurança", en:"Self-hosting is always worse for security" },
     { pt:"O pedigree FOSS não equivale a disciplina operacional: instâncias sem corrigir, painéis de administração expostos e proxies mal configurados tornaram o self-hosting um vetor primário de compromissão — herda as correções, backups e monitorização", en:"FOSS pedigree does not equal operations discipline: unpatched instances, exposed admin panels and misconfigured proxies made self-hosting a prime compromise vector — you inherit the patching, backups and monitoring" },
     { pt:"Auditorias passadas duram para sempre", en:"Passed audits last forever" },
     { pt:"A nuvem é sempre mais segura que qualquer instalação caseira", en:"The cloud is always more secure than any home setup" }],
  e:{ pt:"O self-hosting transfere a confiança para si — legítimo e capacitador — juntamente com todo o peso operacional. Liberdade anda em par com responsabilidade; nunca a cancela.", en:"Self-hosting shifts trust to yourself — legitimate and empowering — along with the full ops burden. Freedom pairs with responsibility; it never cancels it." } },

{ lvl:2, c:1,
  q:{ pt:"Forward secrecy em TLS significa:", en:"Forward secrecy in TLS means:" },
  a:[{ pt:"Os certificados renovam-se automaticamente", en:"Certificates renew automatically" },
     { pt:"A compromissão da chave de longo prazo do servidor hoje não decifra retroativamente sessões capturadas anteriormente — cada sessão deriva chaves efémeras", en:"Compromise of the server long-term key today does not retroactively decrypt previously captured sessions — each session derives ephemeral keys" },
     { pt:"As ligações nunca podem ser terminadas", en:"Connections can never be terminated" },
     { pt:"As sessões sobrevivem a cortes de energia", en:"Sessions survive power loss" }],
  e:{ pt:"A forward secrecy obriga adversários de vigilância em massa a atacar sessões uma a uma, em vez de gravar tudo e decifrar depois com uma chave roubada.", en:"Forward secrecy forces bulk-surveillance adversaries to attack sessions one by one instead of recording everything and decrypting later with one stolen key." } },

{ lvl:2, c:1,
  q:{ pt:"Que cadeia fornece autenticação criptográfica genuína da origem de software descarregado?", en:"Which chain provides genuine cryptographic source-authentication for downloaded software?" },
  a:[{ pt:"O cadeado HTTPS do link de download", en:"The HTTPS padlock on the download link" },
     { pt:"Um SHA-256 listado no mesmo site do binário", en:"A SHA-256 listed on the same site as the binary" },
     { pt:"Uma assinatura feita com a chave do projeto, em que obteve essa chave por um canal independente", en:"A signature made with the project key, where you obtained that key through an independent channel" },
     { pt:"Analisar o ficheiro com antivírus depois", en:"Scanning the file with antivirus afterward" }],
  e:{ pt:"O HTTPS protege o transporte, não o ator do outro lado, e um hash no mesmo servidor comprometido não prova nada. A autenticidade da chave obtida fora de banda é a peça que carrega tudo.", en:"HTTPS secures transport, not the actor at the other end, and a hash on the same compromised server proves nothing. Key authenticity obtained out-of-band is the load-bearing piece." } },

{ lvl:2, c:1,
  q:{ pt:"Um ataque de ponto de acesso Evil Twin funciona porque:", en:"An Evil Twin access-point attack works because:" },
  a:[{ pt:"Os dispositivos ignoram palavras-passe de rede", en:"Devices ignore network passwords" },
     { pt:"Os telefones voltam a juntar-se automaticamente a SSIDs conhecidos — o atacante difunde Airport_Free_Wifi com sinal mais forte e o seu dispositivo liga-se silenciosamente", en:"Phones automatically re-join known SSID names — the attacker broadcasts Airport_Free_Wifi with a stronger signal and your device connects silently" },
     { pt:"O WPA3 resolveu isto automaticamente em todo o lado", en:"WPA3 fixed this everywhere automatically" },
     { pt:"APs falsos só funcionam em sistemas operativos antigos", en:"Fake APs only work on ancient operating systems" }],
  e:{ pt:"Contramedidas: prefira tethering a redes desconhecidas, mantenha uma VPN sempre ativa por defeito em terreno hostil, e desative o auto-join para tudo que não seja de confiança.", en:"Countermeasures: prefer tethering over unknown networks, keep a VPN always-on as the default for hostile territory, and disable auto-join for anything untrusted." } },

{ lvl:2, c:1,
  q:{ pt:"Argon2id ou bcrypt para palavras-passe armazenadas, em vez de MD5 ou SHA-1 — porquê?", en:"Argon2id or bcrypt for stored passwords instead of MD5 or SHA-1 — why?" },
  a:[{ pt:"MD5 é reversível com uma ferramenta decodificadora", en:"MD5 is reversible with a decoder tool" },
     { pt:"Hashes rápidos permitem a GPUs testar milhares de milhões de palpites por segundo; funções de hashing de palavras-passe são deliberadamente lentas e memory-hard, tornando o cracking caro por palpite", en:"Fast hashes let GPUs test billions of guesses per second; password-hashing functions are deliberately slow and memory-hard, making cracking expensive per guess" },
     { pt:"Os algoritmos antigos deixaram de funcionar por completo", en:"The old algorithms stopped working entirely" },
     { pt:"Não há diferença real", en:"There is no real difference" }],
  e:{ pt:"O objetivo de desenho é travar o débito do atacante. O salt também é essencial — mas saltear um hash rápido é polir uma fechadura partida.", en:"The design goal is throttling attacker throughput. Salting is also essential — but salting a fast hash is polishing a broken lock." } },

{ lvl:2, c:1,
  q:{ pt:"Ransomware atingiu-o, e tem backups. A sequência ótima?", en:"Ransomware hit, and you have backups. The optimal sequence?" },
  a:[{ pt:"Restaurar imediatamente do backup mais recente", en:"Restore immediately from the newest backup" },
     { pt:"Isolar os hosts afetados, preservar evidências, verificar quais backups precedem a intrusão, depois reconstruir — restaurar sem expulsar o intruso arrisca recifragem imediata", en:"Isolate affected hosts, preserve evidence, verify which backups predate the intrusion, then rebuild — restoring without evicting the intruder risks instant re-encryption" },
     { pt:"Pagar o resgate; a desencriptação é garantida", en:"Pay the ransom; decryption is guaranteed" },
     { pt:"Apagar tudo de uma vez antes de investigar", en:"Wipe everything at once before investigating" }],
  e:{ pt:"Os intrusos persistem e por vezes corrompem ou preparam os backups. Restaurar antes de expulsar é reinfecção, e pagar financia a próxima vítima sem comprar quase nunca certeza.", en:"Intruders persist and sometimes corrupt or stage backups. Restore-before-eviction is re-infection, and paying funds the next victim while rarely buying certainty." } },

{ lvl:2, c:1,
  q:{ pt:"O sealed sender do Signal reduz:", en:"Signal's sealed sender reduces:" },
  a:[{ pt:"Vazamento do conteúdo das mensagens", en:"Message content leakage" },
     { pt:"Metadados visíveis aos próprios servidores do Signal, escondendo a identidade do remetente do caminho de entrega", en:"Metadata visible to Signal's own servers, hiding sender identity from the delivery path" },
     { pt:"Consumo de bateria", en:"Battery drain" },
     { pt:"Propagação de malware em chats de grupo", en:"Spread of malware in group chats" }],
  e:{ pt:"Cifragem de conteúdo emparelhada com minimização de cabeçalhos prova que os metadados não têm de vazar: engenharia para a privacidade, e não meramente à sua volta.", en:"Content encryption paired with header minimization shows metadata does not have to leak: engineering for privacy rather than merely around it." } },

{ lvl:2, c:1,
  q:{ pt:"A lição mais duradoura de incidentes tipo Log4Shell?", en:"The sharpest durable lesson of Log4Shell-type incidents?" },
  a:[{ pt:"Um ecossistema de linguagem é singularmente inseguro", en:"One language ecosystem is uniquely unsafe" },
     { pt:"Árvores de dependências negligenciadas, em QUALQUER ecossistema, apodrecem silenciosamente até rebentarem — mantenha um inventário de software, fixe dependências, siga avisos, e ensaie um pipeline de correção e reconstrução", en:"Untended dependency trees in ANY ecosystem rot quietly until they detonate — keep a software inventory, pin dependencies, watch advisories, and rehearse a patch-and-rebuild pipeline" },
     { pt:"As firewalls não falharam porque Java é irrelevante", en:"Firewalls missed nothing because Java is irrelevant" },
     { pt:"Só projetos amadores sofrem decadência de dependências", en:"Only hobby projects suffer dependency decay" }],
  e:{ pt:"Saiba o que corre, vigie do que depende, e ensaie a reconstrução antes de a urgência chegar. Manutenção de dependências é condição física contínua, não atividade de crise.", en:"Know what you run, watch what it depends on, and rehearse the rebuild before urgency arrives. Dependency maintenance is ongoing fitness, not a crisis activity." } },

{ lvl:2, c:1,
  q:{ pt:"O que ajuda realmente uma pessoa consciente da privacidade contra fingerprinting?", en:"What actually helps a privacy-conscious person most against fingerprinting?" },
  a:[{ pt:"Instalar o máximo de extensões de privacidade", en:"Installing the maximum number of privacy extensions" },
     { pt:"Reduzir a singularidade da configuração — definições mainstream-ish, consistentes e endurecidas, em vez de um zoológico de plugins bizarro", en:"Reducing configuration uniqueness — mainstream-ish, consistent, hardened settings instead of a bizarre plugin zoo" },
     { pt:"Trocar de navegador a cada sessão", en:"Switching browsers every session" },
     { pt:"Modo privado, que roda as fingerprints", en:"Private mode, which rotates fingerprints" }],
  e:{ pt:"O fingerprinting prospera na raridade composta. Uma configuração de privacidade única é um código de barras; ser aborrecidamente padrão é defensivo. Bloqueie os scripts e permaneça sem nota.", en:"Fingerprinting thrives on composite rarity. A one-of-a-kind privacy setup is a barcode; being boringly standard is defensive. Block the scripts and stay unremarkable." } },

{ lvl:2, c:1,
  q:{ pt:"Repositórios oficiais da distribuição versus curl | sudo bash de um site:", en:"Official distro repositories versus curl pipe to sudo bash from a website:" },
  a:[{ pt:"Equivalente — é o mesmo open source de qualquer forma", en:"Equivalent — same open source either way" },
     { pt:"Os repositórios acrescentam assinatura de pacotes, builds curadas, rastreio de dependências e backports de segurança; pipe-to-shell executa código desconhecido para si como root num só tiro", en:"Repositories add package signing, curated builds, dependency tracking and security backports; pipe-to-shell executes unknown-to-you code as root in one shot" },
     { pt:"As estrelas do repositório indicam segurança", en:"Star counts on the repository indicate safety" },
     { pt:"Ler o script depois de o correr torna-o seguro", en:"Reading the script after running it makes it safe" }],
  e:{ pt:"Cadeias de assinatura e builds reproduzíveis elevam o custo de compromissão em massa. Curl para root colapsa todas as salvaguardas num salto de fé que não pode auditar depois do facto.", en:"Signing chains and reproducible builds raise the cost of mass compromise. Curl-to-root collapses every safeguard into a leap of faith you cannot audit after the fact." } },

{ lvl:2, c:1,
  q:{ pt:"Postura correta quando um serviço que usa aparece num dump de brecha?", en:"Correct posture when a service you use shows up in a breach dump?" },
  a:[{ pt:"Apagar por pânico todas as contas em todo o lado", en:"Panic-delete every account everywhere" },
     { pt:"Contê-lo: rodar a palavra-passe desse serviço, em cascata por qualquer reutilização, renovar sessões, e usar o relatório de reutilização do seu gestor para encontrar exposição", en:"Contain it: rotate that service's password, cascade through any reuse, refresh sessions, and use your password manager's reuse report to find exposure" },
     { pt:"Despistar notícias de brechas como exagero", en:"Dismiss breach news as hype" },
     { pt:"Esperar que o serviço envie email primeiro", en:"Wait for the service to email you first" }],
  e:{ pt:"Índices de brechas são um radar de aviso prévio gratuito se triagem com calma. Subscrições de monitorização de brechas no seu email transformam isto de pânico em manutenção rotineira.", en:"Breach indexes are a free early-warning radar if triaged calmly. Breach-monitoring subscriptions on your email turn this from panic into routine maintenance." } },

{ lvl:2, c:1,
  q:{ pt:"Fotos georreferenciadas, rotinas habituais e fundos reconhecíveis ameaçam em conjunto:", en:"Geotagged photos, routine schedules and recognizable backgrounds together threaten:" },
  a:[{ pt:"Ninguém a agir racionalmente", en:"Nobody acting rationally" },
     { pt:"A segurança física através da previsibilidade — OSINT pode montar padrões de movimento, disposição da casa e rotinas familiares a partir de publicações individualmente inocentes", en:"Physical safety through predictability — OSINT can assemble movement patterns, home layout and family routines from individually innocent posts" },
     { pt:"Só bases de dados de sites", en:"Only website databases" },
     { pt:"Baterias de dispositivos", en:"Device batteries" }],
  e:{ pt:"A ameaça em mosaico: peças inofensivas correlacionam-se num mapa da sua vida. Publicação atrasada, remoção de geolocalização e atenção aos fundos são as contramedidas padrão.", en:"The mosaic threat: harmless pieces correlate into a map of your life. Delayed posting, geotag removal and background awareness are the standard countermeasures." } },

{ lvl:2, c:1,
  q:{ pt:"Voz deepfake a fingir ser o seu CEO, a pedir urgentemente uma transferência. A defesa fiável?", en:"Deepfake voice claiming to be your CEO, urgently requesting a transfer. The reliable defense?" },
  a:[{ pt:"Chamadas de vídeo provam vitalidade definitivamente", en:"Video calls prove liveness definitively" },
     { pt:"Verificação fora de banda pré-acordada — números de retorno e frases de desafio — com cepticismo permanente perante pedidos urgentes por canais invulgares", en:"Pre-agreed out-of-band verification — callback numbers and challenge phrases — with standing skepticism toward urgent, unusual-channel requests" },
     { pt:"Ligar de volta pelo número que o chamador fornece", en:"Calling back on the number the caller provides" },
     { pt:"Confiar no caller ID", en:"Trusting caller ID" }],
  e:{ pt:"Deepfakes clonam a pressão, não o seu encontro fora de banda. Um procedimento pré-partilhado derrota vozes sintéticas por inteiro; caller ID e imagens em movimento, não.", en:"Deepfakes clone pressure, not your out-of-band rendezvous. A pre-shared procedure defeats synthetic voices wholesale; caller ID and moving pictures do not." } },

{ lvl:2, c:1,
  q:{ pt:"Malware de hijacking da área de transferência lucra sobretudo com:", en:"Clipboard-hijacking malware primarily profits by:" },
  a:[{ pt:"Ler listas de compras", en:"Reading grocery lists" },
     { pt:"Trocar endereços de criptomoedas na área de transferência no instante entre copiar e colar", en:"Swapping cryptocurrency addresses in the clipboard during the moment between copy and paste" },
     { pt:"Cronometrar teclas", en:"Timing keystrokes" },
     { pt:"Extorsão via autocorretor", en:"Extortion via autocorrect" }],
  e:{ pt:"Dois segundos de distração ao colar tornam-se numa transferência irreversível. Contramedida: verifique ao menos o primeiro e o último caractere contra uma agenda, ou leia QR codes de fontes de confiança.", en:"A two-second paste-glance lapse becomes an irreversible transfer. Countermeasure: verify at least the first and last characters against an address book, or scan QR codes from trusted sources." } },

{ lvl:2, c:1,
  q:{ pt:"Correção para a crença: “uso VPN, portanto sou privado a navegar e a fazer banca”.", en:"Correction for the belief: I use a VPN, so I am private while browsing and banking." },
  a:[{ pt:"Correto, desde que o fornecedor publique no-logs", en:"Correct, provided the provider advertises no-logs" },
     { pt:"Uma VPN mascara apenas a observação ao nível do transporte — não faz nada contra fingerprinting, profiling com sessões autenticadas, ou DNS sem configuração; junte ferramentas a classes de problema", en:"A VPN masks transport-level observation only — it does nothing about fingerprinting, logged-in profiling, or DNS unless configured; match tools to problem classes" },
     { pt:"VPNs partem o HTTPS", en:"VPNs break HTTPS" },
     { pt:"Nada importa porque os bancos registam tudo de qualquer forma", en:"Nothing matters because banks track everything anyway" }],
  e:{ pt:"VPN: máscara de transporte, defesa em redes hostis, mistura com o ISP. Fingerprinting: endurecimento do navegador. Profiling: higiene de aliases e contas. Censura: VPN ou Tor. Camadas, não um único anel.", en:"VPN: transport masking, hostile-network defense, ISP blending. Fingerprinting: browser hardening. Profiling: alias and account hygiene. Censorship: VPN or Tor. Layers, not one ring." } },

{ lvl:2, c:1,
  q:{ pt:"Base profissional para dispositivos inteligentes em rede em casas com crianças?", en:"Professional baseline for networked smart devices in homes with children?" },
  a:[{ pt:"Brinquedos IoT de consumo são seguros por defeito", en:"Consumer IoT toys are safe by default" },
     { pt:"Minimizar e segmentar — trate dispositivos com micro e câmara como hardware adversário: isole-os na rede, prefira alternativas locais e abertas, e atrase os gadgets infantis ligados à nuvem", en:"Minimize and segment — treat mic-and-camera devices as adversary hardware: isolate them on the network, prefer local-first open alternatives, and delay cloud-connected childhood gadgets" },
     { pt:"A regulação já resolveu isto", en:"Regulation solved this already" },
     { pt:"Explicar os riscos em voz alta torna os dispositivos seguros", en:"Explaining risks aloud makes the devices safe" }],
  e:{ pt:"Brechas em brinquedos conectados expuseram gravações de crianças à escala. Segmentação de rede e recusar categorias inseguras é o padrão defensável, não a tranquilização.", en:"Connected-toy breaches have exposed recordings of children at scale. Network segmentation and refusing insecure categories is the defensible default, not reassurance." } },

{ lvl:2, c:1,
  q:{ pt:"Contramedida em camadas contra apreensão de dispositivos nas fronteiras?", en:"Layered countermeasure for device seizure at borders?" },
  a:[{ pt:"Trocas frequentes de palavra-passe", en:"Frequent password changes" },
     { pt:"Cifragem total do disco mais disciplina de ecrã de bloqueio, dispositivos de viagem sanitizados e reconstruídos ao mínimo antes de cruzar, e considerações de dispositivo-cobra para desbloqueio forçado", en:"Full-disk encryption plus lock-screen discipline, sanitized travel devices rebuilt minimal before crossing, and duress considerations for forced unlock" },
     { pt:"Dois antivírus em simultâneo", en:"Two antivirus suites simultaneously" },
     { pt:"Credenciais de alto valor num único sítio acessível para emergências", en:"High-value credentials in one accessible place for emergencies" }],
  e:{ pt:"Cenários de apreensão falham primeiro nos hábitos de bloqueio e nos dados residuais, não na força da criptografia. Viaje com um dispositivo limpo e mínimo; o cofre fica em casa.", en:"Seizure scenarios fail first on lock-screen habits and leftover data, not on crypto strength. Travel with a clean minimal device; the vault stays home." } },

{ lvl:2, c:1,
  q:{ pt:"Um amigo pergunta: devo fazer root ou jailbreak ao telefone por controlo? Orientação justa:", en:"A friend asks: should I root or jailbreak my phone for control? Fair guidance:" },
  a:[{ pt:"Sempre — root é controlo é segurança", en:"Always — root equals control equals security" },
     { pt:"Pese: desbloquear tipicamente enfraquece verified boot e attestation, parte apps de banca e fragmenta atualizações — decida por modelo de ameaça; também existem opções endurecidas e com bloqueio OEM", en:"Weigh it: unlocking typically weakens verified boot and attestation, breaks banking apps, and fragments updates — decide per threat model; hardened OEM-locked options also exist" },
     { pt:"Root é impossível hoje", en:"Rooting is impossible today" },
     { pt:"Jailbreak é universalmente ilegal", en:"Jailbreaking is universally illegal" }],
  e:{ pt:"A propriedade é legítima, mas attestation e integridade de atualizações têm valor de segurança real. Resposta madura: escolha por modelo de ameaça, sabendo que configurações endurecidas bloqueadas também são um caminho controlado pelo dono.", en:"Ownership is legitimate, but attestation and update integrity have real security value. Mature answer: pick per threat model, and know that hardened locked configurations are also an owner-controlled path." } },

/* ---------- ESCALÃO 3 — EXPERT ---------- */
{ lvl:3, c:1,
  q:{ pt:"O princípio de Kerckhoffs afirma:", en:"Kerckhoffs's principle states:" },
  a:[{ pt:"A segurança deve residir no segredo do algoritmo", en:"Security must reside in the secrecy of the algorithm" },
     { pt:"Um sistema criptográfico deve permanecer seguro mesmo quando tudo sobre ele é público, exceto a chave", en:"A cryptosystem should remain secure even when everything about it is public except the key" },
     { pt:"Ofuscação equivale a segurança", en:"Obfuscation equals security" },
     { pt:"As chaves nunca devem rodar", en:"Keys should never rotate" }],
  e:{ pt:"Desenhe abertamente e assuma que o adversário lê o desenho; concentre o segredo em chaves substituíveis, nunca em arquitetura imóvel. Segurança por obscuridade falha precisamente quando testada.", en:"Design openly and assume the adversary reads the design; concentrate secrecy in changeable keys, never in immovable architecture. Security through obscurity fails precisely when tested." } },

{ lvl:3, c:1,
  q:{ pt:"Ataques por canal lateral (timing, potência, traços de cache, classe Spectre) ensinam que:", en:"Side-channel attacks (timing, power, cache traces, Spectre-class) teach that:" },
  a:[{ pt:"Corrigir restaura integralmente as garantias teóricas", en:"Patching fully restores theoretical guarantees" },
     { pt:"As implementações vazam por canais físicos e microarquiteturais — código em tempo constante, particionamento de cache e mitigações de hardware travam uma batalha contínua", en:"Implementations leak through physical and microarchitectural channels — constant-time code, cache partitioning and hardware mitigations fight a continuing battle" },
     { pt:"Os vazamentos são puramente matemáticos", en:"Leaks are purely mathematical" },
     { pt:"Remover todas as caches da CPU é a única correção", en:"Removing all CPU caches is the only fix" }],
  e:{ pt:"Algoritmos perfeitos podem vazar por execução imperfeita. É um permanente gato-e-rato na fronteira do hardware — mitigações em camadas, não correções de uma vez por todas.", en:"Perfect algorithms can leak through imperfect execution. This is a permanent cat-and-mouse at the hardware boundary — layered mitigations, not one-and-done fixes." } },

{ lvl:3, c:1,
  q:{ pt:"“Air-gapped” significa:", en:"Air-gapped means:" },
  a:[{ pt:"Bluetooth desativado", en:"Bluetooth is disabled" },
     { pt:"Nenhuma ligação de rede de qualquer tipo chega à máquina — e ainda assim, malware por USB e emanações eletromagnéticas são superfícies de ataque documentadas", en:"No network connection at all reaches the machine — yet even then, USB-borne malware and electromagnetic emanations remain documented attack surfaces" },
     { pt:"Firewall em default-deny", en:"The firewall default-deny" },
     { pt:"Wi-Fi desligado, Ethernet mantida", en:"Wi-Fi off, Ethernet kept" }],
  e:{ pt:"O Stuxnet atravessou um fosso de ar físico em suportes amovíveis. Um fosso reduz a superfície de ataque, não a abole — disciplina de transferência e controlo de hardware continuam em cena.", en:"Stuxnet crossed a physical air gap on removable media. A gap reduces attack surface, it does not abolish it — transfer discipline and hardware control remain in scope." } },

{ lvl:3, c:1,
  q:{ pt:"A regra de ouro operacional da compartimentação:", en:"The operational golden rule of compartmentalization:" },
  a:[{ pt:"Recolher tudo centralmente para flexibilidade futura", en:"Collect everything centrally for future flexibility" },
     { pt:"Need-to-know: fornecer acesso ao mínimo de granularidade e manter contextos separados, porque a correlação entre contextos é como investigadores e atacantes trabalham", en:"Need-to-know: provision access at minimal granularity and keep contexts separated, because correlation across contexts is how investigators and attackers work" },
     { pt:"Igual acesso para a equipa é igual risco para todos", en:"Equal access for the team equals equal risk" },
     { pt:"Partilhar livremente no círculo de confiança indefinidamente", en:"Share freely within the trusted circle indefinitely" }],
  e:{ pt:"Contenção do raio de explosão. O trabalho de OSINT vive da correlação entre contextos, portanto a separação de identidade e contexto é a defesa estrutural, não um requinte administrativo.", en:"Blast-radius containment. OSINT work lives on cross-context correlation, so identity and context separation is the structural defense, not an administrative nicety." } },

{ lvl:3, c:1,
  q:{ pt:"Esteganografia diferencia-se da criptografia porque:", en:"Steganography differs from cryptography because:" },
  a:[{ pt:"Esteganografia é cifragem mais forte", en:"Steganography is stronger encryption" },
     { pt:"Esteganografia esconde a existência da mensagem; a criptografia esconde o seu conteúdo, podendo a própria comunicação permanecer visível", en:"Steganography hides the existence of the message; cryptography hides its content while the communication itself may remain visible" },
     { pt:"A cifragem inclui sempre camadas de ocultação", en:"Encryption always includes hiding layers" },
     { pt:"Esteganografia é obsoleta", en:"Steganography is obsolete" }],
  e:{ pt:"Combinadas, negam tanto os leitores de conteúdo como os observadores da existência. Contra adversários de correlação de metadados, esconder que houve comunicação pode importar tanto como proteger o que disse.", en:"Combined, they deny both content readers and existence observers. Against metadata-correlation adversaries, hiding that communication happened can matter as much as protecting what it said." } },

{ lvl:3, c:1,
  q:{ pt:"Disciplina OPSEC para partilha pública, destilada:", en:"OPSEC discipline for public sharing, distilled:" },
  a:[{ pt:"Não publicar nunca, silêncio absoluto", en:"Post nothing ever, absolute silence" },
     { pt:"Avaliar por divulgação — fragmentos inocentes (timing, localização, fundos de fotos) agregam-se em mosaicos nocivos, portanto publique deliberadamente, com atraso e detalhe filtrado", en:"Assess per disclosure — innocuous fragments (timing, location, photo backgrounds) aggregate into harmful mosaics, so post deliberately, with delay and filtered detail" },
     { pt:"Transparência constrói sempre comunidade", en:"Transparency always builds community" },
     { pt:"Separar contas pessoais e de trabalho e ficar resolvido para sempre", en:"Separate personal and work accounts and you are done forever" }],
  e:{ pt:"Teoria do mosaico: pontos individualmente inofensivos somam um padrão devastador. Divulgação atrasada e filtrada encolhe a janela analítica sem retirar-se por completo da vida pública.", en:"Mosaic theory: individually harmless points sum to a devastating pattern. Delayed, detail-filtered disclosure shrinks the analytic window without retreating from public life entirely." } },

{ lvl:3, c:1,
  q:{ pt:"Ataques cold-boot visam:", en:"Cold-boot attacks target:" },
  a:[{ pt:"Registos da CPU apenas", en:"CPU registers only" },
     { pt:"Dados residuais na RAM pouco depois de cortar a energia — chips arrefecidos e remontados podem ceder chaves de memória não cifrada", en:"Residual data in RAM shortly after power loss — chips cooled and remounted can yield keys from unencrypted memory" },
     { pt:"Palavras-passe de BIOS", en:"BIOS passwords" },
     { pt:"Viragens de bits por raios cósmicos", en:"Cosmic-ray bit flips" }],
  e:{ pt:"Demonstrado academicamente com arrefecimento a ar comprimido e transferência de módulos. Mitigações práticas: cifragem de memória, apagamento de chaves ao bloquear, e desligado em vez de suspender em trânsito de alto risco.", en:"Demonstrated academically with compressed-air cooling and memory transfers. Practical mitigations: memory encryption, key wiping on lock, and powered-off rather than sleep during high-risk transit." } },

{ lvl:3, c:1,
  q:{ pt:"IMSI catchers (stingrays) funcionam por:", en:"IMSI catchers (stingrays) work by:" },
  a:[{ pt:"Infeção de cartões SIM", en:"Infecting SIM cards" },
     { pt:"Difusão como torres de celular falsas para forçar a divulgação de identificadores ou a degradação da cifragem para interceção", en:"Broadcasting as fake cell towers to force identifier disclosure or cipher downgrade for interception" },
     { pt:"Backdoors de baseband de fábrica", en:"Factory baseband backdoors" },
     { pt:"O LTE eliminando completamente a exposição de identificadores", en:"LTE eliminating identifier exposure completely" }],
  e:{ pt:"Os simuladores de célula exploram exigências do protocolo, e os dispositivos quase não os podem recusar. Mitigações são parciais: modo de voo com Wi-Fi, funcionalidades de protocolos recentes, consciência do risco residual.", en:"Cell-site simulators exploit protocol requirements, and devices largely cannot refuse them. Mitigations are partial: airplane mode plus Wi-Fi, newer protocol features, awareness of the residual risk." } },

{ lvl:3, c:1,
  q:{ pt:"Software Livre versus open source — a distinção mais afiada?", en:"Free Software versus open source — the sharpest distinction?" },
  a:[{ pt:"Software livre não custa nada; open source cobra licenças", en:"Free software costs nothing; open source charges licensing fees" },
     { pt:"Filosofia: o software livre centra a liberdade do utilizador como postura ética; o open source centra os méritos práticos da metodologia de desenvolvimento — os conjuntos de licenças sobrepõem-se largamente", en:"Philosophy: free software centers user freedom as an ethical stance; open source centers the development methodology's practical merits — the license sets overlap heavily" },
     { pt:"Envolvem licenças categoricamente diferentes", en:"They involve categorically different licenses" },
     { pt:"Os termos são exatamente intercambiáveis de significado", en:"The terms are exactly interchangeable in meaning" }],
  e:{ pt:"Mesmo território, bússolas diferentes. O enquadramento importa ao escolher licenças: copyleft trata a preservação da liberdade como o ponto; licenças permissivas otimizam a adoção.", en:"Same territory, different compasses. The framing matters when choosing licenses: copyleft treats freedom preservation as the point; permissive licenses optimize adoption." } },

{ lvl:3, c:1,
  q:{ pt:"A verdade sobre a viralidade do copyleft:", en:"The truth about copyleft virality:" },
  a:[{ pt:"Qualquer contacto com código GPL obriga a base de código de uma empresa inteira a tornar-se pública", en:"Any contact with GPL code forces a whole corporation's codebase public" },
     { pt:"As obrigações desencadeiam em relações jurídicas específicas — ligação e distribuição são matizadas (LGPL, cláusula de rede da AGPL) e avaliadas caso a caso, não por folclore", en:"Obligations trigger on specific legal relationships — linking and distribution are nuanced (LGPL, AGPL's network clause) and assessed per case, not by folklore" },
     { pt:"MIT exige publicar a sua fonte proprietária", en:"MIT requires publishing your proprietary source" },
     { pt:"Copyleft proíbe uso comercial", en:"Copyleft forbids commercial use" }],
  e:{ pt:"Mapeamento de conformidade supera pânico de folclore. Entenda que ações acionam que obrigações por licença — para a maioria dos cenários conformes, a resposta é simplesmente fornecer a fonte do que distribuiu ou serviu.", en:"Compliance mapping beats folklore panic. Understand which actions trigger which obligations per license — for most compliant scenarios the answer is simply providing source for what you distributed or served." } },

{ lvl:3, c:1,
  q:{ pt:"A AGPL difere da GPL precisamente porque:", en:"AGPL differs from GPL precisely because:" },
  a:[{ pt:"Aplica-se só a agências governamentais", en:"It applies only to government agencies" },
     { pt:"A sua cláusula de rede fecha a brecha SaaS: servir software modificado por rede aciona a obrigação de fonte mesmo sem distribuir binários", en:"Its network clause closes the SaaS loophole: serving modified software over a network triggers the source obligation even without distributing binaries" },
     { pt:"É menos restritiva para combinações proprietárias", en:"It is less restrictive for proprietary combinations" },
     { pt:"Exige renovação anual da licença", en:"It requires annual license renewal" }],
  e:{ pt:"A AGPL responde à era dos serviços web, onde o gatilho de distribuição da GPL nunca disparava. Algumas organizações banem-na por reflexo; a conformidade é genuinamente exequível — o ponto é saber o que aciona o quê.", en:"AGPL answers the web-service era, where GPL's distribution trigger never fired. Some organizations ban it reflexively; compliance is genuinely achievable — the point is knowing what triggers what." } },

{ lvl:3, c:1,
  q:{ pt:"O movimento de builds reproduzíveis entrega:", en:"The reproducible-builds movement delivers:" },
  a:[{ pt:"Binários verificáveis de forma independente: qualquer pessoa pode reconstruir da fonte e comparar byte a byte, provando que o artefacto enviado coincide com o código publicado", en:"Independently verifiable binaries: anyone can rebuild from source and compare byte-for-byte, so the shipped artifact provably matches the published code" },
     { pt:"Uma palavra da moda de marketing reciclada anualmente", en:"A marketing buzzword recycled annually" },
     { pt:"Autoaudits do fornecedor tratados como prova final", en:"Vendor self-audits treated as final proof" },
     { pt:"Certificação centralizada de builds pelo Estado", en:"Centralized government certification of builds" }],
  e:{ pt:"Substitui acredite-em-mim por verifique-você-mesmo — e só ecossistemas abertos o podem oferecer, pois binários fechados são por definição inverificáveis. Arguably, o superpoder de segurança mais discreto do FOSS.", en:"It replaces trust-me with verify-it-yourself — and only open ecosystems can offer it, since closed binaries are unverifiable by definition. Arguably FOSS's quietest security superpower." } },

{ lvl:3, c:1,
  q:{ pt:"Ratcheting forward-secure (o Double Ratchet) serve sobretudo para:", en:"Forward-secure ratcheting (the Double Ratchet) primarily serves:" },
  a:[{ pt:"Impedir a desencriptação retroativa: a compromissão das chaves atuais não expõe mensagens capturadas anteriormente, e as chaves de sessão avançam continuamente", en:"Preventing retroactive decryption: compromise of current keys does not expose previously captured messages, and session keys advance continuously" },
     { pt:"Maior débito de mensagens", en:"Higher message throughput" },
     { pt:"Poupança de armazenamento no servidor", en:"Server storage savings" },
     { pt:"Impedir capturas de ecrã", en:"Preventing screenshots" }],
  e:{ pt:"A evolução de chaves limita o raio de explosão de qualquer compromissão de chave única, em ambas as direções. É engenharia de resiliência: assuma que a exposição acontecerá um dia, e limite o que pode revelar.", en:"Key evolution bounds the blast radius of any single key compromise in both directions. It is resilience engineering: assume exposure will eventually happen, and cap what it can reveal." } }

];

/* ==================== dicas finais ==================== */

const FINAL_TIPS = [
  { pt:"Frase-passe única por conta, gerida por um gestor de palavras-passe — zero reutilização", en:"Unique passphrase per account, managed by a password manager — zero reuse" },
  { pt:"2FA à prova de phishing (passkeys / app de autenticação) no email, banca e tudo o que é crítico", en:"Phishing-resistant 2FA (passkeys / authenticator app) on email, banking, everything critical" },
  { pt:"Corrija prontamente; siga os avisos de segurança do que corre no seu sistema", en:"Patch promptly; follow advisories for what you run" },
  { pt:"Emails-alias + PII mínimo nos registos — quebre a cadeia de costura do perfil", en:"Alias emails + minimal PII at signup — break the profile-stitching chain" },
  { pt:"Backups 3-2-1 com uma cópia offline e fora do local", en:"3-2-1 backups with one offline, off-site copy" },
  { pt:"Downloads assinados, verificados fora de banda — checksums sozinhos não são autenticidade", en:"Signed downloads verified out-of-band — checksums alone are not authenticity" },
  { pt:"Modelo de ameaça primeiro, ferramentas depois: saiba de QUEM esconde O QUÊ", en:"Threat-model first, tools second: know WHO you are hiding WHAT from" },
  { pt:"Apoie, audite e contribua para o FLOSS — a transparência é defesa partilhada", en:"Support, audit and contribute to FLOSS — transparency is a shared defense" }
];

/* ==================== arranque: preencher a interface ==================== */

document.title = T.docTitle;
document.getElementById("introP1").innerHTML = T.introP1;
document.getElementById("introP2").innerHTML = T.introP2;
document.getElementById("introTagline").textContent = T.introTagline;
document.getElementById("btnStart").textContent = T.btnStart;
document.getElementById("btnRestart").textContent = T.btnRestart;
document.getElementById("tipsTitle").textContent = T.tipsTitle;
document.getElementById("creditP").innerHTML = T.credit;

/* ==================== motor ==================== */

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let deck = [], xp = 0, streak = 0, bestStreak = 0, correctCount = 0, idx = 0, answered = false, order = [];
let seenIds = new Set();            // sem repetições entre rondas até o cofre esgotar

function rank(x) {
  let r = RANKS[0];
  for (const k of RANKS) if (x >= k.xp) r = k;
  return r;
}

function buildDeck() {
  const pools = [[], [], [], []];
  QUESTIONS.forEach((q, i) => pools[q.lvl].push(i));

  // descartar perguntas já vistas; recomeçar se algum escalão secar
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
  deck = shuffle(deck);                       // intercalar dificuldades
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
  order = shuffle(q.a.map((_, i) => i));       // ordem das respostas embaralhada por ronda

  const lvlName = LEVEL_NAMES[LANG][q.lvl];
  document.getElementById("qMeta").innerHTML =
    "[" + (idx + 1) + "/" + deck.length + "] <span class='lvl-tag lvl-" + q.lvl + "'>" + lvlName + "</span> · xp " + xp;
  document.getElementById("qText").textContent = q.q[L];
  document.getElementById("explain").style.display = "none";
  document.getElementById("nextBtn").style.display = "none";
  updateHUD();

  const box = document.getElementById("answers");
  box.innerHTML = "";
  order.forEach(function(origIdx) {
    const b = document.createElement("button");
    b.textContent = q.a[origIdx][L];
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

  // destacar a resposta verdadeira onde quer que a embaralhada a colocou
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
    (ok ? T.verdictOk : T.verdictBad) +
    (streak >= 3 ? T.streakSuffix + streak : "") +
    "</div>" + q.e[L];
  ex.style.display = "block";

  const next = document.getElementById("nextBtn");
  next.textContent = idx === deck.length - 1 ? T.finalBtn : T.nextBtn;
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
  document.getElementById("rankLabel").textContent = T.rankPrefix + RANKS.indexOf(r) + " · " + r.name[L];
  document.getElementById("xpLabel").textContent = "XP: " + xp + " / " + top;
  document.getElementById("streakLabel").textContent = streak >= 2 ? T.streakOn + streak : "";
  document.getElementById("xpBar").style.width = Math.min(100, (xp / nextXp) * 100) + "%";
}

function finish() {
  document.getElementById("game").classList.add("hidden");
  document.getElementById("final").classList.remove("hidden");
  const r = rank(xp);
  const pct = Math.round((correctCount / deck.length) * 100);
  document.getElementById("finalBadge").textContent = r.badge;
  document.getElementById("finalRank").textContent = r.name[L];
  document.getElementById("finalScore").textContent =
    T.scoreFmt(xp, correctCount, deck.length, pct, bestStreak);
  const tips = document.getElementById("finalTips");
  tips.innerHTML = "";
  FINAL_TIPS.forEach(function(t) {
    const li = document.createElement("li");
    li.textContent = t[L];
    tips.appendChild(li);
  });
}
