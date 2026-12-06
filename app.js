"use strict";

/* ---- Contactos (edite aqui os seus dados reais) -------------------------- */
const CONTACT = {
  email: "hello@ethics.click",
  signalUser: "ethics_click.01",
  signalUrl: "https://signal.me/#eu/hTSsEJpOLLodu34geTBqpUdqZiQe2-fU-_X-lOOLFdLedxW_fMhMN6EKGKwtjzms",
  phone: "+351900100100",
  phonePretty: "+351 9XX XXX XXX"
};

/* ---- QR code do Signal (apenas desktop) ----------------------------------
   Guarde a imagem do seu QR code como "signal-qr.png" junto ao index.html.
   No Signal: Definições → Imagem de perfil → QR code (o do seu username)  */
const SIGNAL_QR = "signal-qr.png";

/* Desktop = ecrã acima do breakpoint do CSS (720px) + rato/trackpad.
   Em telemóvel mantém-se o comportamento atual (abre o link do Signal).  */
const isDesktop = matchMedia("(min-width: 721px) and (pointer: fine)");

/* ---- Fotos de perfil ------------------------------------------------------
   A camada 1 do glitch usa a foto do tema (abaixo).
   A camada 2 (negativo) vive no CSS — ver estilos.css — e não precisa de JS. */
const PERFIL = {
  light: "perfil.webp",
  dark: "perfil-dark.webp"
};

/* ---- Tema ---------------------------------------------------------------- */
const mqDark = matchMedia("(prefers-color-scheme: dark)");

/* Tema efetivamente visível: o escolhido, ou o do sistema se estiver em "auto" */
function effectiveDark() {
  const t = document.documentElement.dataset.theme || "auto";
  return t === "dark" || (t === "auto" && mqDark.matches);
}

/* ---- Blogue --------------------------------------------------------------
   Edite só este array para gerir os artigos: cada entrada cria um card
   completo (título, data, excerto e botão) automaticamente.
   "cta" é opcional — se omitido, usa a etiqueta padrão do idioma.          */
const POSTS = [
  { key: "post7", date: "2026-12-19", url: "#post-nothing" },
  { key: "post6", date: "2026-12-08", url: "#post-tradeoff" },
  { key: "post5", date: "2026-12-01", url: "#post-challenge" },
  { key: "post4", date: "2026-11-27", url: "#post-extreme" },
  { key: "post1", date: "2026-11-02", url: "#post-opsec" },
  { key: "post2", date: "2026-10-14", url: "#post-hardening" },
  { key: "post3", date: "2026-09-30", url: "#post-floss" }
];

const POST_ORDER = ["post-nothing", "post-tradeoff", "post-challenge", "post-extreme", "post-opsec", "post-hardening", "post-floss"];

document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  if (document.querySelector(".modal-overlay, .game-overlay")) return;
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;

  const id = decodeURIComponent(location.hash.slice(1));
  const i = POST_ORDER.indexOf(id);
  if (i === -1) return;

  const next = e.key === "ArrowRight" ? POST_ORDER[i + 1] : POST_ORDER[i - 1];
  if (next) location.hash = next;   // dispara o hashchange → syncPostView
});

