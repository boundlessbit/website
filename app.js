"use strict";

/* ---- Contactos (edite aqui os seus dados reais) -------------------------- */
const CONTACT = {
  email: "info@ethics.click",
  signalUser: "ethics_click.01",
  signalUrl: "https://signal.me/#eu/hTSsEJpOLLodu34geTBqpUdqZiQe2-fU-_X-lOOLFdLedxW_fMhMN6EKGKwtjzms"
};

/* ---- QR code do Signal (apenas desktop) ---------------------------------- */
const SIGNAL_QR = "signal-qr.png";

const isDesktop = matchMedia("(min-width: 721px) and (pointer: fine)");

/* ---- Fotos de perfil ------------------------------------------------------ */
const PERFIL = {
  light: "perfil.webp",
  dark: "perfil-dark.webp"
};

/* ---- Tema ---------------------------------------------------------------- */
const mqDark = matchMedia("(prefers-color-scheme: dark)");

function effectiveDark() {
  const t = document.documentElement.dataset.theme || "auto";
  return t === "dark" || (t === "auto" && mqDark.matches);
}

/* ---- Blogue -------------------------------------------------------------- */
const POSTS = [
  { key: "post8", date: "2026-12-18", url: "autonomia-digital.html" },
  { key: "post7", date: "2026-12-05", url: "nada-a-esconder.html" },
  { key: "post6", date: "2026-11-10", url: "malabarismo-digital.html" },
  { key: "post5", date: "2026-10-16", url: "desafio-30-dias.html" },
  { key: "post4", date: "2026-09-21", url: "extreme-privacy.html" },
  { key: "post3", date: "2026-08-27", url: "opsec-para-todos.html" },
  { key: "post2", date: "2026-08-02", url: "hardening-linux.html" },
  { key: "post1", date: "2026-07-08", url: "floss.html" }
];

/* Ordem cronológica para navegação ←/→ (mais antigo → mais recente).
   Os artigos vivem em ficheiros próprios, pelo que as setas navegam
   entre páginas, não entre hashes. */
const POST_ORDER = [...POSTS].sort((a, b) => a.date.localeCompare(b.date));

const postSlug = (s) => s.replace(/\.html$/, "").replace(/\/+$/, "");

document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  if (document.querySelector(".modal-overlay")) return;
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;

  const file = postSlug(location.pathname.split("/").pop() || "index.html");
  const hash = postSlug(decodeURIComponent(location.hash.slice(1)));
  const i = POST_ORDER.findIndex(
    (p) => postSlug(p.url) === (file === "index" ? hash : file)
  );
  if (i === -1) return;

  const next = e.key === "ArrowRight" ? POST_ORDER[i + 1] : POST_ORDER[i - 1];
  if (next) location.href = next.url;
});

/* FIX: numeração cronológica pela data de publicação (mais antigo = 01) */
const POST_NUM = Object.fromEntries(
  [...POSTS]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p, idx) => [p.key, String(idx + 1).padStart(2, "0")])
);