/* ---- i18n --------------------------------------------------------------- */
const I18N = {
  "pt-PT": {
    devNoticeTitle: "Site em construção — e em boas mãos",
    devNoticeBody: "Esta página está ativa, mas em desenvolvimento contínuo: sou eu quem a constrói, ao meu ritmo — a minha prática de programação não é especialmente virada para websites, por isso vou evoluindo o site ao longo do tempo. O essencial já funciona; o resto vai aparecendo.",
    devNoticeBtn: "Perfeito, entrar",
    devNoticeClose: "Fechar aviso",
    siteTitle: "ethics.click",
    metaDesc: "ethics.click — freelancer independente. Hacking ético, OSINT, forense digital e segurança operacional: formação e soluções.",
    skip: "Saltar para o conteúdo",
    brand: "ethics.click",
    navServices: "Serviços", navAbout: "Sobre", navBlog: "Blogue", navContact: "Contacto",
    themeLabel: "Alternar modo escuro",
    menuLabel: "Abrir menu",
    prevLabel: "Artigo anterior", nextLabel: "Artigo seguinte",
    blogCta: "Ler artigo →",
    comingSoon: "Em breve — novos artigos a caminho",
    heroTitle: "Segurança e privacidade, ensinadas e aplicadas na prática.",
    heroSub: "A comodidade da vida digital tem um custo que raramente vemos: os nossos dados. Cada pesquisa, compra e mensagem gera informação sobre nós — e informação sobre pessoas confere poder sobre pessoas. A questão não é se esse poder existe, mas quem o detém.",
    heroSub1: "Privacidade e segurança são coisas distintas e complementares. A segurança protege os seus dados contra terceiros não autorizados; a privacidade garante que só quem deve vê-los os vê. E nenhuma das duas exige segredo: fechamos a porta da casa de banho por privacidade, não porque escondemos algo mau. 'Não tenho nada a esconder' não é um argumento — é uma renúncia.",
    heroSub2: "Em ethics.click, trabalhamos com base num princípio simples: avaliar primeiro os riscos reais (threat modelling) e depois escolher as medidas certas — testes de intrusão, planos de OPSEC à medida, sistemas endurecidos e software livre e de código aberto. Soluções práticas para indivíduos e organizações, sem mitos nem promessas vazias.",
    heroSub3: "Segurança, privacidade e liberdade não são luxos. São decisões — e começam num clique informado.",
    servicesTitle: "Soluções & Fundamentos — Serviços Qualificados",
    servicesIntro: "Formação e implementação, à distância ou presencial — planos e soluções para particulares e organizações.",
    svc1Title: "Hacking Ético & Pentesting",
    svc1Body: "Falhas encontradas por si custam menos do que encontradas por outros. Testes de intrusão autorizados e auditorias com relatório claro — do achado à correção.",
    svc1Tag: "Auditoria e formação · Âmbito definido em 48 h",
    svc2Title: "Forense Digital",
    svc2Body: "O que aconteceu, quando e com que provas. Preservação de evidências, análise de sistemas e reconstrução de incidentes — do primeiro rasto ao relatório que resiste a escrutínio.",
    svc2Tag: "Investigação e formação · Evidências que se sustentam",
    svc3Title: "OSINT Avançado",
    svc3Body: "Informação pública, usada seriamente. Recolha e análise de fontes abertas com metodologia e ética — para investigações próprias ou para elevar as suas capacidades.",
    svc3Tag: "Investigação e formação avançada · Método antes de ferramentas",
    svc4Title: "Segurança Operacional (OPSEC)",
    svc4Body: "Segurança que cabe na sua vida real. Plano escrito à medida — riscos avaliados, hábitos proporcionais, zero teatro — para proteger o trabalho e o dia-a-dia de cada pessoa ou equipa.",
    svc4Tag: "Plano escrito e implementável · À medida",
    svc5Title: "Hardening & Redes",
    svc5Body: "Sistemas endurecidos, redes sob controlo. Linux e Android reforçados com boas práticas de rede — e documentados para que cada pessoa ou organização mantenha tudo sozinha.",
    svc5Tag: "Documentado do primeiro ao último passo · Autonomia total",
    svc6Title: "Privacidade, Direitos Digitais & FLOSS",
    svc6Body: "Privacidade como direito, não como alternativa. Formação, sensibilização e trabalho de watchdog — com o Software Livre/Open Source como fundação de transparência e confiança verificável.",
    svc6Tag: "Formação e sensibilização · Base FLOSS",
    aboutTitle: "Sobre",
    aboutP1: "Sou freelancer independente por trás da ethics.click. Trabalho em cibersegurança, hacking ético, OSINT avançado, forense digital e segurança operacional — construindo e ensinando soluções práticas que protegem pessoas e os seus dados.",
    aboutP2: "Acredito na segurança, privacidade e liberdade através da colaboração e da educação — e no Software Livre/Open Source (FLOSS) como fundação para a transparência e a segurança orientada pela comunidade.",
    aboutP3: "Para lá do trabalho, a vida divide-se entre muitas atividades — profissionais e de lazer. É desse equilíbrio que nasce a minha forma de trabalhar: prática, direta e centrada nas pessoas — em como usam a tecnologia e em qual escolhem usar.",
    blogTitle: "Blogue",
    post1Title: "Segurança operacional para todos",
    post1Excerpt: "Como aplicar princípios de OPSEC no dia-a-dia — sem paranoias, sem complicações, apenas hábitos que fazem a diferença.",
    post2Title: "Notas de hardening para Linux",
    post2Excerpt: "Reforço mínimo de um sistema Linux: contas, rede e atualizações. As três coisas que mais importam, por esta ordem.",
    post3Title: "FLOSS: segurança orientada pela comunidade",
    post3Excerpt: "Porque o software livre e open source é a base da transparência — e porque a auditoria coletiva vale mais do que qualquer promessa fechada.",
    post4Title: "Extreme Privacy: as 20 ações essenciais",
    post4Excerpt: "O manual que o ex-investigador do FBI entregava a novos clientes: 20 ações concretas, em seis fases, para tornar a sua vida online radicalmente mais difícil de rastrear — e o essencial que qualquer pessoa pode começar hoje.",
    post5Title: "O desafio de 30 dias de segurança",
    post5Excerpt: "Um mês, quatro fases, uma ação por dia — da fundação às manutenções. Trinta passos pequenos para uma vida digital muito mais difícil de atacar.",
    post6Title: "O malabarismo digital: conveniência, privacidade e segurança",
    post6Excerpt: "Todas as decisões digitais são uma troca entre três forças em tensão. O modelo de ameaças certo transforma um dilema impossível em escolhas conscientes — para pessoas e organizações.",
    post7Title: "\u201CNão tenho nada a esconder\u201D: porque é que este argumento falha",
    post7Excerpt: "\u201CNão tenho nada a esconder\u201D não é um argumento — é uma renúncia. Os contrargumentos que uso quando alguém descarta a privacidade com estas cinco palavras.",
    contactTitle: "Contacto",
    contactIntro: "Um clique abre a conversa diretamente — e o contacto fica visível no cartão para poder guardá-lo ou copiá-lo.",
    cmEmailTitle: "Email",
    cmEmailCta: "Contactar por email →",
    cmEmailDesc: "A forma mais simples e universal de chegar até mim.",
    cmEmailPro1: "Funciona em qualquer dispositivo, sem instalar nada",
    cmEmailPro2: "Mensagem escrita, arquivável e pesquisável",
    cmEmailPro3: "Permite anexos e respostas pensadas com calma",
    cmEmailCon1: "Resposta pode demorar mais",
    cmEmailCon2: "Metadados ficam visíveis ao fornecedor de email",
    cmSignalTitle: "Signal",
    cmSignalCta: "Contactar no Signal →",
    cmSignalDesc: "Mensagens e chamadas encriptadas de ponta a ponta.",
    cmSignalPro1: "Encriptação ponta-a-ponta por predefinição",
    cmSignalPro2: "Chamadas de voz e vídeo seguras",
    cmSignalPro3: "Recolha mínima de metadados",
    cmSignalCon1: "Ambos precisam de ter a aplicação instalada",
    cmSignalCon2: "Exige criar conta com um número de telefone",
    cmPhoneTitle: "Telefone (PT)",
    cmPhoneCta: "Ligar agora →",
    cmPhoneDesc: "Para o que é urgente ou precisa de voz, imediatamente.",
    cmPhonePro1: "Imediato e direto, ideal para urgências",
    cmPhonePro2: "Não exige instalar aplicações",
    cmPhoneCon1: "Chamadas e SMS não são encriptadas",
    cmPhoneCon2: "Expõe o número e fica sujeito a interceção na rede",
    quote: "Sem privacidade, não existe liberdade; sem liberdade, nenhuma segurança merece ser desejada",
    footerNote: "sem cookies, sem rastreio, sem JavaScript além de um seletor de tema e idioma.",
    navTools: "Ferramentas",
    toolsTitle: "Ferramentas",
    toolsIntro: "As ferramentas que uso e recomendo no dia-a-dia — e que apoio. Um clique abre o site oficial de cada uma.",
    toolOpenWRTDesc: "Firmware livre para routers — rede doméstica sob o teu controlo.",
    toolMollyDesc: "Fork do Signal para Android, endurecido para privacidade.",
    toolGrapheneDesc: "Android endurecido, focado em privacidade e segurança.",
    toolTutaDesc: "Email encriptado de ponta a ponta, sem publicidade.",
    toolQubesDesc: "Segurança por compartimentação, via isolamento.",
    toolMullvadDesc: "Browser endurecido contra rastreio e fingerprinting — sem concessões.",
    toolTorDesc: "Rede de anonimato contra vigilância e rastreio.",
    toolWireGuardDesc: "VPN moderna e minimalista — rápida, encriptada, com código pequeno e auditável.",
    toolKeePassXCDesc: "Gestor de palavras-passe KeePass multiplataforma.",
    toolCorebootDesc: "Firmware livre que substitui BIOS/UEFI proprietárias — a cadeia de arranque em código auditável.",
    toolSecureblueDesc: "Desktop Linux endurecido, baseado em Fedora Atomic — segurança real desde o primeiro arranque.",
    toolVeraCryptDesc: "Encriptação de discos e volumes em tempo real — sucessora auditada do TrueCrypt.",
    playCta: "▶ Testa os teus conhecimentos",
    playHint: "Zero → Hero: 20 perguntas sorteadas de cada vez — da Ovelha Perdida ao Herói Digital.",
    gameLabel: "Jogo Zero → Hero",
    gameCloseLabel: "Fechar jogo",
  },
  "en-US": {
    devNoticeTitle: "Site under construction — and in good hands",
    devNoticeBody: "This page is live but still taking shape: I'm building it myself, at my own pace — web development isn't my main craft, so the site evolves over time. The essentials already work; the rest lands as it's ready.",
    devNoticeBtn: "Got it, come in",
    devNoticeClose: "Close notice",
    siteTitle: "ethics.click",
    metaDesc: "ethics.click — independent freelancer. Ethical hacking, OSINT, digital forensics and operational security: training and solutions.",
    skip: "Skip to content",
    brand: "ethics.click",
    navServices: "Services", navAbout: "About", navBlog: "Blog", navContact: "Contact",
    themeLabel: "Toggle dark mode",
    menuLabel: "Open menu",
    prevLabel: "Previous post", nextLabel: "Next post",
    blogCta: "Read post →",
    comingSoon: "Coming soon — new posts on the way",
    heroTitle: "Security and privacy, taught and applied hands-on.",
    heroSub: "The convenience of digital life carries a cost we rarely see: our data. Every search, purchase and message generates information about us — and information about people confers power over people. The question is not whether that power exists, but who holds it.",
    heroSub1: "Privacy and security are distinct yet complementary. Security protects your data from unauthorised access; privacy ensures that only the intended parties see it. Neither requires secrecy: we close the bathroom door for privacy, not because we are hiding something. 'I have nothing to hide' is not an argument — it is a surrender.",
    heroSub2: "At ethics.click, we work from a simple principle: assess real risks first (threat modelling), then choose the right measures — penetration testing, tailored OPSEC plans, hardened systems, and Free/Libre and Open Source Software. Practical solutions for individuals and organisations, without myths or empty promises.",
    heroSub3: "Security, privacy and freedom are not luxuries. They are decisions — and they begin with an informed click.",
    servicesTitle: "Solutions & Fundamentals — Qualified Services",
    servicesIntro: "Training and implementation, remote or in person — plans and solutions for individuals and organizations.",
    svc1Title: "Ethical Hacking & Pentesting",
    svc1Body: "Flaws you find first cost less than flaws others find. Authorized penetration tests and audits with plain-language reports — from discovery to fix.",
    svc1Tag: "Audit and training · Scope defined in 48 h",
    svc2Title: "Digital Forensics",
    svc2Body: "What happened, when, and with what proof. Evidence preservation, system analysis and incident reconstruction — from the first trace to a report that withstands scrutiny.",
    svc2Tag: "Investigation and training · Evidence that holds up",
    svc3Title: "Advanced OSINT",
    svc3Body: "Public information, used seriously. Open-source collection and analysis with methodology and ethics — for your own investigations or to sharpen your capabilities.",
    svc3Tag: "Investigation and advanced training · Method before tools",
    svc4Title: "Operational Security (OPSEC)",
    svc4Body: "Security that fits real life. A written, tailored plan — risks assessed, habits proportionate, zero theatre — protecting each person's or team's professional and daily life.",
    svc4Tag: "Written, implementable plan · Tailored",
    svc5Title: "Hardening & Networking",
    svc5Body: "Hardened systems, networks under control. Linux and Android reinforced with network best practices — documented so every person or organisation maintains it all themselves.",
    svc5Tag: "Documented from first to last step · Full autonomy",
    svc6Title: "Privacy, Digital Rights & FLOSS",
    svc6Body: "Privacy as a right, not an alternative. Training, awareness and watchdog work — with Free/Libre and Open Source Software as the foundation of transparency and verifiable trust.",
    svc6Tag: "Training and awareness · FLOSS-grounded",
    aboutTitle: "About",
    aboutP1: "I'm an independent freelancer behind ethics.click. I work in cybersecurity, ethical hacking, advanced OSINT, digital forensics and operational security — building and teaching practical solutions that protect people and their data.",
    aboutP2: "I believe in security, privacy and freedom through collaboration and education — and in Free/Libre and Open Source Software as the foundation for transparency and community-driven security.",
    aboutP3: "Beyond work, life is split across many activities — professional and leisure alike. That balance shapes how I work: practical, direct and centred on people — on how they use technology, and which technology they choose to use.",
    blogTitle: "Blog",
    post1Title: "Operational security for everyone",
    post1Excerpt: "Applying OPSEC principles to daily life — no paranoia, no complexity, just habits that make a difference.",
    post2Title: "Linux hardening notes",
    post2Excerpt: "Minimal hardening for a Linux system: accounts, networking and updates. The three things that matter most, in that order.",
    post3Title: "FLOSS: community-driven security",
    post3Excerpt: "Why free and open source software is the foundation of transparency — and why collective auditing beats any closed promise.",
    post4Title: "Extreme Privacy: the 20 must-do actions",
    post4Excerpt: "The playbook a former FBI investigator handed new clients: 20 concrete actions, in six phases, to make your online life radically harder to track — and the essentials anyone can start today.",
    post5Title: "The 30-day security challenge",
    post5Excerpt: "One month, four phases, one action per day — from foundations to maintenance. Thirty small steps toward a digital life that's much harder to attack.",
    post6Title: "The digital juggling act: convenience, privacy and security",
    post6Excerpt: "Every digital decision trades off three forces in tension. The right threat model turns an impossible dilemma into conscious choices — for individuals and organisations alike.",
    post7Title: "\u201CI have nothing to hide\u201D: why this argument fails",
    post7Excerpt: "\u201CI have nothing to hide\u201D isn't an argument — it's a surrender. The counter-arguments I use when someone dismisses privacy with those five words.",
    contactTitle: "Contact",
    contactIntro: "One click opens the conversation directly — and the contact stays visible on the card so you can save or copy it.",
    cmEmailTitle: "Email",
    cmEmailCta: "Contact by email →",
    cmEmailDesc: "The simplest and most universal way to reach me.",
    cmEmailPro1: "Works on any device, nothing to install",
    cmEmailPro2: "Written message, archivable and searchable",
    cmEmailPro3: "Supports attachments and well-thought replies",
    cmEmailCon1: "Reply may take longer",
    cmEmailCon2: "Metadata is visible to the email provider",
    cmSignalTitle: "Signal",
    cmSignalCta: "Contact on Signal →",
    cmSignalDesc: "End-to-end encrypted messages and calls.",
    cmSignalPro1: "End-to-end encryption by default",
    cmSignalPro2: "Secure voice and video calls",
    cmSignalPro3: "Minimal metadata collection",
    cmSignalCon1: "Both sides need the app installed",
    cmSignalCon2: "Requires creating an account with a phone number",
    cmPhoneTitle: "Phone (PT)",
    cmPhoneCta: "Call now →",
    cmPhoneDesc: "For anything urgent or that needs a voice, right away.",
    cmPhonePro1: "Immediate and direct, ideal for emergencies",
    cmPhonePro2: "No app installation required",
    cmPhoneCon1: "Calls and SMS are not encrypted",
    cmPhoneCon2: "Exposes the number and is subject to network interception",
    quote: "Without privacy, there is no freedom; without freedom, there is no security worth having.",
    footerNote: "no cookies, no tracking, no JavaScript beyond a theme and language toggle.",
    navTools: "Tools",
    toolsTitle: "Tools",
    toolsIntro: "The tools I use and stand behind day to day. One click opens each project's official site.",
    toolOpenWRTDesc: "Free firmware for routers — your home network under your control.",
    toolMollyDesc: "A Signal fork for Android, hardened for privacy.",
    toolGrapheneDesc: "Hardened Android focused on privacy and security.",
    toolTutaDesc: "End-to-end encrypted email, ad-free.",
    toolQubesDesc: "Security by compartmentalization, through isolation.",
    toolMullvadDesc: "Hardened browser against tracking and fingerprinting — no compromises.",
    toolTorDesc: "Anonymity network against surveillance and tracking.",
    toolWireGuardDesc: "A modern, minimal VPN — fast, encrypted, with a small auditable codebase.",
    toolKeePassXCDesc: "Cross-platform KeePass password manager.",
    toolCorebootDesc: "Free firmware replacing proprietary BIOS/UEFI — a boot chain you can actually audit.",
    toolSecureblueDesc: "Hardened Linux desktop, built on Fedora Atomic — real security from first boot.",
    toolVeraCryptDesc: "Real-time disk and volume encryption — an audited successor to TrueCrypt.",
    playCta: "▶ Test your knowledge",
    playHint: "Zero → Hero: 20 questions, reshuffled every run — from Lost Sheep to Digital Hero.",
    gameLabel: "Zero → Hero game",
    gameCloseLabel: "Close game",
  }
};