/* ---- i18n --------------------------------------------------------------- */
const I18N = {
  "pt-PT": {
    packTitle: "Pacote inicial — Segurança digital, de ponta a ponta",
    packIntro: "Acompanho-o, de forma personalizada, na configuração da sua segurança digital — de ponta a ponta. Este pacote inicial foi pensado para a sua vida pessoal, profissional ou para ambas. Começamos por analisar o seu modelo de ameaças: o que pretende proteger e de quem. A partir daí, definimos cada solução em função das suas necessidades:",
    packT1: "Equipamento",
    packD1: "computador, telemóvel e acessórios adequados ao seu caso",
    packT2: "Sistemas",
    packD2: "soluções seguras e orientadas para a privacidade, como Linux no computador e uma configuração reforçada do Android no telemóvel",
    packT3: "Identidade digital",
    packD3: "separação de contas e atividades, gestor de palavras-passe offline, chaves de autenticação multifator e email seguro com domínio próprio",
    packT4: "Dados",
    packD4: "armazenamento encriptado e cópias de segurança segundo a regra 3-2-1, com restauros testados",
    packT5: "Rede e hábitos",
    packD5: "router configurado de forma segura, VPN própria, navegador reforçado e boas práticas de segurança digital no dia a dia",
    packClose: "Fica tudo instalado, documentado e explicado passo a passo, para que possa gerir a sua segurança com autonomia — sem depender de mim.",
    tqTitle: "Questionário sobre o seu modelo de ameaças",
    tqDesc: "Demora cerca de 15 minutos e é preenchido no seu dispositivo. As respostas só são enviadas quando submete o questionário.",
    tqBtn: "Preencher o questionário →",
    devNoticeTitle: "Site 99% completo ..",
    devNoticeBody: "Este site foi construído e é mantido por mim. Todas as funcionalidades essenciais estão ativas, e continuo ativamente a melhorá-lo ao longo do tempo.",
    devNoticeBtn: "Continuar para o site",
    devNoticeClose: "Fechar aviso",
    devNoticeBadge: "Em aperfeiçoamento",
    siteTitleFull: "ethics.click - Cibersegurança & Privacidade",
    langLabel: "Mudar o idioma",
    siteTitle: "ethics.click",
    metaDesc: "ethics.click - freelancer independente. Hacking ético, OSINT, forense digital e segurança operacional: formação e soluções.",
    skip: "Saltar para o conteúdo",
    brand: "ethics.click",
    navServices: "Serviços", navAbout: "Sobre", navBlog: "Blogue", navContact: "Contacto",
    themeLabel: "Alternar modo escuro",
    menuLabel: "Abrir menu",
    prevLabel: "Artigo anterior", nextLabel: "Artigo seguinte",
    blogCta: "Ler artigo →",
    comingSoon: "Em breve - novos artigos a caminho",
    heroTitle: "Segurança e privacidade, ensinadas e aplicadas na prática.",
    heroSub:  "A comodidade da vida digital tem um custo que raramente vemos: os nossos dados. Cada pesquisa, compra e mensagem gera informação sobre nós — e quem dispõe de informação sobre as pessoas ganha poder sobre elas. A questão não é se esse poder existe, mas quem o detém.",
    heroSub1: "Privacidade e segurança são distintas, mas complementares. A segurança protege os seus dados contra o acesso de terceiros não autorizados; a privacidade garante que só as pessoas certas têm acesso a eles. E nenhuma delas exige que tenha algo a esconder: fechamos a porta da casa de banho por privacidade, não por estarmos a esconder algo de errado. «Não tenho nada a esconder» não é um argumento — é uma renúncia.",
    heroSub2: "Na ethics.click, partimos de um princípio simples: primeiro, avaliamos os riscos reais; depois, escolhemos as medidas adequadas. Isso pode incluir testes de intrusão, planos de segurança operacional (OPSEC) à medida, sistemas reforçados e software livre e de código aberto. Soluções práticas para pessoas e organizações, sem mitos nem promessas vazias.",
    heroSub3: "Segurança, privacidade e liberdade não são luxos. São escolhas — e começam com um clique informado.",
    servicesTitle: "Soluções e fundamentos — serviços especializados",
    servicesIntro: "Formação e implementação, à distância ou presencial - planos e soluções para particulares e organizações.",
    svc1Title: "Hacking Ético & Pentesting",
    svc1Body: "Falhas encontradas por si custam menos do que encontradas por outros. Testes de intrusão autorizados e auditorias com relatório claro - do achado à correção.",
    svc1Tag: "Auditoria e formação · Âmbito definido em 48 h",
    svc2Title: "Forense Digital",
    svc2Body: "O que aconteceu, quando e com que provas. Preservação de evidências, análise de sistemas e reconstrução de incidentes - do primeiro rasto ao relatório que resiste a escrutínio.",
    svc2Tag: "Investigação e formação · Evidências que se sustentam",
    svc3Title: "OSINT Avançado",
    svc3Body: "Informação pública, usada seriamente. Recolha e análise de fontes abertas com metodologia e ética - para investigações próprias ou para elevar as suas capacidades.",
    svc3Tag: "Investigação e formação avançada · Método antes de ferramentas",
    svc4Title: "Segurança Operacional (OPSEC)",
    svc4Body: "Segurança que cabe na sua vida real. Plano escrito à medida - riscos avaliados, hábitos proporcionais, zero teatro - para proteger o trabalho e o dia-a-dia de cada pessoa ou equipa.",
    svc4Tag: "Plano escrito e implementável · À medida",
    svc5Title: "Hardening & Redes",
    svc5Body: "Sistemas endurecidos, redes sob controlo. Linux e Android reforçados com boas práticas de rede - e documentados para que cada pessoa ou organização mantenha tudo sozinha.",
    svc5Tag: "Documentado do primeiro ao último passo · Autonomia total",
    svc6Title: "Privacidade, Direitos Digitais & FLOSS",
    svc6Body: "Privacidade como direito, não como alternativa. Formação, sensibilização e trabalho de watchdog - com o Software Livre/Open Source como fundação de transparência e confiança verificável.",
    svc6Tag: "Formação e sensibilização · Base FLOSS",
    aboutTitle: "Sobre",
    aboutP1: "Sou freelancer independente por trás da ethics.click. Trabalho em cibersegurança, hacking ético, OSINT avançado, forense digital e segurança operacional - construindo e ensinando soluções práticas que protegem pessoas e os seus dados.",
    aboutP2: "Acredito na segurança, privacidade e liberdade através da colaboração e da educação - e no Software Livre/Open Source (FLOSS) como fundação para a transparência e a segurança orientada pela comunidade.",
    aboutP3: "Para lá do trabalho, a vida divide-se entre muitas atividades - profissionais e de lazer. É desse equilíbrio que nasce a minha forma de trabalhar: prática, direta e centrada nas pessoas - em como usam a tecnologia e em qual escolhem usar.",
    blogTitle: "Blogue",
    post3Title: "Segurança operacional para todos",
    post3Excerpt: "Como aplicar princípios de OPSEC no dia-a-dia - sem paranoias, sem complicações, apenas hábitos que fazem a diferença.",
    post2Title: "Notas de hardening para Linux",
    post2Excerpt: "Reforço mínimo de um sistema Linux: contas, rede e atualizações. As três coisas que mais importam, por esta ordem.",
    post1Title: "FLOSS: segurança orientada pela comunidade",
    post1Excerpt: "Porque o software livre e open source é a base da transparência - e porque a auditoria coletiva vale mais do que qualquer promessa fechada.",
    post4Title: "Extreme Privacy: as 20 ações essenciais",
    post4Excerpt: "O manual que o ex-investigador do FBI entregava a novos clientes: 20 ações concretas, em seis fases, para tornar a sua vida online radicalmente mais difícil de rastrear - e o essencial que qualquer pessoa pode começar hoje.",
    post5Title: "O desafio de 30 dias de segurança",
    post5Excerpt: "Um mês, quatro fases, uma ação por dia - da fundação às manutenções. Trinta passos pequenos para uma vida digital muito mais difícil de atacar.",
    post6Title: "O malabarismo digital: conveniência, privacidade e segurança",
    post6Excerpt: "Todas as decisões digitais são uma troca entre três forças em tensão. O modelo de ameaças certo transforma um dilema impossível em escolhas conscientes - para pessoas e organizações.",
    post7Title: "\u201CNão tenho nada a esconder\u201D: porque é que este argumento falha",
    post7Excerpt: "\u201CNão tenho nada a esconder\u201D não é um argumento - é uma renúncia. Os contrargumentos que uso quando alguém descarta a privacidade com estas cinco palavras.",
    post8Title: "Higiene digital: cinco ideias, um hábito",
    post8Excerpt: "Ética, segurança, privacidade, liberdade e autonomia não são cinco disciplinas - são camadas da mesma estrutura. E mantê-la tem nome: higiene digital.",
    contactTitle: "Contacto",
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
    quote: "Sem privacidade, não existe liberdade; sem liberdade, nenhuma segurança merece ser desejada",
    footerNote: "sem cookies e sem rastreio - todo o site é estático.",
    navTools: "Ferramentas",
    toolsTitle: "Ferramentas",
    toolsIntro: "As ferramentas que uso e recomendo no dia-a-dia - e que apoio. Um clique abre o site oficial de cada uma.",
    toolOpenWRTDesc: "Firmware livre para routers - rede doméstica sob o teu controlo.",
    toolMollyDesc: "Fork do Signal para Android, endurecido para privacidade.",
    toolGrapheneDesc: "Android endurecido, focado em privacidade e segurança.",
    toolTutaDesc: "Email encriptado de ponta a ponta, sem publicidade.",
    toolQubesDesc: "Segurança por compartimentação, via isolamento.",
    toolMullvadDesc: "Browser endurecido contra rastreio e fingerprinting - sem concessões.",
    toolTorDesc: "Rede de anonimato contra vigilância e rastreio.",
    toolWireGuardDesc: "VPN moderna e minimalista - rápida, encriptada, com código pequeno e auditável.",
    toolKeePassXCDesc: "Gestor de palavras-passe KeePass multiplataforma.",
    toolCorebootDesc: "Firmware livre que substitui BIOS/UEFI proprietárias - a cadeia de arranque em código auditável.",
    toolSecureblueDesc: "Desktop Linux endurecido, baseado em Fedora Atomic - segurança real desde o primeiro arranque.",
    toolVeraCryptDesc: "Encriptação de discos e volumes em tempo real - sucessora auditada do TrueCrypt.",
    hwToolsTitle: "Hardware",
    toolNitrokeyDesc: "Chaves de segurança em hardware aberto, feitas em Berlim - FIDO2, OpenPGP e SSH com as chaves fora do alcance de malware.",
    toolBuskillDesc: "Cabo USB 'dead man switch': se o portátil for arrancado de ti, tranca ou autodestrói - código GPLv3.",
    toolNovaDesc: "Portáteis configuráveis na Holanda, com firmware Dasharo/coreboot, Qubes OS opcional e câmara/microfone removíveis.",
    playCta: "▶ Testa os teus conhecimentos",
    playHint: "20 perguntas sorteadas de cada vez.",
    engagementNoteTitle: "Antes de avançarmos",
    engagementNoteBody: "A análise inicial dos seus requisitos tem um custo único de 80 €, pago antecipadamente, antes de qualquer prestação de serviço. Esta análise permite avaliar os seus riscos reais e definir o âmbito adequado. Após essa fase, o trabalho subsequente é dimensionado e proposto de acordo com o orçamento indicado e as necessidades identificadas - sem surpresas e com medidas proporcionais ao seu caso concreto.",
    moreLabel: "Detalhes →",
    certsTitle: "Certificações & Formação",
    certsIntro: "Tenho certificações vendor-neutral em segurança, redes e Linux - e continuo em estudo ativo para o próximo nível. Tudo o que se segue sustenta diretamente os serviços deste site.",
    certsCertified: "Certificado",
    certColCredential: "Credencial", certColIssuer: "Emissor", certColExam: "Exame",
    certsStudying: "Em estudo ativo",
    certsTrained: "Onde me formei",
    certsTrainedBody: "Formação profissional contínua e prática em plataformas como TryHackMe, Hack The Box, PortSwigger Academy, Dion Training e StationX - laboratórios reais, simulações de ataque e exercícios metódicos, não materiais passivos de leitura. A degradação de competências é um vetor de ameaça real - por isso, a formação estruturada é um compromisso permanente, não um evento ocasional.",
    certsServices: "Por detrás de cada serviço",
    certSvc1: "hacking autorizado, da investigação e varrimento à exploração e relatório",
    certSvc2: "preservação de evidências, análise de sistemas, reconstrução de incidentes",
    certSvc3: "metodologia, ferramentas e ética para investigações reais",
    certSvc4: "segurança de sistemas Linux e boas práticas de rede que aplico e mantenho diariamente",
    certSvc5: "privacidade, direitos digitais e Software Livre/Open Source como princípios de trabalho, não como slogans",
    certQuote: "A privacidade é a condição da liberdade; a liberdade é o que torna a segurança digna desse nome. Por isso não defendo a segurança - defendo aquilo sobre que ela assenta.",
    expTitle: "Experiência - mais de 20 anos, de Portugal e Reino Unido à Alemanha",
    tl0Year: "2005",
    tl0: "Portugal - montagem de PCs à medida e reparação de hardware e software. Aprender os sistemas ao nível do componente: como as máquinas falham - e como a falha ensina arquitetura melhor do que qualquer manual.",
    tl1Year: "2011–2013",
    tl1Lead: "Reino Unido - uma base que se construiu em duas frentes:",
    tl1a: "Estudos formais em computação e segurança - a fundamentação teórica da prática posterior.",
    tl1b: "Primeiro contacto com comunidades de hacking ético e software livre - onde a segurança deixou de ser matéria e passou a ser cultura.",
    tl2Year: "Contínuo",
    tl2: "Prática autodirigida: laboratórios caseiros, CTFs e estudo permanente - porque as competências ofensivas são perecíveis e só a prática deliberada as mantém afiadas.",
    tl3Year: "2014–2017",
    tl3Lead: "Alemanha - formação e trabalho profissional num período de dupla maturação:",
    tl3a: "Ambiente de rigor documental e governação RGPD - a disciplina de registar, verificar e responsabilizar cada decisão.",
    tl3b: "Forense digital e proteção de dados deixaram de ser teoria: passaram a prática diária, observável e auditável.",
    tl4Year: "2017–2019",
    tl4Lead: "Consolidação - transformar a experiência de campo em credenciais verificáveis:",
    tl4a: "Certificações vendor-neutral em segurança e redes (Security+, Network+) - o formal em cima do prático.",
    tl4b: "Especialização Linux (Linux Essentials, LPIC-1) - a confirmação do que já se administrava todos os dias.",
    tl5Year: "2020",
    tl5: "Passagem a freelancer independente - consultoria, formação e construção de soluções de segurança práticas para particulares e organizações.",
    tl6Year: "Hoje",
    tl6: "Avanço rumo ao próximo nível (PNPT, OSCP, GCFA, LFCE) com formação forense contínua - a ensinar, investigar e construir com Software Livre/Open Source como fundamento da confiança verificável.",
    labsTitle: "Plataformas de treino hands-on",
    labsIntro: "Onde treino continuamente - laboratórios práticos e desafios, com permissão e em ambientes legais.",
    grpLabs: "Laboratórios & treino",
    grpBB: "Bug bounty & divulgação responsável",
    grpCTF: "CTF & desafios",
    platLegal: "Testa apenas em sistemas que são teus ou para os quais tens permissão explícita - essa é a linha entre investigação de segurança legal e crime."
  },
  "en-US": {
    packTitle: "Starter package - Digital security, top to bottom",
    packIntro: "I guide you one-on-one in building your digital security from top to bottom. This is the starter package - for your personal life, professional life, or both. I first analyze your threat model - what you protect and against whom - and from there we make every decision:",
    packT1: "Hardware",
    packD1: "computer and phone suited to your case, plus accessories",
    packT2: "Systems",
    packD2: "secure and private: Linux on the computer, hardened and discreet Android on the phone",
    packT3: "Digital identity",
    packD3: "compartmentalization, offline password manager, MFA keys, secure email with your own domain",
    packT4: "Data",
    packD4: "encrypted storage and tested 3-2-1 backups",
    packT5: "Network and habits",
    packD5: "secure router, your own VPN, hardened browser, and everyday OPSEC hygiene",
    packClose: "All installed, documented and explained step by step - so you end up autonomous, not dependent on me.",
    tqTitle: "Threat model assessment",
    tqDesc: "~15 minutes, on your device - your answers leave it only when you send them.",
    tqBtn: "Fill in the questionnaire →",
    devNoticeTitle: "Site 99% complete ..",
    devNoticeBody: "This site was built and is maintained by me. All core features are live, and I'm actively improving it over time.",
    devNoticeBtn: "Continue to site",
    devNoticeClose: "Close notice",
    devNoticeBadge: "Actively improving",
    siteTitleFull: "ethics.click - Cybersecurity & Privacy",
    langLabel: "Change language",
    siteTitle: "ethics.click",
    metaDesc: "ethics.click - independent freelancer. Ethical hacking, OSINT, digital forensics and operational security: training and solutions.",
    skip: "Skip to content",
    brand: "ethics.click",
    navServices: "Services", navAbout: "About", navBlog: "Blog", navContact: "Contact",
    themeLabel: "Toggle dark mode",
    menuLabel: "Open menu",
    prevLabel: "Previous post", nextLabel: "Next post",
    blogCta: "Read post →",
    comingSoon: "Coming soon - new posts on the way",
    heroTitle: "Security and privacy, taught and applied hands-on.",
    heroSub:  "Digital convenience comes at a cost we rarely see: our data. Every search, purchase and message generates information about us — and whoever holds information about people gains power over them. The question is not whether that power exists, but who holds it.",
    heroSub1: "Privacy and security are distinct, yet complementary. Security protects your data from unauthorized third parties; privacy ensures that only the right people have access to it. Neither requires that you have something to hide: we close the bathroom door for privacy, not because we are hiding something wrong. 'I have nothing to hide' is not an argument — it's a renunciation.",
    heroSub2: "At ethics.click, we start from a simple principle: first, we assess the real risks; then, we choose the appropriate measures. That may include penetration testing, tailored operational security (OPSEC) plans, hardened systems, and free and open-source software. Practical solutions for individuals and organizations, without myths or empty promises.",
    heroSub3: "Security, privacy and freedom are not luxuries. They are choices — and they begin with an informed click.",
    servicesTitle: "Solutions & Fundamentals - Qualified Services",
    servicesIntro: "Training and implementation, remote or in person - plans and solutions for individuals and organizations.",
    svc1Title: "Ethical Hacking & Pentesting",
    svc1Body: "Flaws you find first cost less than flaws others find. Authorized penetration tests and audits with plain-language reports - from discovery to fix.",
    svc1Tag: "Audit and training · Scope defined in 48 h",
    svc2Title: "Digital Forensics",
    svc2Body: "What happened, when, and with what proof. Evidence preservation, system analysis and incident reconstruction - from the first trace to a report that withstands scrutiny.",
    svc2Tag: "Investigation and training · Evidence that holds up",
    svc3Title: "Advanced OSINT",
    svc3Body: "Public information, used seriously. Open-source collection and analysis with methodology and ethics - for your own investigations or to sharpen your capabilities.",
    svc3Tag: "Investigation and advanced training · Method before tools",
    svc4Title: "Operational Security (OPSEC)",
    svc4Body: "Security that fits real life. A written, tailored plan - risks assessed, habits proportionate, zero theatre - protecting each person's or team's professional and daily life.",
    svc4Tag: "Written, implementable plan · Tailored",
    svc5Title: "Hardening & Networking",
    svc5Body: "Hardened systems, networks under control. Linux and Android reinforced with network best practices - documented so every person or organisation maintains it all themselves.",
    svc5Tag: "Documented from first to last step · Full autonomy",
    svc6Title: "Privacy, Digital Rights & FLOSS",
    svc6Body: "Privacy as a right, not as an alternative. Training, awareness and watchdog work - with Free/Libre and Open Source Software as the foundation of transparency and verifiable trust.",
    svc6Tag: "Training and awareness · FLOSS-grounded",
    aboutTitle: "About",
    aboutP1: "I'm an independent freelancer behind ethics.click. I work in cybersecurity, ethical hacking, advanced OSINT, digital forensics and operational security - building and teaching practical solutions that protect people and their data.",
    aboutP2: "I believe in security, privacy and freedom through collaboration and education - and in Free/Libre and Open Source Software as the foundation for transparency and community-driven security.",
    aboutP3: "Beyond work, life is split across many activities - professional and leisure alike. That balance shapes how I work: practical, direct and centred on people - on how they use technology, and which technology they choose to use.",
    blogTitle: "Blog",
    post3Title: "Operational security for everyone",
    post3Excerpt: "Applying OPSEC principles to daily life - no paranoia, no complexity, just habits that make a difference.",
    post2Title: "Linux hardening notes",
    post2Excerpt: "Minimal hardening for a Linux system: accounts, networking and updates. The three things that matter most, in that order.",
    post1Title: "FLOSS: community-driven security",
    post1Excerpt: "Why free and open source software is the foundation of transparency - and why collective auditing beats any closed promise.",
    post4Title: "Extreme Privacy: the 20 must-do actions",
    post4Excerpt: "The playbook a former FBI investigator handed new clients: 20 concrete actions, in six phases, to make your online life radically harder to track - and the essentials anyone can start today.",
    post5Title: "The 30-day security challenge",
    post5Excerpt: "One month, four phases, one action per day - from foundations to maintenance. Thirty small steps toward a digital life that's much harder to attack.",
    post6Title: "The digital juggling act: convenience, privacy and security",
    post6Excerpt: "Every digital decision trades off three forces in tension. The right threat model turns an impossible dilemma into conscious choices - for individuals and organisations alike.",
    post7Title: "\u201CI have nothing to hide\u201D: why this argument fails",
    post7Excerpt: "\u201CI have nothing to hide\u201D isn't an argument - it's a surrender. The counter-arguments I use when someone dismisses privacy with those five words.",
    post8Title: "Digital hygiene: five ideas, one habit",
    post8Excerpt: "Ethics, security, privacy, freedom and autonomy aren't five separate disciplines - they're layers of the same structure. Maintaining it has a name: digital hygiene.",
    contactTitle: "Contact",
    cmEmailTitle: "Email",
    cmEmailCta: "Contact by email →",
    cmEmailDesc: "The simplest and most universal way to reach me.",
    cmEmailPro1: "Works on any device, nothing to install",
    cmEmailPro2: "Written message, arquivable and searchable",
    cmEmailPro3: "Supports attachments and well-thought replies",
    cmEmailCon1: "Reply may take longer",
    cmEmailCon2: "Metadata is visible to the email provider",
    cmSignalTitle: "Signal",
    cmSignalCta: "Contact on Signal →",
    cmSignalDesc: "End-to-end encrypted messages and calls.",
    cmSignalPro1: "End-to-end encryption by default",
    cmSignalPro2: "Secure voice and video calls",
    cmSignalPro3: "Minimal metadata collection",
    cmSignalCon1: "Both sides need the app",
    cmSignalCon2: "Requires creating an account with a phone number",
    quote: "Without privacy, there is no freedom; without freedom, there is no security worth having.",
    footerNote: "no cookies, no tracking - the whole site is static.",
    navTools: "Tools",
    toolsTitle: "Tools",
    toolsIntro: "The tools I use and stand behind day to day. One click opens each project's official site.",
    toolOpenWRTDesc: "Free firmware for routers - your home network under your control.",
    toolMollyDesc: "A Signal fork for Android, hardened for privacy.",
    toolGrapheneDesc: "Hardened Android focused on privacy and security.",
    toolTutaDesc: "End-to-end encrypted email, ad-free.",
    toolQubesDesc: "Security by compartmentalization, through isolation.",
    toolMullvadDesc: "Hardened browser against tracking and fingerprinting - no compromises.",
    toolTorDesc: "Anonymity network against surveillance and tracking.",
    toolWireGuardDesc: "A modern, minimal VPN - fast, encrypted, with a small auditable codebase.",
    toolKeePassXCDesc: "Cross-platform KeePass password manager.",
    toolCorebootDesc: "Free firmware replacing proprietary BIOS/UEFI - a boot chain you can actually audit.",
    toolSecureblueDesc: "Hardened Linux desktop, built on Fedora Atomic - real security from first boot.",
    toolVeraCryptDesc: "Real-time disk and volume encryption - an audited successor to TrueCrypt.",
    hwToolsTitle: "Hardware",
    toolNitrokeyDesc: "Open hardware security keys, made in Berlin - FIDO2, OpenPGP and SSH with keys malware can't steal.",
    toolBuskillDesc: "A USB dead-man's-switch: if your laptop gets snatched, it locks or self-destructs - GPLv3 code.",
    toolNovaDesc: "Custom laptops built in the Netherlands - Dasharo/coreboot firmware, optional Qubes OS, removable camera and mic.",
    playCta: "▶ Test your knowledge",
    playHint: "20 questions, reshuffled every run.",
    engagementNoteTitle: "Before we proceed",
    engagementNoteBody: "The initial analysis of your requirements carries a one-off fee of €80, payable upfront and before any service engagement. This analysis assesses your actual risks and defines the appropriate scope. Following that phase, further work is scoped and proposed against your stated budget and identified needs - no surprises, with measures proportionate to your specific situation.",
    moreLabel: "Details →",
    certsTitle: "Certifications & Training",
    certsIntro: "I hold vendor-neutral certifications across security, networking and Linux - and I'm still in active study for the next tier. Everything below directly backs the services on this site.",
    certsCertified: "Certified",
    certColCredential: "Credential", certColIssuer: "Issuer", certColExam: "Exam",
    certsStudying: "In active study",
    certsTrained: "Where I trained",
    certsTrainedBody: "Continuous, hands-on professional development across platforms such as TryHackMe, Hack The Box, PortSwigger Academy, Dion Training and StationX - practical labs, attack simulations and methodical drills rather than passive lecture material. Skill decay is a real threat vector, so structured training remains a standing commitment, not an occasional event.",
    certsServices: "Behind each service",
    certSvc1: "authorized hacking, from reconnaissance and scanning to exploitation and reporting",
    certSvc2: "evidence preservation, system analysis, incident reconstruction",
    certSvc3: "methodology, tools and ethics for real investigations",
    certSvc4: "Linux system security and network best practices I apply and maintain daily",
    certSvc5: "privacy, digital rights and Free/Libre Open Source Software as working principles, not slogans",
    certQuote: "Privacy is the precondition of freedom; freedom is what makes security worth having. Which is why I don't defend security - I defend what it stands on.",
    expTitle: "Experience - 20+ Years Across Portugal, the UK and Germany",
    tl0Year: "2005",
    tl0: "Portugal - assembled custom PCs and ran hands-on hardware and software repair. Learned systems from the component level up: how machines fail, and how failure teaches you architecture better than any manual.",
    tl1Year: "2011–2013",
    tl1Lead: "United Kingdom - a foundation built on two fronts:",
    tl1a: "Formal studies in computing and security - the theoretical grounding for everything that followed.",
    tl1b: "First contact with ethical hacking and free-software communities - where security stopped being a subject and became a culture.",
    tl2Year: "Ongoing",
    tl2: "Self-directed practice: home labs, CTF competitions and continuous study - because offensive skills are perishable and only deliberate practice maintains them.",
    tl3Year: "2014–2017",
    tl3Lead: "Germany - professional training and work during a period of double maturation:",
    tl3a: "An environment of documentary rigour and GDPR governance - the discipline of recording, verifying and owning every decision.",
    tl3b: "Digital forensics and data protection stopped being theory: they became daily, observable, auditable practice.",
    tl4Year: "2017–2019",
    tl4Lead: "Consolidation - turning field experience into verifiable credentials:",
    tl4a: "Vendor-neutral certifications in security and networking (Security+, Network+) - the formal on top of the practical.",
    tl4b: "Linux specialization (Linux Essentials, LPIC-1) - confirmation of what was already administered daily.",
    tl5Year: "2020",
    tl5: "Went fully independent as a freelancer - consulting, training and building practical security solutions for individuals and organizations.",
    tl6Year: "Today",
    tl6: "Advancing toward the next tier (PNPT, OSCP, GCFA, LFCE) with ongoing forensics training - teaching, investigating, and building with Free/Libre Open Source Software as the foundation of verifiable trust.",
    labsTitle: "Hands-on training platforms",
    labsIntro: "Where I train continuously - practical labs and challenges, with permission and in legal environments.",
    grpLabs: "Labs & training",
    grpBB: "Bug bounty & responsible disclosure",
    grpCTF: "CTF & challenges",
    platLegal: "Always test only on systems you own or have explicit permission to attack - that's the line between legal security research and a crime."
  }
};

const $ = (sel) => document.querySelector(sel);
let currentLang = "pt-PT";

/* ---- Blogue: renderização do slider (DOM seguro, sem innerHTML) ---------- */
function centerSlider() {
  const track = $("#blogTrack");
  if (!track) return;

  const first = track.querySelectorAll(".blog-card")[1];  // [0] = "Em breve"
  if (!first) { updateCoverFlow(); return; }

  // desliga snap + smooth durante o salto programático
  track.style.scrollSnapType = "none";
  track.style.scrollBehavior = "auto";

  // FIX: centralizar SEM scrollIntoView — esse método rola também a página
  // verticalmente até ao slider. Aqui calcula-se o delta horizontal e escreve
  // apenas em scrollLeft: nenhum ancestral (a página) se mexe.
  const jump = () => {
    const delta =
      first.getBoundingClientRect().left -
      track.getBoundingClientRect().left -
      (track.clientWidth - first.getBoundingClientRect().width) / 2;
    track.scrollLeft += delta;
  };

  jump();
  // segunda passada: se fontes/layout ainda assentarem, corrige
  requestAnimationFrame(() => {
    jump();
    track.style.scrollSnapType = "";   // reativa o snap dos demais
    track.style.scrollBehavior = "";
    updateCoverFlow();
  });
}