const $ = (sel) => document.querySelector(sel);
let currentLang = "pt-PT";

/* ---- Blogue: renderização do slider (DOM seguro, sem innerHTML) ----------
   Cada card recebe um botão gerado automaticamente a partir do "url"
   do post — para alterar um link no futuro, basta editar POSTS.
   O primeiro card é sempre o "Em breve"; ao carregar, a vista salta
   para o primeiro artigo, deixando-o apenas meio visível à esquerda.       */
function renderBlog(lang) {
  const dict = I18N[lang] || I18N["en-US"];
  const track = $("#blogTrack");
  track.innerHTML = "";

  /* Cartão "Em breve" — primeiro da fila, desliza com os restantes */
  const soon = document.createElement("article");
  soon.className = "card blog-card coming-soon";
  const soonTitle = document.createElement("h3");
  soonTitle.textContent = dict.comingSoon;
  soon.appendChild(soonTitle);
  track.appendChild(soon);

  for (const p of POSTS) {
    const card = document.createElement("article");
    card.className = "card blog-card";

    const h3 = document.createElement("h3");
    const a = document.createElement("a");
    a.href = p.url;
    a.textContent = dict[p.key + "Title"];
    h3.appendChild(a);

    const excerpt = document.createElement("p");
    excerpt.textContent = dict[p.key + "Excerpt"];

    /* Botão "ler artigo" — liga sempre ao url deste post */
    const btn = document.createElement("a");
    btn.className = "blog-cta";
    btn.href = p.url;
    btn.textContent = p.cta || dict.blogCta;

    const time = document.createElement("time");
    time.setAttribute("datetime", p.date);
    time.textContent = p.date;

    card.append(h3, excerpt, btn, time);
    track.appendChild(card);
  }

  /* Começar com o primeiro artigo visível:
     o "Em breve" fica escondido meio cartão à esquerda. */
  const cards = track.querySelectorAll(".blog-card");
  const first = cards[1]; // índice 0 é o "Em breve"
  if (first) {
    requestAnimationFrame(() => {
      const left =
        first.getBoundingClientRect().left -
        track.getBoundingClientRect().left +
        track.scrollLeft;
      track.scrollTo({
        left: left - (track.clientWidth - first.offsetWidth) / 2,
        behavior: "auto"
      });
    });
  }
}