function renderBlog(lang) {
  const track = $("#blogTrack");
  if (!track) return;                       // ← FIX: página standalone (artigo em ficheiro próprio)

  const dict = I18N[lang] || I18N["en-US"];
  track.innerHTML = "";

  const soon = document.createElement("article");
  soon.className = "card blog-card coming-soon";
  const soonTitle = document.createElement("h3");
  soonTitle.textContent = dict.comingSoon;
  soon.appendChild(soonTitle);
  track.appendChild(soon);

  for (const p of POSTS) {
    const card = document.createElement("article");
    card.className = "card blog-card";

    // capa estilo Cover Flow (pura CSS)
    const cover = document.createElement("div");
    cover.className = "blog-cover";
    const num = document.createElement("span");
    num.className = "cover-num";
    num.textContent = POST_NUM[p.key];   // FIX: nº pela data real de publicação
    const label = document.createElement("span");
    label.className = "cover-label";
    label.textContent = "ETHICS.CLICK";
    const date = document.createElement("span");
    date.className = "cover-date";
    date.textContent = p.date;
    cover.append(num, label, date);
    card.appendChild(cover);

    const h3 = document.createElement("h3");
    const a = document.createElement("a");
    a.href = p.url;
    a.textContent = dict[p.key + "Title"];
    h3.appendChild(a);

    const excerpt = document.createElement("p");
    excerpt.textContent = dict[p.key + "Excerpt"];

    const btn = document.createElement("a");
    btn.className = "blog-cta";
    btn.href = p.url;
    btn.textContent = dict.blogCta;

    const time = document.createElement("time");
    time.setAttribute("datetime", p.date);
    time.textContent = new Intl.DateTimeFormat(
      lang === "pt-PT" ? "pt-PT" : "en-US",
      { day: "2-digit", month: "2-digit", year: "numeric" }
    ).format(new Date(p.date + "T12:00:00"));

    card.append(h3, excerpt, btn, time);
    track.appendChild(card);
  }

  // centraliza durante o arranque…
  requestAnimationFrame(centerSlider);
}

/* ---- Trovoada: relâmpagos no slider do blogue ---------------------------- */
const STORM = {
  COLOR: null,                 // preenchido a partir de --accent
  MAX_PER_MINUTE: 10,          // ritmo médio da tempestade
  LIFE: 260,                   // ms de vida de cada arco (com parpadeio)
  GLOW: 14                     // raio do shadowBlur
};

/* Breakpoint mobile — mesmo corte usado no CSS (max-width: 720px) */
const STORM_MOBILE_MQ = matchMedia("(max-width: 720px)");

function stormColor() {
  if (STORM.COLOR) return STORM.COLOR;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue("--accent").trim() || "#3f9e80";
  STORM.COLOR = v;
  return v;
}

/* segmento de relâmpago por deslocamento recursivo de pontos médios */
function stormBolt(ctx, x1, y1, x2, y2, displace) {
  if (displace < 4) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    return;
  }
  const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const my = (y1 + y2) / 2 + (Math.random() - 0.5) * displace * 0.7;
  stormBolt(ctx, x1, y1, mx, my, displace / 2);
  stormBolt(ctx, mx, my, x2, y2, displace / 2);
}

function initLightningStorm() {
  const mask = document.querySelector(".slider-mask");
  const track = $("#blogTrack");
  if (!mask || !track) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "storm-canvas";
  mask.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let bolts = [];              // {x1,y1,x2,y2,depth,born,alpha,flick}
  let flash = 0;               // clarada ambiente 0..1
  let running = false;
  let visible = true;

  const fit = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = mask.clientWidth * dpr;
    canvas.height = mask.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  addEventListener("resize", fit);

  const strike = () => {
    const cards = [...track.querySelectorAll(".blog-card")];
    const mr = mask.getBoundingClientRect();
    const vis = cards
      .map((c) => ({ c, r: c.getBoundingClientRect() }))
      .filter(({ r }) => r.right > mr.left && r.left < mr.right);
    if (!vis.length) return;

    const now = performance.now();

    /* ==== MOBILE: topo, base e laterais do próprio cartão ==== */
    if (STORM_MOBILE_MQ.matches) {
      const r = vis[Math.floor(Math.random() * vis.length)].r;
      const cl = r.left - mr.left;
      const cr = r.right - mr.left;
      const ct = r.top - mr.top;
      const cb = r.bottom - mr.top;

      const side = Math.floor(Math.random() * 4);   // 0=topo 1=base 2=esq 3=dir
      const w = r.width, h = r.height;

      if (side === 0) {
        const x = cl + w * (0.2 + Math.random() * 0.6);
        bolts.push({
          x1: x + (Math.random() - 0.5) * 14,
          y1: ct + 3,
          x2: x,
          y2: ct + h * (0.12 + Math.random() * 0.1),
          depth: 26 + Math.random() * 16,
          born: now, flick: 0.55 + Math.random() * 0.45
        });
      } else if (side === 1) {
        const x = cl + w * (0.2 + Math.random() * 0.6);
        bolts.push({
          x1: x + (Math.random() - 0.5) * 14,
          y1: cb - 3,
          x2: x,
          y2: cb - h * (0.12 + Math.random() * 0.1),
          depth: 26 + Math.random() * 16,
          born: now, flick: 0.55 + Math.random() * 0.45
        });
      } else if (side === 2) {
        const y = ct + h * (0.2 + Math.random() * 0.6);
        bolts.push({
          x1: cl + 3,
          y1: y + (Math.random() - 0.5) * 14,
          x2: cl + w * (0.1 + Math.random() * 0.08),
          y2: y,
          depth: 22 + Math.random() * 14,
          born: now, flick: 0.55 + Math.random() * 0.45
        });
      } else {
        const y = ct + h * (0.2 + Math.random() * 0.6);
        bolts.push({
          x1: cr - 3,
          y1: y + (Math.random() - 0.5) * 14,
          x2: cr - w * (0.1 + Math.random() * 0.08),
          y2: y,
          depth: 22 + Math.random() * 14,
          born: now, flick: 0.55 + Math.random() * 0.45
        });
      }
      flash = Math.max(flash, 0.3);
      return;
    }

    /* ==== DESKTOP: arco entre vizinhos imediatos ==== */
    if (vis.length < 2) return;
    const pick = Math.floor(Math.random() * (vis.length - 1));
    const r1 = vis[pick].r, r2 = vis[pick + 1].r;   // vizinho imediato real

    bolts.push({
      x1: r1.right - mr.left,
      y1: r1.top - mr.top + r1.height * (0.2 + Math.random() * 0.6),
      x2: r2.left - mr.left,
      y2: r2.top - mr.top + r2.height * (0.2 + Math.random() * 0.6),
      depth: Math.abs(r2.left - r1.right) + 46,
      born: now,
      flick: 0.55 + Math.random() * 0.45
    });
    flash = Math.max(flash, 0.35);
  };

  const draw = (now) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const color = stormColor();

    // cadência da tempestade: rajadas irregulares, nunca metronómicas
    if (Math.random() < 0.012 + (bolts.length ? 0.02 : 0)) strike();

    // clarada ambiente (fade rápido)
    if (flash > 0.01) {
      ctx.fillStyle = color;
      ctx.globalAlpha = flash * 0.06;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      flash *= 0.86;
    }

    bolts = bolts.filter((b) => now - b.born < STORM.LIFE);

    for (const b of bolts) {
      const age = (now - b.born) / STORM.LIFE;
      // parpadeio: alterna brilho em subframes antes de morrer
      const flicker = Math.random() < 0.25 ? b.flick * 0.4 : b.flick;
      const alpha = (1 - age) * flicker;
      if (alpha <= 0) continue;

      // 1) halo (traço largo + blur)
      ctx.beginPath();
      stormBolt(ctx, b.x1, b.y1, b.x2, b.y2, b.depth);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = alpha * 0.5;
      ctx.shadowBlur = STORM.GLOW;
      ctx.shadowColor = color;
      ctx.stroke();

      // 2) núcleo quase branco
      ctx.beginPath();
      stormBolt(ctx, b.x1, b.y1, b.x2, b.y2, b.depth);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 0;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
  };

  /* corre apenas quando o blogue está à vista */
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running) { running = true; requestAnimationFrame(draw); }
    if (!visible) running = false;
  }, { threshold: 0.05 });
  io.observe(track);
}