/* ---- Idioma -------------------------------------------------------------- */
function setLang(lang, persist = true) {
  const dict = I18N[lang] || I18N["en-US"];
  currentLang = lang === "pt-PT" ? "pt-PT" : "en-US";
  document.documentElement.lang = currentLang;
  document.title = dict.siteTitle;
  for (const el of document.querySelectorAll("[data-i18n]")) {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  }
  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    const key = el.getAttribute("data-i18n-aria");
    if (dict[key]) el.setAttribute("aria-label", dict[key]);
  }
  $("#langBtn").textContent = currentLang === "pt-PT" ? "EN" : "PT";
  renderBlog(currentLang);
  if (persist) localStorage.setItem("lang", currentLang);
}

function cycleTheme() {
  const order = ["auto", "dark", "light"];
  const current = document.documentElement.dataset.theme || "auto";
  const idx = order.indexOf(current) === -1 ? 0 : order.indexOf(current);
  const nextTheme = order[(idx + 1) % order.length];
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("theme", nextTheme);
  applyPhotoForTheme(); // a foto (e a camada 1 do glitch) acompanham o tema
}

/* ---- Slider do blogue ---------------------------------------------------- */
function slideBy(dir) {
  const track = $("#blogTrack");
  const card = track.querySelector(".blog-card");
  const step = card ? card.offsetWidth + 16 : 320;
  track.scrollBy({ left: dir * step, behavior: "smooth" });
}