/* ---- Idioma -------------------------------------------------------------- */
function setLang(lang, persist = true) {
  const dict = I18N[lang] || I18N["en-US"];
  currentLang = lang === "pt-PT" ? "pt-PT" : "en-US";
  document.documentElement.lang = currentLang;

  // Título completo, não apenas o domínio (ver I18N: siteTitleFull)
  document.title = dict.siteTitleFull;

  for (const el of document.querySelectorAll("[data-i18n]")) {
    const key = el.getAttribute("data-i18n");
    if (el.classList.contains("hero-quote")) el.dataset.glitch = dict[key];

    if (!dict[key]) continue;

    if (el.tagName === "META") {
      // <meta> guarda o texto no atributo "content", não em textContent
      el.setAttribute("content", dict[key]);
    } else {
      el.textContent = dict[key];
    }
  }

  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    const key = el.getAttribute("data-i18n-aria");
    if (dict[key]) el.setAttribute("aria-label", dict[key]);
  }

  const langBtn = $("#langBtn");
  if (langBtn) langBtn.textContent = currentLang === "pt-PT" ? "EN" : "PT";
  renderBlog(currentLang);
  if (persist) localStorage.setItem("lang", currentLang);
}

function cycleTheme() {
  const next = effectiveDark() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
  applyPhotoForTheme();
}

/* ---- Slider do blogue ---------------------------------------------------- */
function slideBy(dir) {
  const track = $("#blogTrack");
  if (!track) return;
  const cards = track.querySelectorAll(".blog-card");
  if (cards.length < 2) return;
  // passo entre cartões REAIS (o "Em breve" tem largura diferente)
  const a = cards.length > 2 ? cards[1] : cards[0];
  const b = cards.length > 2 ? cards[2] : cards[1];
  const pitch = b.offsetLeft - a.offsetLeft;
  track.scrollBy({ left: dir * pitch, behavior: "smooth" });
}