/* ---- Artigos integrados: mostra/esconde conforme o hash ------------------ */
function syncPostView() {
  const id = decodeURIComponent(location.hash.slice(1));
  let opened = null;
  for (const view of document.querySelectorAll(".post-view")) {
    const isOpen = view.id === id;
    view.hidden = !isOpen;
    if (isOpen) opened = view;
  }
  if (opened) opened.scrollIntoView({ behavior: "smooth" });
}

/* ---- Contacto: um clique revela o contacto e comunica diretamente -------- */
function buildContactLink(type) {
  const a = document.createElement("a");
  if (type === "email") {
    a.href = "mailto:" + CONTACT.email;
    a.textContent = CONTACT.email;
  } else if (type === "signal") {
    a.href = CONTACT.signalUrl;
    a.textContent = CONTACT.signalUser;
  } else if (type === "phone") {
    a.href = "tel:" + CONTACT.phone;
    a.textContent = CONTACT.phonePretty;
  }
  return a;
}

/* ---- Modal Signal (apenas desktop) ---------------------------------------
   Mostra uma janela com o QR code do Signal + o username em link.
   Fecha com ✕, com a tecla Esc ou clicando fora da caixa.                  */
function openSignalModal() {
  /* Revela também o contacto no cartão, como nos outros métodos */
  const target = document.getElementById("reveal-signal");
  if (target && target.hidden) {
    target.replaceChildren(buildContactLink("signal"));
    target.hidden = false;
  }

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const box = document.createElement("div");
  box.className = "modal-box";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Signal");

  const close = document.createElement("button");
  close.className = "modal-close";
  close.type = "button";
  close.textContent = "✕";
  close.setAttribute("aria-label", "Fechar");

  const img = document.createElement("img");
  img.src = SIGNAL_QR;
  img.alt = "QR code do Signal";
  img.width = 240;
  img.height = 240;
  /* Se a imagem não existir, mostra o link sem quebrar a página */
  img.addEventListener("error", () => img.remove());

  const hint = document.createElement("p");
  hint.className = "modal-hint";
  hint.textContent =
    currentLang === "pt-PT"
      ? "No Signal: Definições → Imagem de perfil → QR code → digitalizar."
      : "In Signal: Settings → Profile → QR code → scan.";

  const linkP = document.createElement("p");
  linkP.className = "modal-link";
  linkP.append(buildContactLink("signal"));

  const onKey = (e) => { if (e.key === "Escape") hide(); };
  const hide = () => {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
  };

  close.addEventListener("click", hide);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
  document.addEventListener("keydown", onKey);

  box.append(close, img, hint, linkP);
  overlay.append(box);
  document.body.append(overlay);
  close.focus();
}

/* ---- Modal do jogo Zero → Hero (game.html em iframe) --------------------- */
function openGameModal() {
  const overlay = document.createElement("div");
  overlay.className = "game-overlay";

  const box = document.createElement("div");
  box.className = "game-box";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Zero → Hero");

  const close = document.createElement("button");
  close.className = "game-close";
  close.type = "button";
  close.textContent = "✕";
  close.setAttribute("aria-label", currentLang === "pt-PT" ? "Fechar jogo" : "Close game");

  const frame = document.createElement("iframe");
  frame.src = "game.html?lang=" + encodeURIComponent(currentLang);
  frame.title = "Zero → Hero · Digital Hygiene Game";

  const onKey = (e) => { if (e.key === "Escape") hide(); };
  const hide = () => {
    overlay.remove();                 // remove também o iframe: o jogo para
    document.removeEventListener("keydown", onKey);
  };

  close.addEventListener("click", hide);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
  document.addEventListener("keydown", onKey);

  box.append(close, frame);
  overlay.append(box);
  document.body.append(overlay);
  close.focus();
}

/* ---- Foto de perfil protegida + glitch ------------------------------------
   A foto troca com o tema e a camada 1 do glitch acompanha-a.
   A camada 2 (negativo) é fixa no CSS e não precisa de JS.
   Se a foto falhar, mostra a silhueta e desliga a camada 1 do glitch.      */
let photoFailedOnce = false; // evita loop infinito se também o fallback falhar

/** Camada 1 do glitch (a do tema). A camada 2 vive no CSS. */
const glitchLayer1 = () => document.querySelector("#photoWrap > .glitch-layer:nth-of-type(1)");