/* ---- Cover Flow: inclina os cartões conforme a posição no slider --------- */
function updateCoverFlow() {
  const track = $("#blogTrack");
  if (!track) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = [...track.querySelectorAll(".blog-card")];
  if (cards.length < 2) return;

  const t = track.getBoundingClientRect();
  const mid = t.left + track.clientWidth / 2;   // centro VISÍVEL do slider

  // passo real entre centros de cartões vizinhos (largura + gaps + margens)
  const r0 = cards[0].getBoundingClientRect();
  const r1 = cards[1].getBoundingClientRect();
  const pitch =
    Math.abs((r1.left + r1.width / 2) - (r0.left + r0.width / 2)) || r0.width;

  const SPAN = 2.5;   // efeito completo só ao fim de ~2.5 cartões do centro

  for (const card of cards) {
    if (reduced) { card.style.transform = ""; continue; }

    const r = card.getBoundingClientRect();
    const center = r.left + r.width / 2;
    const d = (center - mid) / pitch;                    // −n … 0 … +n (em cartões)
    const eased = Math.sign(d) *
      Math.pow(Math.min(1, Math.abs(d) / SPAN), 1.4);

    const angle = eased * 12;                            // máx. ±12°
    const lift  = Math.abs(eased) * 18;                  // px "afundado"
    const zoom  = 1.00 - Math.abs(eased) * 0.25;

    card.style.transform =
      `translateY(${lift.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg) scale(${zoom.toFixed(3)})`;
  }
}

/* ---- Artigos: mostra/esconde conforme o contexto ------------------------- */
function syncPostView() {
  const views = document.querySelectorAll(".post-view");
  if (!views.length) return;

  if (!$("#blogTrack")) {                   // standalone: artigo sempre visível
    for (const view of views) view.hidden = false;
    return;
  }

  const id = decodeURIComponent(location.hash.slice(1));
  let opened = null;
  for (const view of views) {
    const isOpen = view.id === id;
    view.hidden = !isOpen;
    if (isOpen) opened = view;
  }
  if (opened) opened.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto" : "smooth"
  });
}

/* ---- Contacto ------------------------------------------------------------ */
function buildContactLink(type) {
  const a = document.createElement("a");
  if (type === "email") {
    a.href = "mailto:" + CONTACT.email;
    a.textContent = CONTACT.email;
  } else if (type === "signal") {
    a.href = CONTACT.signalUrl;
    a.textContent = CONTACT.signalUser;
  }
  return a;
}

/* ---- Foco preso dentro de diálogos (partilhado) --------------------------- */
function trapFocus(box) {
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = box.querySelectorAll("button, a[href]");
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

/* ---- Modal Signal (apenas desktop) --------------------------------------- */
function openSignalModal() {
  const target = document.getElementById("reveal-signal");
  if (target && target.hidden) {
    target.replaceChildren(buildContactLink("signal"));
    target.hidden = false;
  }

  const lastFocus = document.activeElement;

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
    lastFocus?.focus?.();
  };

  close.addEventListener("click", hide);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
  document.addEventListener("keydown", onKey);

  box.append(close, img, hint, linkP);
  trapFocus(box);                     // ← Tab/Shift+Tab ficam dentro do diálogo
  overlay.append(box);
  document.body.append(overlay);
  close.focus();
}

/* ---- Foto de perfil + glitch ---------------------------------------------- */
let photoFailedOnce = false;

const glitchLayer1 = () => document.querySelector("#photoWrap > .glitch-layer:nth-of-type(1)");

function setGlitchImage(src) {
  const layer = glitchLayer1();
  if (layer) layer.style.backgroundImage = src ? `url("${src}")` : "";
}

function applyPhotoForTheme() {
  const img = $("#profilePhoto");
  if (!img || photoFailedOnce) return;
  const wanted = effectiveDark() ? PERFIL.dark : PERFIL.light;
  if (img.dataset.current === wanted) return;
  img.dataset.current = wanted;
  img.src = wanted;
  setGlitchImage(wanted);
}