/* Só a camada 1 é gerida aqui — o negativo é fixo no CSS. */
function setGlitchImage(src) {
  const layer = glitchLayer1();
  if (layer) layer.style.backgroundImage = src ? `url("${src}")` : "";
}

function applyPhotoForTheme() {
  const img = $("#profilePhoto");
  if (!img || photoFailedOnce) return;
  const wanted = effectiveDark() ? PERFIL.dark : PERFIL.light;
  if (img.dataset.current === wanted) return; // já é a certa
  img.dataset.current = wanted;
  img.src = wanted;
  setGlitchImage(wanted); // a camada 1 do glitch segue a foto do tema
}

/* ---- Cortes aleatórios no glitch ------------------------------------------
   O glitch corre sempre à velocidade normal; a cada 3–9 s há 45% de
   chance de "cortar o sinal" durante 0,4–2,5 s (classe .glitch-off).
   As animações continuam a correr escondidas, por isso o glitch retoma
   num ponto diferente — nunca retoma do mesmo fotograma congelado.
   Respeita prefers-reduced-motion.                                        */
function randomGlitchLoop() {
  const wrap = $("#photoWrap");
  if (!wrap) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const schedule = () => {
    setTimeout(() => {
      if (!photoFxEnabled) return;               // ← para o loop
      if (Math.random() < 0.45 && !reduced.matches) {
        wrap.classList.add("glitch-off");
        setTimeout(() => wrap.classList.remove("glitch-off"),
                   400 + Math.random() * 2100);
      }
      schedule();
    }, 3000 + Math.random() * 6000);
  };
  schedule();
}

/* ---- FX aleatório de filtros na foto de perfil (3 s) ----------------------
   Mistura 2–4 filtros CSS aleatórios (estilo W3Schools: grayscale, sepia,
   hue-rotate, invert, saturate, contrast, blur, brightness, opacity)
   durante 3 segundos. Convive com o glitch: camadas por cima, filtro
   na imagem de base. Respeita prefers-reduced-motion e o fallback.        */
const FILTER_POOL = [
  () => `grayscale(${(Math.random()).toFixed(2)})`,
  () => `sepia(${(Math.random() * 0.9).toFixed(2)})`,
  () => `hue-rotate(${Math.floor(Math.random() * 360)}deg)`,
  () => `invert(${(Math.random() * 0.6).toFixed(2)})`,
  () => `saturate(${(Math.random() * 2.5).toFixed(2)})`,
  () => `contrast(${(0.6 + Math.random() * 1.2).toFixed(2)})`,
  () => `blur(${(Math.random() * 2).toFixed(1)}px)`,
  () => `brightness(${(0.7 + Math.random() * 0.9).toFixed(2)})`
];

function randomFilterBurst() {
  const img = $("#profilePhoto");
  if (!img || photoFailedOnce) return;          // não aplicar sobre a silhueta
  if (img.matches(".about-photo:hover")) return;

  const count = 2 + Math.floor(Math.random() * 3);   // 2 a 4 filtros
  const picks = FILTER_POOL.slice().sort(() => Math.random() - 0.5).slice(0, count);
  img.style.filter = picks.map((f) => f()).join(" ");

  setTimeout(() => { img.style.filter = ""; }, 3000);
}

function randomFilterLoop() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;

  const schedule = () => {
    setTimeout(() => {
      if (!photoFxEnabled) return;               // ← para o loop
      if (Math.random() < 0.5) randomFilterBurst();
      schedule();
    }, 5000 + Math.random() * 7000);
  };
  schedule();
}

function setupPhotoProtection() {
  const img = $("#profilePhoto");
  const wrap = $("#photoWrap");
  if (!img || !wrap) return;
  const FALLBACK = img.dataset.fallback;
  const BLOCK_SIZE = 16;

  // Se a foto do tema não carregar, mostra a silhueta (uma vez só)
  img.addEventListener("error", () => {
    if (photoFailedOnce) return;
    photoFailedOnce = true;
    img.src = FALLBACK;
    setGlitchImage("");        // sem glitch sobre a silhueta
  });

  // Sem menu de contexto, sem arrastar
  wrap.addEventListener("contextmenu", (e) => e.preventDefault());
  wrap.addEventListener("dragstart", (e) => e.preventDefault());

  // Foto inicial conforme o tema atual
  applyPhotoForTheme();

  // Se o sistema mudar de tema enquanto o site está em "auto", acompanha
  mqDark.addEventListener("change", () => {
    if ((document.documentElement.dataset.theme || "auto") === "auto") applyPhotoForTheme();
  });

  window.addEventListener("beforeprint", () => {
    try {
      const tiny = document.createElement("canvas");
      tiny.width = BLOCK_SIZE; tiny.height = BLOCK_SIZE;
      const ctx = tiny.getContext("2d");
      ctx.drawImage(img, 0, 0, BLOCK_SIZE, BLOCK_SIZE);
      img.src = tiny.toDataURL();
      wrap.classList.add("pixelated");
    } catch (_) { /* se o canvas falhar, a foto simplesmente não é alterada */ }
  });

  window.addEventListener("afterprint", () => {
    wrap.classList.remove("pixelated");
    photoFailedOnce = false;         // pode voltar a tentar as fotos do tema
    img.dataset.current = "";        // força recarga da foto do tema atual
    applyPhotoForTheme();
  });
}

window.addEventListener("hashchange", syncPostView);
syncPostView(); // cobre a chegada a index.html#post-opsec por link direto

/* ---- FX da foto: desligar 15 s depois de a secção Sobre aparecer ---- */
let photoFxEnabled = true;

function stopPhotoFx() {
  photoFxEnabled = false;
  const wrap = $("#photoWrap");
  if (wrap) wrap.classList.add("fx-off");
}

/* ---- Arranque ------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;

  const savedLang = localStorage.getItem("lang");
  const browserLang = navigator.language?.toLowerCase().startsWith("pt") ? "pt-PT" : "en-US";
  setLang(savedLang === "pt-PT" ? "pt-PT" : (savedLang === "en-US" ? "en-US" : browserLang), Boolean(savedLang));

  $("#langBtn").addEventListener("click", () =>
    setLang(currentLang === "pt-PT" ? "en-US" : "pt-PT"));

  $("#themeBtn").addEventListener("click", cycleTheme);
  $("#year").textContent = new Date().getFullYear();

  // Fallback para logos em falta: tile com a inicial
  document.querySelectorAll(".tool-card img").forEach((img) => {
    img.addEventListener("error", () => {
      const tile = document.createElement("span");
      tile.className = "tool-fallback";
      tile.textContent = img.closest(".tool-card")
        .querySelector(".tool-name").textContent.charAt(0);
      img.replaceWith(tile);
    }, { once: true });
  });

  // Menu mobile
  const nav = $("#mainNav"), menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "✕" : "☰";
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.textContent = "☰";
    }
  });

  // Slider do blogue
  $("#blogPrev").addEventListener("click", () => slideBy(-1));
  $("#blogNext").addEventListener("click", () => slideBy(1));

  $("#playBtn").addEventListener("click", () => {
    window.open("mr_robot.html?lang=" + encodeURIComponent(currentLang), "_blank", "noopener");
  });

  // Contactos: no Signal, em desktop, abre a janela com o QR code;
  // nos restantes casos revela o contacto e aciona a comunicação direta
  for (const btn of document.querySelectorAll(".cta[data-contact]")) {
    btn.addEventListener("click", () => {
      const type = btn.dataset.contact;

      /* Signal em desktop → janela com o QR code */
      if (type === "signal" && isDesktop.matches) {
        btn.hidden = true;
        openSignalModal();
        return;
      }

      /* Comportamento original (mobile + email + telefone) */
      const target = document.getElementById("reveal-" + type);
      if (!target.hidden) return;
      const link = buildContactLink(type);
      target.replaceChildren(link);
      target.hidden = false;
      btn.hidden = true;
      link.click();
    });
  }

  // Proteção da foto de perfil (+ troca por tema + glitch)
  setupPhotoProtection();

  // FX aleatório de filtros (por cima do glitch)
  randomFilterLoop();

  // Cortes aleatórios no glitch (por cima do loop contínuo do CSS)
  randomGlitchLoop();

  // ▶ Test your knowledge: pequeno até a secção chegar, depois cresce devagar
  const playBtn = $("#playBtn");
  if (playBtn) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) playBtn.classList.add("shrink");

    const target = playBtn.closest("section");
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        playBtn.classList.add("grown");
        io.disconnect();                  // cresce só na primeira chegada
      }
    }, { threshold: 0.5 });
    io.observe(target);
  }

  // 15 s após chegar à secção Sobre, os efeitos da foto param
  const about = $("#about");
  if (about) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();                  // conta a partir da 1.ª chegada
        setTimeout(stopPhotoFx, 15000);
      }
    }, { threshold: 0.2 });
    io.observe(about);
  }

  // Aviso de desenvolvimento: mostra-se até o visitante o dispensar
  const notice = $("#devNotice");
  if (notice && !localStorage.getItem("devNoticeSeen")) {
    notice.hidden = false;

    const closeNotice = () => {
      notice.hidden = true;
      localStorage.setItem("devNoticeSeen", "1");
    };

    $("#devNoticeOk").addEventListener("click", closeNotice);
    $("#devNoticeClose").addEventListener("click", closeNotice);
    notice.addEventListener("click", (e) => { if (e.target === notice) closeNotice(); });
    document.addEventListener("keydown", function onEsc(e) {
      if (e.key === "Escape") {
        closeNotice();
        document.removeEventListener("keydown", onEsc);
      }
    });

    // Seletor de idioma da janela
    const syncPicker = () => {
      notice.querySelectorAll(".lang-opt").forEach((b) =>
        b.classList.toggle("active", b.dataset.lang === currentLang));
    };
    syncPicker(); // marca o idioma já detetado no arranque

    notice.querySelectorAll(".lang-opt").forEach((b) =>
      b.addEventListener("click", () => {
        setLang(b.dataset.lang);          // traduz o site TODO e guarda em localStorage
        syncPicker();                     // move o destaque para a opção escolhida
      }));
  }

});