function randomGlitchLoop() {
  const wrap = $("#photoWrap");
  if (!wrap) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const schedule = () => {
    setTimeout(() => {
      if (!photoFxEnabled) return;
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

const FILTER_POOL = [
  () => `grayscale(${(Math.random()).toFixed(2)})`,
  () => `sepia(${(Math.random() * 0.9).toFixed(2)})`,
  () => `hue-rotate(${(Math.floor(Math.random() * 360))}deg)`,
  () => `invert(${(Math.random() * 0.6).toFixed(2)})`,
  () => `saturate(${(Math.random() * 2.5).toFixed(2)})`,
  () => `contrast(${(0.6 + Math.random() * 1.2).toFixed(2)})`,
  () => `blur(${(Math.random() * 2).toFixed(1)}px)`,
  () => `brightness(${(0.7 + Math.random() * 0.9).toFixed(2)})`
];

function randomFilterBurst() {
  const img = $("#profilePhoto");
  if (!img || photoFailedOnce) return;
  if (img.matches(".about-photo:hover")) return;

  const count = 2 + Math.floor(Math.random() * 3);
  const picks = FILTER_POOL.slice().sort(() => Math.random() - 0.5).slice(0, count);
  img.style.filter = picks.map((f) => f()).join(" ");

  setTimeout(() => { img.style.filter = ""; }, 3000);
}

function randomFilterLoop() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;

  const schedule = () => {
    setTimeout(() => {
      if (!photoFxEnabled) return;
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

  img.addEventListener("error", () => {
    if (photoFailedOnce) return;
    photoFailedOnce = true;
    img.src = FALLBACK;
    setGlitchImage("");
  });

  wrap.addEventListener("contextmenu", (e) => e.preventDefault());
  wrap.addEventListener("dragstart", (e) => e.preventDefault());

  applyPhotoForTheme();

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
    } catch (_) { /* noop */ }
  });

  window.addEventListener("afterprint", () => {
    wrap.classList.remove("pixelated");
    photoFailedOnce = false;
    img.dataset.current = "";
    applyPhotoForTheme();
  });
}

window.addEventListener("hashchange", syncPostView);

/* ---- FX da foto ----------------------------------------------------------- */
let photoFxEnabled = true;

function stopPhotoFx() {
  photoFxEnabled = false;
  const wrap = $("#photoWrap");
  if (wrap) wrap.classList.add("fx-off");
}

/* ---- Arranque ------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {

  /* ---- FIX: COMEÇAR SEMPRE NO TOPO DA PÁGINA ----
     Sem isto, o browser restaura a última posição de scroll no reload.
     scrollRestoration "manual" desliga esse comportamento;
     scrollTo(0,0) garante o topo mesmo com hash de secção (#about, etc.).
     Corre ANTES de syncPostView() para que um hash #post-… ainda funcione. */
    /* Guarda a posição de leitura ao SAIR da página (chave por ficheiro,
     para o questionario.html não sobrescrever a posição do index) */
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem("scroll:" + location.pathname,
                             String(Math.round(window.scrollY)));
    } catch (_) { /* sessionStorage indisponível */ }
  });

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  /* FIX: topo em entradas novas (reload, hash, link externo) — mas se
     o visitante veio duma subpágina do mesmo site (ex.: questionario.html),
     restaura a posição onde estava. */
  let returnPos = null;
  try {
    if (!location.hash && document.referrer) {
      const ref = new URL(document.referrer, location.href);
      const samePage = ref.origin === location.origin &&
                       ref.pathname === location.pathname;
      if (ref.origin === location.origin && !samePage) {
        returnPos = sessionStorage.getItem("scroll:" + location.pathname);
      }
    }
  } catch (_) { /* referrer inválido */ }

  window.scrollTo(0, returnPos ? (parseInt(returnPos, 10) || 0) : 0);

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;

  const savedLang = localStorage.getItem("lang");
  const browserLang = navigator.language?.toLowerCase().startsWith("pt") ? "pt-PT" : "en-US";
  setLang(savedLang === "pt-PT" ? "pt-PT" : (savedLang === "en-US" ? "en-US" : browserLang), Boolean(savedLang));

  $("#langBtn")?.addEventListener("click", () =>
    setLang(currentLang === "pt-PT" ? "en-US" : "pt-PT"));

  $("#themeBtn")?.addEventListener("click", cycleTheme);

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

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
  if (nav && menuBtn) {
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
  }

  // Slider do blogue - FIX: só existem no index
  $("#blogPrev")?.addEventListener("click", () => slideBy(-1));
  $("#blogNext")?.addEventListener("click", () => slideBy(1));

  // Cover Flow - recalcular inclinação ao rolar e ao redimensionar
  $("#blogTrack")?.addEventListener("scroll", updateCoverFlow, { passive: true });
  addEventListener("resize", updateCoverFlow);

  initLightningStorm();
  $("#playBtn")?.addEventListener("click", () => {
    window.open("mr_robot.html?lang=" + encodeURIComponent(currentLang), "_blank", "noopener");
  });

  // Contactos
  for (const btn of document.querySelectorAll(".cta[data-contact]")) {
    btn.addEventListener("click", () => {
      const type = btn.dataset.contact;

      if (type === "signal" && isDesktop.matches) {
        openSignalModal();
        return;
      }

      const target = document.getElementById("reveal-" + type);
      if (!target) return;

      // Já revelado? Reabre o link em vez de esconder o botão.
      if (!target.hidden) {
        target.querySelector("a")?.click();
        return;
      }

      const link = buildContactLink(type);
      target.replaceChildren(link);
      target.hidden = false;
      link.click();
    });
  }

  setupPhotoProtection();
  randomFilterLoop();
  randomGlitchLoop();

  // Botão play - cresce com o scroll: 0% ao entrar no viewport, 100% ao chegar ao meio
  const playBtn = $("#playBtn");
  if (playBtn) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduced) {
      playBtn.classList.add("scroll-grow");

      let ticking = false;
      const update = () => {
        const r = playBtn.getBoundingClientRect();
        const vh = window.innerHeight;

        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh / 2)));

        playBtn.style.scale = (0.35 + p * 0.65).toFixed(3);
        playBtn.style.opacity = (0.15 + p * 0.85).toFixed(3);
        ticking = false;
      };

      const onScroll = () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      };

      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      update();
    }
  }

  // FX da foto param 15 s após a secção Sobre
  const about = $("#about");
  if (about) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        setTimeout(stopPhotoFx, 15000);
      }
    }, { threshold: 0 });
    io.observe(about);
  }

  // Aviso de desenvolvimento
  const notice = $("#devNotice");
  if (notice && !localStorage.getItem("devNoticeSeen")) {
    const lastFocus = document.activeElement;

    notice.hidden = false;

    const closeNotice = () => {
      notice.hidden = true;
      localStorage.setItem("devNoticeSeen", "1");
      document.removeEventListener("keydown", onEsc);
      lastFocus?.focus?.();
    };

    const onEsc = (e) => {
      if (e.key === "Escape") closeNotice();
    };
    document.addEventListener("keydown", onEsc);

    $("#devNoticeOk").addEventListener("click", closeNotice);
    $("#devNoticeClose").addEventListener("click", closeNotice);
    notice.addEventListener("click", (e) => { if (e.target === notice) closeNotice(); });

    const syncPicker = () => {
      notice.querySelectorAll(".lang-opt").forEach((b) =>
        b.hidden = b.dataset.lang === currentLang);
    };
    syncPicker();

    notice.querySelectorAll(".lang-opt").forEach((b) =>
      b.addEventListener("click", () => {
        setLang(b.dataset.lang);
        syncPicker();
      }));

    // Foco entra no diálogo e fica preso nele
    const noticeBox = notice.querySelector(".notice-box") ?? notice;
    trapFocus(noticeBox);
    $("#devNoticeOk").focus();
  }

});

syncPostView(); // cobre index.html#post-… e standalone (mostra sempre)

/* FIX REFRESH: o browser restaura o scroll do slider no fim do load —
   recentralizar nesse momento para o estado ser igual ao primeiro arranque. */
window.addEventListener("load", centerSlider);

/* ---- Questionário de modelo de ameaças (questionario.html) ---------------- */
(function () {
  document.querySelectorAll(".tq-article").forEach((block) => {
    const out = block.querySelector(".tq-output");
    const result = block.querySelector(".tq-result");
    if (!out || !result) return;

    const pt = () => currentLang === "pt-PT";

    const build = () => {
      const lines = [];
      const adv = [...block.querySelectorAll(".tq-adv:checked")]
        .map((c) => "- " + c.value);
      if (adv.length) {
        lines.push(pt() ? "Adversários:" : "Adversaries:", ...adv, "");
      }
      block.querySelectorAll("textarea.tq").forEach((t) => {
        if (!t.value.trim()) return;
        lines.push(t.dataset.q, t.value.trim(), "");
      });
      return lines.join("\n").trim();
    };

    block.querySelector(".tq-generate")?.addEventListener("click", () => {
      const text = build();
      out.value = text ||
        (pt() ? "Ainda sem respostas - preencha pelo menos uma pergunta."
              : "No answers yet - fill in at least one question.");
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    block.querySelector(".tq-copy")?.addEventListener("click", async () => {
      await navigator.clipboard.writeText(out.value);
      const btn = block.querySelector(".tq-copy");
      btn.textContent = pt() ? "Copiado ✓" : "Copied ✓";
      setTimeout(() => {
        btn.textContent = pt() ? "Copiar resumo" : "Copy summary";
      }, 2000);
    });

    block.querySelector(".tq-mail")?.addEventListener("click", () => {
      if (!out.value.trim()) return;
      const subject = encodeURIComponent("[ethics.click] Threat model / Modelo de ameaças");
      // âncora efémera: mais fiável que location.href em alguns browsers
      const a = document.createElement("a");
      a.href = "mailto:" + CONTACT.email +
               "?subject=" + subject +
               "&body=" + encodeURIComponent(out.value);
      document.body.append(a);
      a.click();
      a.remove();
    });
  });

  /* "← Voltar": volta pelo histórico (restaura a posição); se não houver
     histórico (aba nova), cai no href normal após uma pequena espera.
     FORA do forEach: os dois links (PT e EN) recebem o listener uma vez. */
  document.querySelectorAll("a.voltar[href^='index.html']").forEach((a) => {
    a.addEventListener("click", (e) => {
      let sameOrigin;
      try {
        sameOrigin = document.referrer &&
          new URL(document.referrer, location.href).origin === location.origin;
      } catch (_) { sameOrigin = false; }
      if (!sameOrigin) return;          // aba/link externo: href normal
      e.preventDefault();
      const fallback = a.href;
      history.back();
      /* Se o back não navegou (histórico vazio), usa o fallback */
      setTimeout(() => { location.assign(fallback); }, 350);
    });
  });
})();