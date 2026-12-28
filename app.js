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

/* ---- Introdução: vídeo com barra de progresso ao centro ---------------- */
const INTRO_SPEED = 2;

/* Introdução: variante por tamanho de ecrã.
   Ecrã pequeno -> ficheiro mais leve; ecrã grande -> original.
   Se uma variante não existir, cai para a seguinte até ao original. */
const INTRO_SOURCES = [
  { maxWidth: 640,  src: "imagens/01-480.mp4" },   // telemóveis
  { maxWidth: 1024, src: "imagens/01-720.mp4" },   // tablets / portáteis pequenos
  { maxWidth: Infinity, src: "imagens/01.mp4" }    // original
];

function introSourcesForScreen() {
  const vw = window.innerWidth || document.documentElement.clientWidth;
  const sw = (window.screen && window.screen.width) || vw;
  const w  = Math.min(vw, sw);
  const i  = INTRO_SOURCES.findIndex(s => w <= s.maxWidth);
  return INTRO_SOURCES.slice(i === -1 ? INTRO_SOURCES.length - 1 : i).map(s => s.src);
}

/* Ecrãs táteis/pequenos: o autoplay só é permitido sem som — e mesmo assim
   pode ser recusado (poupança de energia no iOS, poupança de dados no
   Android). Nesse caso pedimos um toque em vez de fechar a janela. */
const INTRO_TOUCH_MQ = matchMedia("(max-width: 720px), (pointer: coarse)");

function startIntro(onDone) {
  const overlay = $("#introOverlay");
  const loader  = $("#introLoader");
  const pctEl   = $("#introPct");
  const video   = $("#introVideo");
  if (!overlay || !video) { if (typeof onDone === "function") onDone(); return; }

  let closed = false, raf = 0;

  const onKey = (e) => { if (e.key === "Escape") finish(); };

  /* ---- "Saltar": sempre disponível (touch e rato) ---- */
  overlay.querySelectorAll(".intro-skip, .intro-tap").forEach((n) => n.remove());

  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "intro-skip";
  skip.textContent = currentLang === "pt-PT" ? "Saltar ✕" : "Skip ✕";
  skip.addEventListener("click", finish);
  overlay.appendChild(skip);

  /* ---- "Tocar para ver": só aparece se o autoplay for recusado ---- */
  const tap = document.createElement("button");
  tap.type = "button";
  tap.className = "intro-tap";
  tap.hidden = true;
  tap.textContent = currentLang === "pt-PT" ? "▶ Tocar para ver" : "▶ Tap to play";
  tap.addEventListener("click", () => {
    if (closed) return;
    tap.hidden = true;
    overlay.classList.remove("intro-waiting");
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");
    video.controls = false;
    video.removeAttribute("controls");
    applySpeed();
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(finish);
  });
  overlay.appendChild(tap);

  function finish() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("keydown", onKey);
    overlay.hidden = true;
    overlay.classList.remove("intro-waiting");
    skip.remove();
    tap.remove();
    try { video.pause(); video.removeAttribute("src"); video.load(); } catch (_) {}
    if (typeof onDone === "function") onDone();
  }

  overlay.hidden = false;
  loader.hidden = false;
  loader.value = 0;
  if (pctEl) pctEl.textContent = "0%";

  /* Sem controlos nativos, nunca; e sempre inline (iOS não gosta de fullscreen
     automático neste contexto). */
  video.controls = false;
  video.removeAttribute("controls");
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");

  /* No telefone começa sem som (única forma de o autoplay ser aceite);
     no desktop começa com som, como antes. */
  const touchLike = INTRO_TOUCH_MQ.matches;
  video.defaultMuted = touchLike;
  video.muted = touchLike;
  if (touchLike) video.setAttribute("muted", "");
  else video.removeAttribute("muted");

  // Velocidade 2×: definida depois de load() e repetida quando os metadados
  // chegam (alguns browsers repõem playbackRate ao carregar um novo src).
  const applySpeed = () => { try { video.playbackRate = INTRO_SPEED; } catch (_) {} };
  const noControls = () => {
    if (video.controls) video.controls = false;
    if (video.hasAttribute("controls")) video.removeAttribute("controls");
  };
  video.addEventListener("play", noControls);
  video.addEventListener("playing", noControls);

  const sources = introSourcesForScreen();
  let srcIdx = 0;

  /* Um único handler de erro: variante em falta -> tenta a seguinte; no fim, fecha. */
  video.addEventListener("error", () => {
    if (closed) return;                    // erros gerados pelo finish() são ignorados
    console.warn("[intro] falha ao carregar:", sources[srcIdx],
                 video.error && video.error.code);
    if (srcIdx < sources.length - 1) {
      srcIdx++;
      loadSource();
    } else {
      finish();                            // o próprio original falhou
    }
  });

  function askForTap() {
    if (closed) return;
    overlay.classList.add("intro-waiting");
    tap.hidden = false;
  }

  function attemptPlay() {
    let p;
    try { p = video.play(); } catch (_) { p = null; }
    if (!p || typeof p.catch !== "function") return;

    p.catch((err) => {
      if (closed) return;

      // Ficheiro/codec inválido: quem trata é o handler de "error" (fallback de src)
      if ((err && err.name === "NotSupportedError") || video.error) return;

      if (err && err.name === "NotAllowedError") {
        if (!video.muted) {               // 1.ª recusa: repetir sem som
          video.muted = true;
          video.defaultMuted = true;
          video.setAttribute("muted", "");
          applySpeed();
          attemptPlay();
          return;
        }
        askForTap();                      // nem sem som deixaram tocar -> toque
        return;
      }

      finish();
    });
  }

  function loadSource() {
    video.src = sources[srcIdx];
    video.addEventListener("loadedmetadata", applySpeed, { once: true });
    video.load();
    applySpeed();
    attemptPlay();
  }

  // Barra e número = posição de reprodução: 0% no início, 100% no fim.
  const step = () => {
    const dur = video.duration;
    const pct = (isFinite(dur) && dur > 0)
      ? (video.currentTime / dur) * 100
      : 0;
    const clamped = Math.min(100, Math.max(0, pct));
    loader.value = clamped;
    if (pctEl) pctEl.textContent = Math.round(clamped) + "%";
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);

  video.addEventListener("ended", () => {
    loader.value = 100;
    if (pctEl) pctEl.textContent = "100%";
    finish();
  }, { once: true });

  document.addEventListener("keydown", onKey);
  loadSource();
}

/* ---- Questionário: janela de exemplos de respostas ---------------------- */
(function () {
  function openExamples(btn) {
    const scope = btn.closest(".lang-pt, .lang-en") || document;
    const tpl = scope.querySelector("template.tq-ex-tpl");
    if (!tpl) return;

    const lastFocus = document.activeElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = tpl.dataset;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay service-overlay";

    const box = document.createElement("div");
    box.className = "modal-box service-box svc-modal";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", d.title || "");

    const close = document.createElement("button");
    close.className = "modal-close";
    close.type = "button";
    close.textContent = "✕";
    close.setAttribute("aria-label", d.close || "Fechar");

    const kicker = document.createElement("p");
    kicker.className = "post-kicker";
    kicker.textContent = d.kicker || "";

    const h2 = document.createElement("h2");
    h2.textContent = d.title || "";

    const tag = document.createElement("p");
    tag.className = "svc-tag";
    tag.textContent = d.tag || "";

    const content = document.createElement("div");
    content.className = "svc-content";
    content.appendChild(tpl.content.cloneNode(true));

    const onKey = (e) => { if (e.key === "Escape") hide(); };
    const done = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lastFocus?.focus?.();
    };
    const hide = () => {
      if (reduced) return done();
      overlay.classList.add("closing");
      setTimeout(done, 220);
    };

    overlay.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = box.querySelectorAll("button, a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    close.addEventListener("click", hide);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
    document.addEventListener("keydown", onKey);

    box.append(close, kicker, h2, tag, content);
    overlay.append(box);
    document.body.append(overlay);
    document.body.style.overflow = "hidden";
    close.focus();
  }

  /* Delegado: funciona mesmo que o botão seja re-renderizado ou a página
     seja carregada com o idioma já trocado. */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".tq-ex-btn");
    if (btn) openExamples(btn);
  });
})();

/* ---- Questionário: mostrar/esconder o exemplo de cada resposta ----------- */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".tq-ex");
  if (!btn) return;
  const row = btn.closest(".tq-row");
  const note = row ? row.nextElementSibling : btn.nextElementSibling;
  if (!note || !note.classList.contains("tq-ex-note")) return;
  const open = note.hidden;
  note.hidden = !open;
  btn.setAttribute("aria-expanded", String(open));
});

/* ---- Questionário: caixas de resposta que crescem com o texto ------------ */
(function () {
  function grow(ta) {
    ta.style.height = "auto";
    ta.style.height = Math.max(ta.scrollHeight + 2, 77) + "px";   /* ~3 linhas */
  }
  function growAll() {
    document.querySelectorAll("textarea.tq").forEach(grow);
  }
  document.addEventListener("input", (e) => {
    if (e.target.matches && e.target.matches("textarea.tq")) grow(e.target);
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.matches && e.target.matches("textarea.tq")) grow(e.target);
  });
  /* Ao trocar de idioma o bloco que estava oculto ganha altura ao aparecer */
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#langBtn")) setTimeout(growAll, 60);
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", growAll);
  else growAll();
})();

/* ---- Blogue -------------------------------------------------------------- */
const POSTS = [
  { key: "post9", date: "2026-12-28", url: "opsec-fundamentos.html" },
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
    audioPlay: "▶ Ouvir",
    audioPause: "⏸ Pausar",
    packTitle: "Pacote inicial — segurança digital de ponta a ponta",
    packIntro: "Acompanho-o, individualmente, na construção da sua segurança digital, de raiz. Este pacote inicial é adaptado à sua vida pessoal, profissional ou a ambas. Começamos por analisar o seu modelo de ameaças: o que pretende proteger e de quem. A partir daí, escolhemos as soluções mais adequadas às suas necessidades:",
    packT1: "Equipamento",
    packD1: "computador, telemóvel e acessórios adequados à sua situação",
    packT2: "Sistemas operativos",
    packD2: "soluções seguras e orientadas para a privacidade, como Linux no computador e uma versão reforçada do Android no telemóvel",
    packT3: "Identidade digital",
    packD3: "separação de contas e atividades, gestor de palavras-passe offline, chaves de autenticação multifator e correio eletrónico seguro com domínio próprio",
    packT4: "Dados",
    packD4: "armazenamento encriptado e cópias de segurança segundo a regra 3-2-1, com a recuperação testada",
    packT5: "Rede e hábitos",
    packD5: "router configurado de forma segura, VPN própria, navegador reforçado e boas práticas de segurança no dia a dia",
    packClose: "Fica tudo instalado, documentado e explicado passo a passo, para que possa gerir a sua segurança com autonomia, sem depender de mim.",
    tqTitle: "Questionário sobre o modelo de ameaças",
    tqDesc: "15 minutos. As respostas ficam no seu dispositivo até submeter o questionário.",
    tqBtn: "Preencher o questionário →",
    devNoticeTitle: "Site 99% concluído",
    devNoticeBody: "Criei este site e sou responsável pela sua manutenção. As principais funcionalidades já estão disponíveis e continuo a melhorá-lo regularmente.",
    devNoticeBtn: "Continuar para o site",
    devNoticeClose: "Fechar aviso",
    devNoticeBadge: "Em aperfeiçoamento",
    siteTitleFull: "ethics.click",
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
    post9Title: "Fundamentos de OPSEC: o que revelas antes de agir",
    post9Excerpt: "A segurança operacional não é uma ferramenta nem uma lista de definições - é o hábito de perguntar o que cada ação revela a quem observa. A disciplina por inteiro, explicada sem rodeios.",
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
    cmSignalWhyBtn: "Porquê?",
    cmSignalWhy: "Porquê o Signal? Abre why_signal5.html",
    cmSignalCta: "Contactar no Signal →",
    cmSignalDesc: "Mensagens e chamadas encriptadas de ponta a ponta.",
    cmSignalPro1: "Encriptação ponta-a-ponta por predefinição",
    cmSignalPro2: "Chamadas de voz e vídeo seguras",
    cmSignalPro3: "Recolha mínima de metadados",
    cmSignalCon1: "Ambos precisam de ter a aplicação instalada",
    cmSignalCon2: "Exige criar conta com um número de telefone",
    quote: "Sem privacidade, não existe liberdade; sem liberdade, nenhuma segurança merece ser desejada",
    footerNote: "sem rastreio - todo o site é estático.",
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
    radarKicker: "Espectro da privacidade",
    radarDesc: "Árvore interativa, gráfico e autoavaliação.",
    radarCta: "▶ Descobre onde estás no espectro.",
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
    audioPlay: "▶ Listen",
    audioPause: "⏸ Pause",
    packTitle: "Starter Package — End-to-End Digital Security",
    packIntro: "I'll work with you one-on-one to build your digital security from the ground up. This starter package can be tailored to your personal life, professional life, or both. We'll begin by assessing your threat model: what you want to protect and who you want to protect it from. Then we'll choose the right setup for your needs:",
    packT1: "Devices",
    packD1: "a computer, phone, and accessories suited to your situation",
    packT2: "Operating systems",
    packD2: "secure, privacy-focused options, such as Linux on your computer and a hardened version of Android on your phone",
    packT3: "Digital identity",
    packD3: "separate accounts and activities, an offline password manager, multi-factor authentication keys, and secure email with your own domain",
    packT4: "Data",
    packD4: "encrypted storage and 3-2-1 backups, with recovery tested",
    packT5: "Network and habits",
    packD5: "a securely configured router, your own VPN, a hardened browser, and practical everyday security habits",
    packClose: "Everything is installed, documented, and explained step by step, so you can manage your security independently—with no need to rely on me.",
    tqTitle: "Threat Model Assessment",
    tqDesc: "About 15 minutes. Your answers stay on your device until you submit.",
    tqBtn: "Complete the questionnaire →",
    devNoticeTitle: "Site 99% complete",
    devNoticeBody: "I built and maintain this site. All the core features are up and running, and I'm continually working to make it better.",
    devNoticeBtn: "Continue to site",
    devNoticeClose: "Close notice",
    devNoticeBadge: "Actively improving",
    siteTitleFull: "ethics.click",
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
    post9Title: "OPSEC fundamentals: what you reveal before you act",
    post9Excerpt: "Operational security isn't a tool or a checklist - it's the habit of asking what each action reveals to an observer. The whole discipline, explained plainly.",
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
    cmSignalWhyBtn: "Why?",
    cmSignalWhy: "Why Signal? Opens why_signal5.html",
    cmSignalCta: "Contact on Signal →",
    cmSignalDesc: "End-to-end encrypted messages and calls.",
    cmSignalPro1: "End-to-end encryption by default",
    cmSignalPro2: "Secure voice and video calls",
    cmSignalPro3: "Minimal metadata collection",
    cmSignalCon1: "Both sides need the app",
    cmSignalCon2: "Requires creating an account with a phone number",
    quote: "Without privacy, there is no freedom; without freedom, there is no security worth having.",
    footerNote: "no tracking - the whole site is static.",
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
    radarKicker: "The privacy spectrum",
    radarDesc: "Interactive tree, chart and self-check.",
    radarCta: "▶ Find where you sit on the spectrum.",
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

/* ---- Áudio de introdução (hero) ----------------------------------------- */
(function () {
  const btn = document.querySelector("#heroAudioBtn");
  const audio = document.querySelector("#heroAudio");
  if (!btn || !audio) return;

  const SOURCES = { "pt-PT": "audio/01_pt.mp3", "en-US": "audio/01_en.mp3" };
  const speaker = btn.querySelector(".audio-label") || btn;
  const isPlaying = () => !audio.paused && !audio.ended;

  function applyLabels(state) {
    const dict = I18N[currentLang] || I18N["en-US"];
    let text;
    if (state === "error") {
      text = currentLang === "pt-PT" ? "Áudio indisponível" : "Audio unavailable";
    } else {
      const key = isPlaying() ? "audioPause" : "audioPlay";
      text = dict[key] || speaker.textContent;
    }
    speaker.textContent = text;
    btn.setAttribute("aria-pressed", String(isPlaying()));
  }

  function syncSource() {
    const wanted = SOURCES[currentLang] || SOURCES["pt-PT"];
    if (audio.getAttribute("src") !== wanted) {
      const wasPlaying = isPlaying();
      audio.src = wanted;
      audio.load();
      if (wasPlaying) audio.play().catch(() => {});
    }
    applyLabels();
  }

  btn.addEventListener("click", () => {
    if (isPlaying()) { audio.pause(); return; }
    if (audio.ended) audio.currentTime = 0;
    const p = audio.play();
    if (p && p.catch) {
      p.catch((err) => {
        console.warn("[audio] play() rejeitado:", err.name, err.message);
        applyLabels("error");
      });
    }
  });

  audio.addEventListener("play", () => applyLabels());
  audio.addEventListener("pause", () => applyLabels());
  audio.addEventListener("ended", () => { audio.currentTime = 0; applyLabels(); });
  audio.addEventListener("error", () => {
    console.warn("[audio] erro de carregamento, código:", audio.error && audio.error.code, audio.src);
    applyLabels("error");
  });

  new MutationObserver(syncSource).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  syncSource();
})();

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

        /* ==== MOBILE: arco serrilhado discreto a cruzar o cartão ==== */
    if (STORM_MOBILE_MQ.matches) {
      const r = vis[Math.floor(Math.random() * vis.length)].r;
      const cl = r.left - mr.left;
      const cr = r.right - mr.left;
      const ct = r.top - mr.top;
      const cb = r.bottom - mr.top;
      const w = r.width, h = r.height;

      const dir = Math.floor(Math.random() * 4);   // 0=↘ 1=↙ 2=vertical 3=horizontal
      let x1, y1, x2, y2;

      if (dir === 0) {                 // diagonal
        x1 = cl - 6;  y1 = ct - 6;
        x2 = cr + 6;  y2 = cb + 6;
      } else if (dir === 1) {          // diagonal inversa
        x1 = cr + 6;  y1 = ct - 6;
        x2 = cl - 6;  y2 = cb + 6;
      } else if (dir === 2) {          // vertical, faixa central
        const x = cl + w * (0.25 + Math.random() * 0.5);
        x1 = x;  y1 = ct - 8;
        x2 = x;  y2 = cb + 8;
      } else {                         // horizontal, faixa central
        const y = ct + h * (0.25 + Math.random() * 0.5);
        x1 = cl - 8;  y1 = y;
        x2 = cr + 8;  y2 = y;
      }

      const span = Math.hypot(x2 - x1, y2 - y1);
      const flick = 0.4 + Math.random() * 0.3;     // mais ténue (era 0.55–1.0)

      // arco principal: serrilhado moderado
      bolts.push({
        x1, y1, x2, y2,
        depth: Math.max(34, span * 0.24),          // era 0.42
        born: now, flick, w: 1
      });

      // forquilhas: 1–2 ramos curtos (era 2–4, mais longos)
      const forks = 1 + Math.floor(Math.random() * 2);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      for (let i = 0; i < forks; i++) {
        const t  = 0.25 + Math.random() * 0.5;
        const bx = x1 + (x2 - x1) * t;
        const by = y1 + (y2 - y1) * t;
        const bl = span * (0.12 + Math.random() * 0.14);   // era 0.18–0.40
        const ba = ang + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6);
        bolts.push({
          x1: bx, y1: by,
          x2: bx + Math.cos(ba) * bl,
          y2: by + Math.sin(ba) * bl,
          depth: Math.max(18, bl * 0.35),          // era 0.5
          born: now, flick: flick * 0.8, w: 0.5
        });
      }

      flash = Math.max(flash, 0.22);                 // era 0.4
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
      const b = document.body;
    if (b && b.getAttribute("data-page")) {
      const t = currentLang === "pt-PT" ? b.getAttribute("data-title-pt")
                                        : b.getAttribute("data-title-en");
      document.title = t ? t + " · ethics.click" : dict.siteTitleFull;
    } else {
      document.title = dict.siteTitleFull;
    }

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

  let returnPos = null;
  try {
    const nav = performance.getEntriesByType("navigation")[0];
    const isBack = nav && nav.type === "back_forward";
    if (!location.hash && isBack) {
      returnPos = sessionStorage.getItem("scroll:" + location.pathname);
    }
  } catch (_) { /* Navigation Timing indisponível */ }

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

  // Aviso de desenvolvimento — aparece DEPOIS do vídeo de introdução
  const notice = $("#devNotice");
  if (notice && !localStorage.getItem("devNoticeSeen")) {
    const showNotice = () => {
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

      // "Continue to site" / ✕ / clique fora — o vídeo já foi reproduzido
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
    };

    startIntro(showNotice);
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
      const bar = "----------------------------------------";
      const qLabel = pt() ? "PERGUNTA" : "QUESTION";
      const aLabel = pt() ? "RESPOSTA" : "ANSWER";
      const advLabel = pt() ? "ADVERSÁRIOS MARCADOS:" : "ADVERSARIES TICKED:";
      const lines = [];

      const adv = [...block.querySelectorAll(".tq-adv:checked")]
        .map((c) => "  - " + c.value);
      if (adv.length) {
        lines.push(advLabel, ...adv, "", bar, "");
      }

      block.querySelectorAll("textarea.tq").forEach((t) => {
        if (!t.value.trim()) return;
        lines.push(qLabel + ": " + t.dataset.q);
        lines.push(aLabel + ": " + t.value.trim());
        lines.push(bar, "");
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
     FORA do forEach: os dois links (PT e EN) recebem o listener uma vez. 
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
      history.back();*/
      /* Se o back não navegou (histórico vazio), usa o fallback 
      setTimeout(() => { location.assign(fallback); }, 350);
    });
  });*/
})();

/* ================================================================
   privacy_spectrum.html — conteúdo bilingue + árvore + gráfico +
   autoavaliação. Carregado DEPOIS de app.js (usa currentLang,
   documentElement.lang e os botões #langBtn / #themeBtn do site).
   ================================================================ */

(function () {

  /* num / cor / valor do gráfico (valores ilustrativos) */
  const LEVEL_META = [
    { num: 1, color: "#e8674a", value: 3 },
    { num: 2, color: "#e8974a", value: 12 },
    { num: 3, color: "#d9b64a", value: 28 },
    { num: 4, color: "#c9b94a", value: 42 },
    { num: 5, color: "#6fb88f", value: 58 },
    { num: 6, color: "#6f9fc0", value: 68 },
    { num: 7, color: "#6f8ee0", value: 82 },
    { num: 8, color: "#7b85ee", value: 60 },
    { num: 9, color: "#8b7bff", value: 95 }
  ];

  /* ============================================================
     TEXTOS
     ============================================================ */
  const TEXT = {

    /* ------------------------- PT-PT ------------------------- */
    "pt-PT": {
      title: "ethics.click",

      hero: {
        kicker: "Explicador · Privacidade",
        h1: "O espectro da privacidade",
        lead: "A privacidade não está «ligada» nem «desligada». Entre estar sob os holofotes com o nome verdadeiro e o topo frágil chamado anonimato, há nove níveis distintos. Cada um tem os seus compromissos — e a sua própria forma de falhar.",
        chips: ["9 níveis", "Árvore interativa com submenus", "Subpontos acionáveis"]
      },

      tree: {
        h2: "O espectro em árvore",
        sub: "Clique num nível para o abrir. Cada nível tem ramos — o que é, o que os outros veem, onde ajuda, onde falha, o que fazer. Abra um ramo para ver os subpontos; clique em qualquer nó para o ler no painel abaixo. O número no nível mostra quantos ramos tem.",
        openAll: "Abrir todos os ramos",
        closeAll: "Fechar todos os ramos",
        aria: "Árvore dos nove níveis de privacidade. À esquerda os níveis; abrir um nível revela os ramos, e abrir um ramo revela os subpontos.",
        rootLabel: "Espectro da privacidade",
        levelWord: "Nível",
        branchWord: "Ramo",
        branchesWord: "Ramos",
        pointsWord: "subpontos",
        expandHint: "primir para abrir",
        collapseHint: "premir para fechar",
        pointHint: "Abra um subponto para ver o detalhe",
        branchHint: "Clique num ramo para abrir os subpontos."
      },

      chart: {
        h2: "A distância real entre os níveis",
        sub: "O salto entre «uso um pseudónimo» e «sou anónimo» é muito maior do que a maioria assume. A classificação abaixo é ilustrativa, escrita para esta página — não é uma medição.",
        title: "Força ilustrativa de anonimato por nível",
        desc: "Barras com uma classificação ilustrativa de 0 a 100: Autonomia 3, Onímia 12, Onímia parcial 28, Sinonímia 42, Pseudonímia 58, Polionímia 68, Criptonímia 82, Efémero 60, Anonimato 95.",
        axis: "Força ilustrativa de anonimato (0–100)",
        cap: "Leia-a como distância relativa, não como medição. O Efémero pontua mais baixo não por ser mais fraco, mas por ser de curta duração — troca durabilidade por separação, e é por isso que funciona como tática em qualquer nível, em vez de um degrau que se ultrapassa.",
        labels: ["1 · Autonomia", "2 · Onímia", "3 · Onímia parcial", "4 · Sinonímia", "5 · Pseudonímia", "6 · Polionímia", "7 · Criptonímia", "8 · Efémero", "9 · Anonimato"]
      },

      table: {
        h2: "Comparação rápida",
        sub: "Os mesmos nove níveis numa forma que se lê de um olhar.",
        cols: ["Nível", "O que os outros veem", "Durabilidade", "Onde é usado"],
        rows: [
          ["1 · Autonomia", "Nome real, cara e histórico", "Permanente", "Vida profissional pública"],
          ["2 · Onímia", "Uma identidade reconhecível e verificável", "Longa", "Presença pública credível"],
          ["3 · Onímia parcial", "Apenas um primeiro nome ou avatar", "Média", "Comunidades casuais, eventos"],
          ["4 · Sinonímia", "Um papel — administrador, membro de equipa, um do grupo", "Dura enquanto o grupo", "Contas partilhadas, apoio ao cliente"],
          ["5 · Pseudonímia", "Um pseudónimo pessoal estável", "Longa", "Fóruns, criadores, vendedores online"],
          ["6 · Polionímia", "Nada consistente entre contextos", "Longa, por persona", "Atividade compartimentada"],
          ["7 · Criptonímia", "Uma chave ou endereço", "Longa", "Redes criptográficas"],
          ["8 · Efémero", "Um pseudónimo descartável", "Curta", "Tarefas pontuais, descartáveis"],
          ["9 · Anonimato", "Nada ligável", "Só enquanto for impecável", "Denúncia, ativismo, investigação sob ameaça"]
        ]
      },

      check: {
        h2: "Onde está?",
        intro: "Assinale tudo o que descreve como opera realmente — não como gostaria de operar. 18 afirmações em quatro áreas; cada uma tem um peso e o total corresponde a um nível do espectro. É uma autoavaliação aproximada, não uma medição.",
        reset: "Reiniciar",
        defaultName: "A sua posição aproximada",
        defaultText: "Assinale o que se aplica acima para ver onde cai no espectro.",
        nextLabel: "Próximo passo:",
        groups: [
          { title: "Identidade e nomes", items: [
            { pts: 2, text: "Uso um pseudónimo em vez do meu nome legal na maioria das plataformas.", why: "Um nome escolhido é o primeiro passo fora dos holofotes." },
            { pts: 1, text: "Nenhuma das minhas contas principais mostra publicamente a minha cara ou nome verdadeiro.", why: "Uma cara ou nome completo ancora uma conta a uma pessoa." },
            { pts: 1, text: "Em comunidades casuais uso só um primeiro nome ou avatar.", why: "Sem apelido, empregador ou histórico associado." },
            { pts: 1, text: "Em temas sensíveis publico apenas a partir de uma conta partilhada ou de grupo.", why: "É o grupo que absorve a visibilidade, não você." },
            { pts: 2, text: "Tenho um pseudónimo com reputação própria, não ligado ao meu nome legal.", why: "Pseudonímia: continuidade sem exposição." }
          ]},
          { title: "Compartimentos", items: [
            { pts: 2, text: "Mantenho contas separadas para diferentes partes da minha vida.", why: "Uma fuga numa área não deve chegar às outras." },
            { pts: 2, text: "Essas contas usam endereços de email separados.", why: "Um endereço partilhado liga todas as contas que o usam." },
            { pts: 2, text: "Nunca publico a mesma fotografia ou frase entre identidades.", why: "Um único detalhe repetido pode unir duas personas para sempre." },
            { pts: 2, text: "Uso um perfil de browser ou dispositivo separado para identidades sensíveis.", why: "Cookies, sessões e impressão digital vivem no perfil, não no nome." }
          ]},
          { title: "Identidades efémeras e chaves", items: [
            { pts: 1, text: "Uso contas que abandono ou apago ao fim de pouco tempo.", why: "Os descartáveis trocam durabilidade por separação." },
            { pts: 1, text: "Uso um número ou email temporário para registos únicos.", why: "Um endereço reciclado liga os descartáveis entre si." },
            { pts: 2, text: "Em algum lugar, a minha identidade é apenas uma chave ou endereço, não um nome.", why: "Criptonímia: verificado por uma assinatura, não por um nome." }
          ]},
          { title: "Hábitos e rede", items: [
            { pts: 1, text: "Uso VPN ou Tor quando não quero a ligação rastreada.", why: "A camada de rede é uma das quatro que tem de estar de acordo." },
            { pts: 1, text: "Vario horários e forma de escrever para as identidades não poderem ser associadas.", why: "O comportamento é a impressão digital, não o nome." },
            { pts: 1, text: "Removo os metadados dos ficheiros antes de os publicar.", why: "EXIF e propriedades de documentos revelam local, dispositivo e autor." },
            { pts: 1, text: "Verifico o que a minha ligação revela antes de confiar nela.", why: "Teste a ferramenta em vez de assumir que funciona." },
            { pts: 1, text: "Sei qual é o adversário contra quem me protejo.", why: "Nem todos os níveis são precisos; é a ameaça que escolhe as ferramentas." },
            { pts: 1, text: "Assumo que um único deslize pode revelar a minha identidade.", why: "O anonimato falha todo de uma vez, e normalmente por hábito." }
          ]}
        ]
      },

      zero: {
        name: "Nível 1 · Autonomia",
        text: "Nada do que acima está aplicável ainda — a sua identidade real faz todo o trabalho.",
        next: "Comece com um hábito: escolha um pseudónimo para uma comunidade e mantenha o nome legal fora dela."
      },

      bands: [
        { max: 1, name: "Nível 1 · Autonomia",
          text: "A sua identidade real faz todo o trabalho. Pode ser uma escolha deliberada — mas saiba que a separação de contextos é quase nula.",
          next: "Comece por decidir que partes da sua vida nunca devem partilhar uma identidade, e qual hábito único as separaria." },
        { max: 3, name: "Nível 2 · Onímia",
          text: "É reconhecível e responsável. O seu nome viaja consigo entre contextos, e tudo o que lhe está associado também.",
          next: "Escolha uma plataforma e decida exatamente que detalhes o nome carrega lá; remova o resto." },
        { max: 6, name: "Nível 3 · Onímia parcial",
          text: "Dá o suficiente para ser conhecido — um primeiro nome ou avatar — mas não o suficiente para quem investigue. Serve para espaços casuais, é fraca onde é preciso confiança real.",
          next: "Deixe de reutilizar o mesmo avatar e primeiro nome em todo o lado, ou passe a um pseudónimo dedicado antes de começar uma colaboração séria." },
        { max: 9, name: "Nível 4 · Sinonímia",
          text: "Esconde-se numa identidade de grupo: um papel ou conta partilhada, em vez de uma pessoa.",
          next: "Combine com o grupo quem usa a conta e quando, e mantenha um registo interno — identidade partilhada significa exposição partilhada." },
        { max: 13, name: "Nível 5 · Pseudonímia",
          text: "Tem um pseudónimo persistente com reputação própria. Lembre-se: o comportamento e os metadados são o que normalmente liga um pseudónimo a uma pessoa.",
          next: "Audite o pseudónimo à procura de fugas — o mesmo email, fotografia, estilo de escrita ou horários entre contas." },
        { max: 17, name: "Nível 6 · Polionímia",
          text: "Opera várias identidades separadas para que uma fuga não ligue às restantes. O ponto fraco é tudo o que é partilhado entre elas — hábitos, dispositivos, detalhes.",
          next: "Encontre um elemento partilhado entre duas personas (perfil de browser, email, pagamento, dispositivo) e separe-o." },
        { max: 21, name: "Nível 7 · Criptonímia",
          text: "Identidade como chave ou endereço, verificada sem ser nomeada. O comportamento de rede e os pontos de conversão são as costuras que restam.",
          next: "Verifique o que a sua ligação revela e como o valor ou os bens lhe chegam — é aí que uma chave encontra uma pessoa." },
        { max: 25, name: "Nível 9 · Anonimato",
          text: "Reivindica o topo do espetro. Só se mantém enquanto todas as camadas concordarem — um deslize ou a rede errada acaba com isso.",
          next: "Escreva o seu adversário e o seu plano de falha: contra quem se protege e como abandona a identidade de forma limpa." }
      ],

      take: {
        h2: "O essencial",
        cards: [
          { h: "É um espetro, não um interruptor", p: "«Privado» e «anónimo» são coisas diferentes, e a maior parte da vida acontece nos seis níveis entre eles." },
          { h: "Escolha o nível para a tarefa", p: "Uma procura de emprego, um fórum de passatempo e um relatório que lhe pode custar o emprego não precisam da mesma identidade." },
          { h: "O anonimato é frágil", p: "Todos os níveis abaixo dele se mantêm com hábitos. O anonimato falha com um único erro." },
          { h: "Um pseudónimo não é anonimato", p: "Um apelido estável é pseudonímia ou criptonímia — continua a ser uma identidade que pode ser ligada a você." }
        ]
      },

      note: {
        heading: "Sobre os números.",
        body: "As classificações de anonimato no gráfico e os pesos da autoavaliação são ilustrativos, escritos para esta página para mostrar distância relativa e não medição. Trate a árvore como um mapa para pensar, não como um certificado."
      },

      levels: [
        { name: "Autonomia", tag: "os holofotes",
          summary: "Exposição total: a identidade legal é a conta. Tudo o que publica é imputável a você de imediato, e a vida pública e a privada partilham um único registo pesquisável.",
          branches: [
            { label: "O que é", summary: "Uma identidade sem separação entre a pessoa e a conta.", points: [
              ["Ideia central", "Publica, transaciona e comenta em nome próprio. Não há intervalo entre quem é e o que aparece online."],
              ["Quem usa", "Profissionais com exposição pública, empresários, criadores — e quem simplesmente prefere não se esconder."]
            ]},
            { label: "O que os outros veem", summary: "O seu nome, a sua cara e histórico suficiente para construir um perfil.", points: [
              ["Nome e cara", "Um nome verificável, muitas vezes uma fotografia, um empregador ou uma escola."],
              ["Histórico", "Anos de publicações, etiquetas e menções que se acumulam numa cronologia."],
              ["Grafo social", "Família, amigos e colegas ficam visíveis através de etiquetas, seguidores e comentários."]
            ]},
            { label: "Pontos fortes", summary: "A confiança é barata e as oportunidades encontram-no.", points: [
              ["Confiança", "As pessoas podem verificar com quem tratam; negócios e apresentações andam mais depressa."],
              ["Alcance", "Os motores de busca, empregadores e clientes encontram-no sem esforço."],
              ["Continuidade", "Uma reputação compõe-se em todas as plataformas."]
            ]},
            { label: "Riscos", summary: "Tudo fica registado, e o registo segue-o.", points: [
              ["Colapso de contexto", "Uma publicação para amigos é lida por empregadores, clientes ou estranhos."],
              ["Registo permanente", "Publicações antigas, etiquetas e cópias em cache sobrevivem ao apagamento."],
              ["Segmentação", "Os seus dados bastam para assédio, personificação ou engenharia social."]
            ]},
            { label: "Passos práticos", summary: "Mantenha os benefícios, limite o raio de dano.", points: [
              ["Audite o passado", "Pesquise o seu nome e alcunhas antigas e limpe o que já não o representa."],
              ["Publique com intenção", "Assuma que tudo o que publica pode ser captado, indexado e reenviado."],
              ["Separe a conta", "Passe temas pessoais ou sensíveis para uma identidade separada antes de precisar."]
            ]}
          ]},

        { name: "Onímia", tag: "identidade reconhecível",
          summary: "Uma identidade reconhecível e verificável, com visibilidade moderada: o nome está associado, mas é você que escolhe quanto mais viaja com ele.",
          branches: [
            { label: "O que é", summary: "Uma presença com nome que as pessoas reconhecem e podem verificar.", points: [
              ["Presença nominal", "Aparece com um nome — normalmente o verdadeiro — que os outros podem confirmar."],
              ["Visibilidade moderada", "É localizável e responsável, mas não publica tudo sobre si."]
            ]},
            { label: "O que os outros veem", summary: "Um nome e aquilo que lhe decidiu associar.", points: [
              ["Perfil", "Uma página pública com os dados que escolheu preencher."],
              ["Dados verificáveis", "Empregador, escola ou ligações que confirmam que o nome é real."],
              ["Um rasto solto", "Menções, comentários e etiquetas que não controla totalmente."]
            ]},
            { label: "Pontos fortes", summary: "Responsabilidade, credibilidade e uma linha direta consigo.", points: [
              ["Responsabilidade", "As pessoas sabem com quem tratam."],
              ["Credibilidade", "Um nome real por trás do trabalho ou das afirmações inspira confiança."],
              ["Contactabilidade", "Oportunidades e perguntas chegam diretamente a você."]
            ]},
            { label: "Riscos", summary: "Um nome carrega todas as audiências ao mesmo tempo.", points: [
              ["Audiências misturadas", "Trabalho, família e passatempos veem o mesmo nome."],
              ["Pesquisabilidade", "O que já foi público fica a uma pesquisa de distância."],
              ["Personificação", "Um nome reconhecível é mais fácil de copiar ou assediar."]
            ]},
            { label: "Passos práticos", summary: "Decida o que o nome carrega, depois aperte as margens.", points: [
              ["Decida o que carrega", "Liste os dados que aceita ver públicos e deixe o resto fora do perfil."],
              ["Aperte as definições", "Limite quem vê publicações, etiquetas e dados de contacto."],
              ["Procure-se", "Pesquise o seu nome com regularidade para ver o que um estranho vê primeiro."]
            ]}
          ]},

        { name: "Onímia parcial", tag: "à base do primeiro nome",
          summary: "O suficiente para ser reconhecido no momento — um primeiro nome ou um avatar — mas não o suficiente para quem queira aprofundar.",
          branches: [
            { label: "O que é", summary: "Um sinal de chamada que as pessoas podem usar, sem dossiê por trás.", points: [
              ["Só o primeiro nome", "Dá um nome; sem apelido, sem empregador, sem histórico."],
              ["Avatar em vez de cara", "Uma imagem, alcunha ou apelido substitui a fotografia."],
              ["Reconhecimento casual", "As pessoas podem chamá-lo pelo nome e reconhecê-lo quando o veem."]
            ]},
            { label: "O que os outros veem", summary: "Algo para o tratar, e pouco mais.", points: [
              ["Um sinal de chamada", "Algo para o abordar e recordar."],
              ["Pouco histórico", "Sem rasto de publicações ou registos associados."],
              ["Um beco sem saída", "Os dados acabam onde a curiosidade teria de começar a escavar."]
            ]},
            { label: "Pontos fortes", summary: "Baixo atrito e separação suficiente para o dia a dia.", points: [
              ["Baixo atrito", "Entra na conversa sem entregar a identidade."],
              ["Protege o resto", "Separação suficiente para contacto casual e repetido."],
              ["Fácil de manter", "Não exige configuração elaborada."]
            ]},
            { label: "Riscos", summary: "Aguenta na sala, não sob escrutínio.", points: [
              ["Não resiste a escrutínio", "Perfis, fotografias e horários preenchem as peças em falta."],
              ["Falha quando é preciso confiança", "Colaborações sérias ou contratos exigem mais dados."],
              ["O uso repetido liga", "O mesmo primeiro nome e avatar em vários sítios constroem um perfil."]
            ]},
            { label: "Passos práticos", summary: "Mantenha-se leve, mas saiba quando mudar.", points: [
              ["Use um avatar neutro", "Evite fotografias que apareçam noutro sítio com o seu nome."],
              ["Mantenha o nome não pesquisável", "Um primeiro nome comum é mais difícil de rastrear do que um raro."],
              ["Suba de nível quando ficar sério", "Passe a uma identidade de grupo ou a um pseudónimo dedicado antes que a confiança exija dados reais."]
            ]}
          ]},

        { name: "Sinonímia", tag: "um nome para o grupo",
          summary: "Identidade através de um grupo ou papel: é conhecido como administrador, membro de equipa ou uma das vozes por trás de uma conta partilhada.",
          branches: [
            { label: "O que é", summary: "A conta fala pelo grupo, não por uma pessoa.", points: [
              ["Nome partilhado", "A conta representa o coletivo, não um indivíduo."],
              ["Baseado num papel", "É reconhecido pela função — administrador, apoio, moderador."],
              ["O coro, não um solista", "A sua contribuição dilui-se na voz do grupo."]
            ]},
            { label: "O que os outros veem", summary: "Um papel ou etiqueta partilhada, sem cara associada.", points: [
              ["Um papel ou etiqueta de equipa", "Um crachá, um endereço partilhado, uma assinatura coletiva."],
              ["Uma conta partilhada", "Uma caixa ou perfil com várias pessoas por trás."],
              ["Nenhuma cara individual", "Nada que aponte a uma pessoa específica."]
            ]},
            { label: "Pontos fortes", summary: "O papel é público; as pessoas por trás não.", points: [
              ["Responsabilidade sem exposição", "O papel é público; quem o exerce não."],
              ["Confiança do grupo", "A reputação da equipa cobre cada membro."],
              ["Transições limpas", "As pessoas entram e saem sem quebrar a identidade."]
            ]},
            { label: "Riscos", summary: "Identidade partilhada significa culpa e exposição partilhadas.", points: [
              ["Responsabilidade difusa", "É mais difícil saber quem fez o quê."],
              ["Comprometimento do grupo", "Um membro descuidado expõe a conta toda."],
              ["Revelação obrigatória", "Uma conta partilhada pode ser obrigada a revelar os seus membros."]
            ]},
            { label: "Passos práticos", summary: "Gerir a identidade partilhada como uma chave partilhada.", points: [
              ["Rode quem age", "Não seja sempre a mesma pessoa a falar pela conta."],
              ["Registe ações", "Mantenha um registo interno de quem usou a conta e quando."],
              ["Combine um plano de revelação", "Decida antecipadamente o que fazer se a conta for contestada."]
            ]}
          ]},

        { name: "Pseudonímia", tag: "o seu próprio pseudónimo",
          summary: "Um pseudónimo persistente com reputação própria: pode ser conhecido, merecer confiança e ser recordado, mantendo-se separado do nome legal.",
          branches: [
            { label: "O que é", summary: "Um nome escolhido que constrói o seu próprio histórico ao longo do tempo.", points: [
              ["Um nome escolhido", "Um pseudónimo que escolhe, não o que está nos seus documentos."],
              ["Reputação persistente", "Segue-o entre publicações e plataformas, e os outros aprendem a reconhecê-lo."],
              ["Uma persona só sua", "O pseudónimo é exclusivamente seu, ao contrário de uma identidade de grupo."]
            ]},
            { label: "O que os outros veem", summary: "Um pseudónimo estável e a história que lhe associa.", points: [
              ["O pseudónimo", "Um nome estável e reconhecível na sua comunidade."],
              ["Um histórico de publicações", "Opiniões, estilo e interesses acumulados ao longo do tempo."],
              ["Detalhes da persona", "Os pedaços de história que escolhe partilhar."]
            ]},
            { label: "Pontos fortes", summary: "Reputação sem o seu nome legal.", points: [
              ["Continuidade sem exposição", "Pode construir confiança e histórico sem o nome legal."],
              ["Posição na comunidade", "A reputação abre portas em fóruns e mercados."],
              ["Uma fronteira limpa", "Trabalho e família ficam de fora por definição."]
            ]},
            { label: "Riscos", summary: "O que liga um pseudónimo de volta a uma pessoa:", points: [
              ["Impressão comportamental", "Estilo de escrita, vocabulário, pontuação e as horas a que publica."],
              ["Detalhes reutilizados", "Fotografias, nomes de animais, histórias da terra natal, descrições do trabalho."],
              ["Rasto das contas", "O mesmo email, número de telefone ou método de pagamento."],
              ["Metadados", "EXIF das fotografias, autores dos documentos, datas e horas."]
            ]},
            { label: "Passos práticos", summary: "Construa o pseudónimo de raiz e mantenha a parede intacta.", points: [
              ["Comece limpo", "Um email dedicado, um pseudónimo único e um perfil construído do zero."],
              ["Mantenha a persona consistente", "Voz, interesses e horário separados das suas contas do dia a dia."],
              ["Limpe os metadados", "Remova EXIF e propriedades dos documentos antes de publicar."],
              ["Nunca faça cross-post", "Uma fotografia ou frase partilhada pelas duas identidades pode uni-las para sempre."]
            ]}
          ]},

        { name: "Polionímia", tag: "muitos nomes ao mesmo tempo",
          summary: "Um portefólio de identidades, uma para cada parte da vida, para que expor uma não ligue às outras.",
          branches: [
            { label: "O que é", summary: "Compartimentação: identidades separadas, históricos separados.", points: [
              ["Compartimentação", "Cada área da vida recebe a sua identidade e o seu histórico."],
              ["Nomes por contexto", "Um pseudónimo diferente para trabalho, passatempos, ativismo, projetos paralelos."],
              ["Contenção de danos", "Uma fuga num compartimento deve parar na parede."]
            ]},
            { label: "O que os outros veem", summary: "Fragmentos isolados, sem nada que os ligue.", points: [
              ["Fragmentos isolados", "Cada persona parece uma pessoa diferente online."],
              ["Nenhuma âncora única", "Nada que una os fragmentos entre si."]
            ]},
            { label: "Pontos fortes", summary: "Uma exposição não desfaz o resto.", points: [
              ["Contenção", "Uma exposição não desfaz o resto."],
              ["Flexibilidade", "Personas diferentes servem audiências diferentes."],
              ["Privacidade por definição", "Partilha apenas a fatia que serve ao contexto."]
            ]},
            { label: "Riscos", summary: "Os compartimentos deixam escapar através de ferramentas e hábitos partilhados.", points: [
              ["Contaminação cruzada", "Dispositivos, browsers e redes podem ligar compartimentos."],
              ["Pistas de sobreposição", "Hábitos, horários e maneirismos de escrita partilhados."],
              ["Fadiga operacional", "Mais identidades significam mais coisas a lembrar e a manter separadas."]
            ]},
            { label: "Passos práticos", summary: "Desenhe as paredes primeiro, depois viva dentro delas.", points: [
              ["Mapeie os compartimentos", "Decida que partes da vida nunca devem tocar-se e escreva-o."],
              ["Um contentor por persona", "Um perfil de browser, conta de utilizador ou máquina virtual separada."],
              ["Emails e pagamentos separados", "Sem endereço, telefone ou cartão partilhados entre personas."],
              ["Não faça cross-post", "Mantenha conteúdos, seguidores e conversas dentro do seu compartimento."]
            ]}
          ]},

        { name: "Criptonímia", tag: "escondido numa estrutura segura",
          summary: "A identidade como chave criptográfica ou endereço: a verificação vem de uma prova ou assinatura, não de um nome.",
          branches: [
            { label: "O que é", summary: "Quem tem a chave age como você.", points: [
              ["Identidade baseada em chaves", "É representado por uma chave pública, um endereço ou uma carteira."],
              ["Verificar sem nomear", "Uma assinatura prova o controlo; não revela quem é."],
              ["A credencial é a identidade", "Quem tiver a chave age como você."]
            ]},
            { label: "O que os outros veem", summary: "Uma sequência de caracteres e um histórico assinado.", points: [
              ["Um endereço ou chave pública", "Uma sequência, não uma pessoa."],
              ["Histórico de transações ou mensagens", "Um registo público associado ao endereço."],
              ["Assinaturas", "Prova de que a mesma chave autorizou cada ação."]
            ]},
            { label: "Pontos fortes", summary: "Participação sem nada de pessoal associado.", points: [
              ["Nenhum nome a revelar", "Não é preciso nada pessoal para participar."],
              ["Evidência à prova de alteração", "Um registo assinado é difícil de falsificar ou negar."],
              ["Portátil", "A identidade viaja com a chave, não com uma conta."]
            ]},
            { label: "Riscos", summary: "A chave é privada; o contexto à sua volta pode não ser.", points: [
              ["Metadados", "Horários, valores e contrapartes dizem muito."],
              ["Entradas e saídas", "Converter em dinheiro ou bens cria uma ligação a uma identidade real."],
              ["Perda e reutilização de chaves", "Perde a chave e a identidade desaparece; reutiliza o endereço e a atividade agrupa-se."],
              ["Agrupamento comportamental", "Padrões repetidos permitem agrupar endereços."]
            ]},
            { label: "Passos práticos", summary: "Trate as chaves como descartáveis e as margens como risco.", points: [
              ["Chaves novas por finalidade", "Não reutilize um endereço em atividades não relacionadas."],
              ["Atenção à camada de rede", "A chave é tão privada como a ligação que a transmite."],
              ["Planeie a conversão", "Decida cedo como o valor se torna utilizável sem o nomear."],
              ["Guarde a chave", "Faça cópia offline; uma fuga acaba com a identidade."]
            ]}
          ]},

        { name: "Efémero", tag: "aqui por uma coisa só",
          summary: "Identidades descartáveis: criadas para uma tarefa, conversa ou sessão, e depois abandonadas. Trocam durabilidade por separação.",
          branches: [
            { label: "O que é", summary: "Fim único, curta duração e feito para ser largado.", points: [
              ["Fim único", "A identidade existe para uma tarefa e mais nada."],
              ["Curta duração", "Horas ou dias, não anos."],
              ["Descartável", "Não carrega reputação e é feito para ser largado."]
            ]},
            { label: "Quando usar", summary: "Quando uma identidade persistente só acrescenta risco.", points: [
              ["Registos únicos", "Serviços que pedem uma conta mas não precisam de o conhecer."],
              ["Contacto temporário", "Um endereço ou número descartável para um negócio que termina."],
              ["Mensagens sensíveis pontuais", "Um canal usado uma vez e depois descartado."]
            ]},
            { label: "Pontos fortes", summary: "Nada se acumula, e sair é gratuito.", points: [
              ["Pouco a perfilhar", "Nenhum histórico se acumula."],
              ["Fácil de descartar", "Sair não lhe custa nada."],
              ["Baixo compromisso", "Nenhuma persona a manter."]
            ]},
            { label: "Riscos", summary: "O descartável continua a correr no seu telemóvel e na sua ligação.", points: [
              ["Dispositivo e rede a ligar", "O descartável corre na mesma rede e no mesmo dispositivo."],
              ["Barreiras de verificação", "Verificação por telefone, CAPTCHAs e pagamentos podem obrigar a dados reais."],
              ["Falsa sensação de segurança", "Trata-se o «descartável» como garantia quando é apenas uma tática."]
            ]},
            { label: "Passos práticos", summary: "Descarte com limpeza e assuma que pode ser ligado.", points: [
              ["Use um perfil dedicado", "Um perfil de browser ou dispositivo limpo, sem nada pessoal."],
              ["Não reutilize números ou emails", "Um endereço reciclado liga os descartáveis entre si."],
              ["Descarte de propósito", "Apague a conta e o seu conteúdo quando a tarefa terminar."],
              ["Assuma que pode ser ligado", "Um descartável reduz a exposição; não a apaga."]
            ]}
          ]},

        { name: "Anonimato", tag: "não ligável por desenho",
          summary: "Não ligabilidade por desenho: nada liga a identidade a uma pessoa real, entre contextos e ao longo do tempo. Mantém-se, não se conquista uma vez.",
          branches: [
            { label: "O que é", summary: "Nenhuma ligação a uma pessoa — e isso tem de valer em todo o lado.", points: [
              ["Nenhuma ligação a uma pessoa", "A identidade não pode ser ligada a um nome, cara ou endereço."],
              ["Vale entre contextos", "Conhecer uma atividade não revela as outras."],
              ["Mantém-se, não se compra", "É uma disciplina, não um produto que se instala uma vez."]
            ]},
            { label: "Requisitos", summary: "Quatro camadas que têm de estar de acordo.", points: [
              ["Camada de rede", "O tráfego não pode revelar de onde se liga."],
              ["Disciplina de dispositivo", "Um dispositivo pessoal pode desfazer qualquer proteção de rede."],
              ["Comportamento consistente", "Estilo, horários e rotinas são o mais fácil de correlacionar."],
              ["Separação financeira", "Pagamentos e entregas são onde a maioria das identidades encontra o mundo real."]
            ]},
            { label: "Pontos fortes", summary: "A atividade nunca se associa ao nome ou ao trabalho.", points: [
              ["Sem consequências reputacionais", "A atividade não se associa ao seu nome ou trabalho."],
              ["Protege a mensagem e o mensageiro", "Útil para denúncia, investigação e ativismo sob pressão."],
              ["Difícil de visar", "Sem nome, não há alvo fácil para pressão ou retaliação."]
            ]},
            { label: "Fragilidade", summary: "Falha todo de uma vez, e normalmente por hábito.", points: [
              ["Um deslize", "Um único login na rede errada, ou uma definição esquecida, pode desfazer anos de cuidado."],
              ["Fugas de rotina", "Viagens, hábitos de compra e uso do telefone correlacionam-se com o tempo."],
              ["Correlação entre sessões", "Duas sessões supostamente separadas que agem de forma parecida acabam unidas."]
            ]},
            { label: "Passos práticos", summary: "Modele o adversário, depois minimize.", points: [
              ["Modele o seu adversário", "Saiba contra quem se protege antes de escolher ferramentas."],
              ["Minimize e padronize", "Menos dispositivos, menos padrões, menos detalhes partilhados."],
              ["Teste antes de confiar", "Verifique o que a ligação revela antes de confiar nela."],
              ["Tenha um plano de recuperação", "Saiba como abandonar a identidade de forma limpa se for suspeita."]
            ]}
          ]}
      ]
    },

    /* ------------------------- EN-US ------------------------- */
    "en-US": {
      title: "ethics.click",

      hero: {
        kicker: "Explainer · Privacy",
        h1: "The privacy spectrum",
        lead: "Privacy isn't “on” or “off”. Between standing in the spotlight under your real name and the fragile top of the ladder called anonymity, there are nine distinct levels. Each one has its own trade-offs — and its own way of failing.",
        chips: ["9 levels", "Interactive tree with sub-menus", "Actionable sub-points"]
      },

      tree: {
        h2: "The spectrum as a tree",
        sub: "Click a level to open it. Each level has branches — what it is, what others see, where it helps, where it fails, what to do. Open a branch to see its sub-points; click any node to read it in the panel below. The number on the level shows how many branches it holds.",
        openAll: "Open all branches",
        closeAll: "Close all branches",
        aria: "Tree of the nine privacy levels. Levels on the left; opening a level reveals branches, and opening a branch reveals sub-points.",
        rootLabel: "SPECTRUM",
        levelWord: "Level",
        branchWord: "Branch",
        branchesWord: "Branches",
        pointsWord: "sub-points",
        expandHint: "activate to expand",
        collapseHint: "activate to collapse",
        pointHint: "Click a sub-point for the detail",
        branchHint: "Click a branch to open its sub-points."
      },

      chart: {
        h2: "How far apart the levels really are",
        sub: "The jump between “I use an alias” and “I am anonymous” is much bigger than most people assume. The rating below is illustrative, written for this page — not a measurement.",
        title: "Illustrative anonymity strength by level",
        desc: "Bars with an illustrative 0 to 100 anonymity rating: Autonomy 3, Onymity 12, Partial onymity 28, Synonymity 42, Pseudonymity 58, Polyonymy 68, Cryptonymity 82, Ephemeral 60, Anonymity 95.",
        axis: "Illustrative anonymity strength (0–100)",
        cap: "Read it as relative distance, not measurement. Ephemeral scores lower not because it is weaker but because it is short-lived — it swaps durability for separation, which is why it works as a tactic at any level rather than a rung you climb past.",
        labels: ["1 · Autonomy", "2 · Onymity", "3 · Partial onymity", "4 · Synonymity", "5 · Pseudonymity", "6 · Polyonymy", "7 · Cryptonymity", "8 · Ephemeral", "9 · Anonymity"]
      },

      table: {
        h2: "Quick comparison",
        sub: "The same nine levels in a scannable form.",
        cols: ["Level", "What others see", "Durability", "Where it's used"],
        rows: [
          ["1 · Autonomy", "Real name, face and history", "Permanent", "Public professional life"],
          ["2 · Onymity", "A recognisable, verifiable identity", "Long", "Credible public presence"],
          ["3 · Partial onymity", "A first name or avatar only", "Medium", "Casual communities, events"],
          ["4 · Synonymity", "A role — admin, team member, one of the group", "As long as the group", "Shared accounts, support desks"],
          ["5 · Pseudonymity", "A stable personal alias", "Long", "Forums, creators, online sellers"],
          ["6 · Polyonymy", "Nothing consistent across contexts", "Long, per persona", "Compartmentalised activity"],
          ["7 · Cryptonymity", "A key or address", "Long", "Cryptographic networks"],
          ["8 · Ephemeral", "A throwaway handle", "Short", "One-off tasks, burners"],
          ["9 · Anonymity", "Nothing linkable", "Only while flawless", "Whistleblowing, activism, research under threat"]
        ]
      },

      check: {
        h2: "Where do you sit?",
        intro: "Tick everything that describes how you actually operate — not how you'd like to. 18 statements across four areas; each carries a weight and your total maps to a level on the spectrum. This is a rough self-assessment, not a measurement.",
        reset: "Reset",
        defaultName: "Your rough position",
        defaultText: "Tick what applies above to see where you land on the spectrum.",
        nextLabel: "Next step:",
        groups: [
          { title: "Identity & naming", items: [
            { pts: 2, text: "I use a handle rather than my legal name on most platforms.", why: "A chosen name is the first step off the spotlight." },
            { pts: 1, text: "None of my main accounts publicly show my face or real name.", why: "A face or full name anchors an account to a person." },
            { pts: 1, text: "In casual communities I go by a first name or avatar only.", why: "No surname, employer or history attached." },
            { pts: 1, text: "For sensitive topics I post only from a shared or group account.", why: "The group absorbs the visibility instead of you." },
            { pts: 2, text: "I have an alias with its own reputation that isn't linked to my legal name.", why: "Pseudonymity: continuity without exposure." }
          ]},
          { title: "Compartments", items: [
            { pts: 2, text: "I keep separate accounts for different parts of my life.", why: "A leak in one area should not reach the others." },
            { pts: 2, text: "Those accounts use separate email addresses.", why: "One shared address links every account that uses it." },
            { pts: 2, text: "I never cross-post the same photo or phrase between identities.", why: "A single repeated detail can join two personas permanently." },
            { pts: 2, text: "I use a separate browser profile or device for sensitive identities.", why: "Cookies, sessions and fingerprints live in the profile, not the name." }
          ]},
          { title: "Ephemeral identities & keys", items: [
            { pts: 1, text: "I use accounts I abandon or delete after a short time.", why: "Burners trade durability for separation." },
            { pts: 1, text: "I use a burner number or email for one-off sign-ups.", why: "A recycled address links the burners to each other." },
            { pts: 2, text: "Somewhere, my identity is just a key or address, not a name.", why: "Cryptonymity: verified by a signature, not a name." }
          ]},
          { title: "Habits & network", items: [
            { pts: 1, text: "I use a VPN or Tor when I don't want my connection traced.", why: "The network layer is one of the four that must agree." },
            { pts: 1, text: "I vary my posting times or writing style so identities can't be matched.", why: "Behaviour is the fingerprint, not the name." },
            { pts: 1, text: "I strip metadata from files before uploading.", why: "EXIF and document properties leak location, device and author." },
            { pts: 1, text: "I check what my connection reveals before trusting it.", why: "Test the tool instead of assuming it works." },
            { pts: 1, text: "I know which adversary I'm protecting against.", why: "Not every level is needed; the threat decides the tools." },
            { pts: 1, text: "I assume one slip-up could deanonymise me.", why: "Anonymity fails all at once, and usually by habit." }
          ]}
        ]
      },

      zero: {
        name: "Level 1 · Autonomy",
        text: "Nothing above applies yet — your real identity is doing all the work.",
        next: "Start with one habit: choose a handle for one community and keep your legal name off it."
      },

      bands: [
        { max: 1, name: "Level 1 · Autonomy",
          text: "Your real identity is doing all the work. That can be a deliberate choice — just know that context separation is near zero.",
          next: "Start by deciding which parts of your life should never share one identity, and which single habit would separate them." },
        { max: 3, name: "Level 2 · Onymity",
          text: "You are recognisable and accountable. Your name travels with you across contexts, and so does everything attached to it.",
          next: "Pick one platform and decide exactly which details the name carries there; remove the rest." },
        { max: 6, name: "Level 3 · Partial onymity",
          text: "You give enough to be known — a first name or avatar — but not enough for anyone who digs deeper. Fine for casual spaces, weak where real trust is needed.",
          next: "Stop reusing the same avatar and first name everywhere, or move to a dedicated alias before a serious collaboration starts." },
        { max: 9, name: "Level 4 · Synonymity",
          text: "You hide inside a group identity: a role or shared account rather than a person.",
          next: "Agree with the group who uses the account and when, and keep an internal record — shared identity means shared exposure." },
        { max: 13, name: "Level 5 · Pseudonymity",
          text: "You have a persistent alias with its own reputation. Remember: behaviour and metadata are what usually link an alias back to a person.",
          next: "Audit the alias for leaks — the same email, photo, writing style or posting hours across accounts." },
        { max: 17, name: "Level 6 · Polyonymy",
          text: "You run several separate identities so one leak does not connect to the rest. The weak point is anything shared between them — habits, devices, details.",
          next: "Find one shared element between two personas (browser profile, email, payment, device) and split it." },
        { max: 21, name: "Level 7 · Cryptonymity",
          text: "Identity as a key or address, verified without being named. Network behaviour and cash-out points are the remaining seams.",
          next: "Check what your connection reveals and how value or goods reach you — those are where a key meets a person." },
        { max: 25, name: "Level 9 · Anonymity",
          text: "You claim the top of the spectrum. It holds only while every layer agrees — one slip-up or the wrong network ends it.",
          next: "Write down your adversary and your failure plan: who you are protecting against, and how you abandon the identity cleanly." }
      ],

      take: {
        h2: "What to take away",
        cards: [
          { h: "It's a spectrum, not a switch", p: "“Private” and “anonymous” are different things, and most of life happens in the six levels between them." },
          { h: "Pick the level for the job", p: "A job search, a hobby forum and a report that could cost you your job do not need the same identity." },
          { h: "Anonymity is fragile", p: "Every level below it can be maintained with habits. Anonymity fails on a single mistake." },
          { h: "An alias is not anonymity", p: "A stable nickname is pseudonymity or cryptonymity — still an identity that can be linked back to you." }
        ]
      },

      note: {
        heading: "About the numbers.",
        body: "The anonymity ratings in the chart and the self-assessment weights are illustrative, written for this page to show relative distance rather than measurement. Treat the tree as a map for thinking, not a certificate."
      },

      levels: [
        { name: "Autonomy", tag: "the spotlight",
          summary: "Full exposure: your legal identity is the account. Everything you publish is attributable to you immediately, and your public and private lives share one searchable record.",
          branches: [
            { label: "What it is", summary: "One identity with no separation between the person and the account.", points: [
              ["Core idea", "You post, transact and comment under your own name. There is no gap between who you are and what appears online."],
              ["Who uses it", "Public-facing professionals, business owners, creators, and anyone who simply prefers not to hide."]
            ]},
            { label: "What others see", summary: "Your name, your face and enough history to build a profile.", points: [
              ["Name and face", "A verifiable name, often a photo, an employer or a school."],
              ["History", "Years of posts, tags and mentions that accumulate into a timeline."],
              ["Social graph", "Family, friends and colleagues become visible through tags, follows and comments."]
            ]},
            { label: "Strengths", summary: "Trust is cheap and opportunities find you.", points: [
              ["Trust", "People can check who they are dealing with, so deals and introductions move faster."],
              ["Reach", "Search engines, employers and clients can find you without effort."],
              ["Continuity", "One reputation compounds across every platform."]
            ]},
            { label: "Risks", summary: "Everything is on the record, and the record follows you.", points: [
              ["Context collapse", "A post meant for friends is read by employers, clients or strangers."],
              ["Permanent record", "Old posts, tags and cached copies survive deletion."],
              ["Targeting", "Your details are enough for harassment, impersonation or social engineering."]
            ]},
            { label: "Practical moves", summary: "Keep the benefits, limit the blast radius.", points: [
              ["Audit the past", "Search your name and old handles, and clean up what no longer represents you."],
              ["Publish deliberately", "Assume anything posted can be screenshotted, indexed and forwarded."],
              ["Split the account", "Move personal or sensitive topics to a separate identity before you need to."]
            ]}
          ]},

        { name: "Onymity", tag: "recognisable identity",
          summary: "A recognisable, verifiable identity at moderate visibility: your name is attached, but you choose how much else travels with it.",
          branches: [
            { label: "What it is", summary: "A named presence that people can recognise and check.", points: [
              ["Named presence", "You appear under a name — usually your real one — that others can verify."],
              ["Moderate visibility", "You are findable and accountable, but you are not publishing everything about yourself."]
            ]},
            { label: "What others see", summary: "A name plus whatever you have attached to it.", points: [
              ["Profile", "A public page with the details you chose to fill in."],
              ["Verifiable claims", "Employer, school or links that confirm the name is real."],
              ["A loose trail", "Mentions, comments and tags you do not fully control."]
            ]},
            { label: "Strengths", summary: "Accountability, credibility and a direct line to you.", points: [
              ["Accountability", "People know who they are dealing with."],
              ["Credibility", "A real name behind work or claims is easier to trust."],
              ["Contactability", "Opportunities and queries can reach you directly."]
            ]},
                        { label: "Risks", summary: "One name carries every audience at once.", points: [
              ["Merging contexts", "Work, family and hobby audiences see the same name."],
              ["Searchability", "Anything once public stays a query away."],
              ["Impersonation", "A recognisable name is easier to copy or harass."]
            ]},
            { label: "Practical moves", summary: "Decide what the name carries, then tighten the edges.", points: [
              ["Decide what it carries", "List the details you are comfortable being public, and keep the rest off the profile."],
              ["Tighten platform settings", "Limit who can see posts, tags and contact details."],
              ["Check yourself", "Search your name regularly to see what a stranger sees first."]
            ]}
          ]},

        { name: "Partial onymity", tag: "first-name basis",
          summary: "Enough to be recognised in the moment — a first name or an avatar — but not enough for anyone who digs deeper.",
          branches: [
            { label: "What it is", summary: "A call sign that people can use, with no file behind it.", points: [
              ["First name only", "You give one name; no surname, no employer, no history."],
              ["Avatar instead of a face", "An image, handle or nickname stands in for a photo."],
              ["Casual recognition", "People can call you by name and recognise you when they see you."]
            ]},
            { label: "What others see", summary: "Something to address you by, and little else.", points: [
              ["A call sign", "Something to address you by and remember you with."],
              ["Little history", "No trail of posts or records attached to it."],
              ["A dead end", "The details stop where curiosity would need to start digging."]
            ]},
            { label: "Strengths", summary: "Low friction and enough separation for everyday settings.", points: [
              ["Low friction", "You can join in without handing over your identity."],
              ["Protects most of your space", "Enough separation for casual, repeated contact."],
              ["Easy to maintain", "No elaborate setup needed."]
            ]},
            { label: "Risks", summary: "It holds in the room, not under scrutiny.", points: [
              ["Does not survive scrutiny", "Profiles, photos and timing can fill in the missing pieces."],
              ["Fails when trust is needed", "Serious collaborations or contracts usually demand more information."],
              ["Repeated use links", "Using the same first name and avatar across places builds a profile."]
            ]},
            { label: "Practical moves", summary: "Stay light, but know when to switch.", points: [
              ["Use a neutral avatar", "Avoid photos that appear elsewhere under your name."],
              ["Keep the name ungooglable", "A common first name is harder to trace than a rare one."],
              ["Move up when it gets serious", "Switch to a group identity or a dedicated alias before trust demands real details."]
            ]}
          ]},

        { name: "Synonymity", tag: "one name for the group",
          summary: "Identity through a group or role: you are known as an admin, a team member or one of the voices behind a shared account.",
          branches: [
            { label: "What it is", summary: "The account speaks for the group, not for a person.", points: [
              ["Shared name", "The account speaks for the group, not for a person."],
              ["Role-based", "You are recognised by function — admin, support, moderator."],
              ["The choir, not a soloist", "Your contribution blends into the group's voice."]
            ]},
            { label: "What others see", summary: "A role or a shared label with no face attached.", points: [
              ["A role or team label", "A badge, a shared handle, a team byline."],
              ["A shared account", "One inbox or profile with several people behind it."],
              ["No individual face", "Nothing that points at a specific person."]
            ]},
            { label: "Strengths", summary: "The role is public; the people behind it are not.", points: [
              ["Accountability without exposure", "The role is public; the people behind it are not."],
              ["Group trust", "The team's reputation covers each member."],
              ["Clean handovers", "People can step in and out without breaking the identity."]
            ]},
            { label: "Risks", summary: "Shared identity means shared blame and shared exposure.", points: [
              ["Blurred accountability", "It is harder to tell who did what."],
              ["Group compromise", "One careless member exposes the whole account."],
              ["Compelled disclosure", "A shared account can be asked to reveal its members."]
            ]},
            { label: "Practical moves", summary: "Run the shared identity like a shared key.", points: [
              ["Rotate who acts", "Not the same person every time the account speaks."],
              ["Log actions", "Keep an internal record of who used the account and when."],
              ["Agree a disclosure plan", "Decide in advance what happens if the account is challenged."]
            ]}
          ]},

        { name: "Pseudonymity", tag: "your own alias",
          summary: "A persistent alias with its own reputation: you can be known, trusted and remembered while staying separate from your legal name.",
          branches: [
            { label: "What it is", summary: "A chosen name that builds its own history over time.", points: [
              ["A chosen name", "A handle you pick, not the one on your documents."],
              ["Persistent reputation", "It follows you across posts and platforms, and others learn to recognise it."],
              ["One persona, separate from you", "The alias is yours alone, unlike a group identity."]
            ]},
            { label: "What others see", summary: "A stable handle and the story you attach to it.", points: [
              ["The handle", "A name that is stable and recognisable in its community."],
              ["A posting history", "Opinions, style and interests built up over time."],
              ["Persona details", "The bits of story you choose to share."]
            ]},
            { label: "Strengths", summary: "Reputation without your legal name.", points: [
              ["Continuity without exposure", "You can build trust and history without your legal name."],
              ["Community standing", "Reputation opens doors in forums and marketplaces."],
              ["A clean boundary", "Work and family stay out of it by default."]
            ]},
            { label: "Risks", summary: "What links an alias back to a person:", points: [
              ["Behavioural fingerprint", "Writing style, vocabulary, punctuation and the hours you post."],
              ["Reused details", "Photos, pet names, hometown stories, job descriptions."],
              ["Account trail", "The same email address, phone number or payment method."],
              ["Metadata", "Photo EXIF data, document authors, timestamps."]
            ]},
            { label: "Practical moves", summary: "Build the alias from scratch and keep the wall intact.", points: [
              ["Start clean", "A dedicated email alias, a unique handle, and a profile built from nothing."],
              ["Keep the persona consistent", "Separate voice, interests and schedule from your everyday accounts."],
              ["Strip metadata", "Remove EXIF and document properties before uploading anything."],
              ["Never cross-post", "One photo or phrase shared from both identities can join them permanently."]
            ]}
          ]},

        { name: "Polyonymy", tag: "many names at once",
          summary: "A portfolio of identities, one for each part of your life, so that exposing one does not connect to the others.",
          branches: [
            { label: "What it is", summary: "Compartmentalisation: separate identities, separate histories.", points: [
              ["Compartmentalisation", "Each area of life gets its own identity and its own history."],
              ["Per-context names", "A different handle for work, hobbies, activism, side projects."],
              ["Damage containment", "A leak in one compartment should stop at the wall."]
            ]},
            { label: "What others see", summary: "Isolated fragments with nothing tying them together.", points: [
              ["Isolated fragments", "Each persona looks like a separate person online."],
              ["No single anchor", "Nothing that ties the fragments together."]
            ]},
            { label: "Strengths", summary: "One exposure does not unravel the rest.", points: [
              ["Containment", "One exposure does not unravel the rest."],
              ["Flexibility", "Different personas can serve different audiences."],
              ["Privacy by default", "You share only the slice that fits the context."]
            ]},
            { label: "Risks", summary: "Compartments leak through shared tools and habits.", points: [
              ["Cross-contamination", "Devices, browsers and networks can bridge compartments."],
              ["Overlap clues", "Shared habits, timings, writing quirks or reused details."],
              ["Operational fatigue", "More identities mean more to remember and keep apart."]
            ]},
            { label: "Practical moves", summary: "Design the walls first, then live inside them.", points: [
              ["Map the compartments", "Decide which parts of life must never touch, and write it down."],
              ["One container per persona", "A separate browser profile, user account or virtual machine."],
              ["Separate emails and payments", "No shared address, phone number or card between personas."],
              ["Do not cross-post", "Keep content, follows and conversations inside their compartment."]
            ]}
          ]},

        { name: "Cryptonymity", tag: "hidden in a secure framework",
          summary: "Identity as a cryptographic key or address: verification comes from a proof or a signature, not from a name.",
          branches: [
            { label: "What it is", summary: "Whoever holds the key acts as you.", points: [
              ["Key-based identity", "You are represented by a public key, an address or a wallet."],
              ["Verify without naming", "A signature proves control; it does not reveal who you are."],
              ["The credential is the identity", "Whoever holds the key acts as you."]
            ]},
            { label: "What others see", summary: "A string of characters and a signed history.", points: [
              ["An address or public key", "A string, not a person."],
              ["Transaction or message history", "A public record associated with the address."],
              ["Signatures", "Proof that the same key authorised each action."]
            ]},
            { label: "Strengths", summary: "Participation with nothing personal attached.", points: [
              ["No name to reveal", "Nothing personal is needed to take part."],
              ["Tamper evidence", "A signed record is hard to forge or deny."],
              ["Portable", "The identity moves with the key, not with an account."]
            ]},
            { label: "Risks", summary: "The key is private; the context around it may not be.", points: [
              ["Metadata", "Timing, amounts and counterparties can say a lot."],
              ["On- and off-ramps", "Converting to ordinary money or goods creates a link to a real identity."],
              ["Key loss and reuse", "Lose the key and the identity is gone; reuse the address and activity clusters."],
              ["Behavioural clustering", "Repeated patterns let observers group addresses together."]
            ]},
            { label: "Practical moves", summary: "Treat keys as disposable and the edges as the risk.", points: [
              ["Fresh keys per purpose", "Do not reuse one address across unrelated activity."],
              ["Mind the network layer", "The key is only as private as the connection that broadcasts it."],
              ["Plan the cash-out", "Decide early how value becomes usable without naming you."],
              ["Guard the key", "Back it up offline; one leak ends the identity."]
            ]}
          ]},

        { name: "Ephemeral", tag: "here for one thing only",
          summary: "Burner identities: created for one task, conversation or session, then abandoned. They trade durability for separation.",
          branches: [
            { label: "What it is", summary: "Single-purpose, short-lived and meant to be dropped.", points: [
              ["Single-purpose", "The identity exists for one job and nothing else."],
              ["Short-lived", "Hours or days, not years."],
              ["Disposable", "It carries no reputation and is meant to be dropped."]
            ]},
            { label: "When to use", summary: "Where a persistent identity would only add risk.", points: [
              ["One-off sign-ups", "Services that ask for an account but do not need to know you."],
              ["Temporary contact", "A throwaway address or number for a transaction that ends."],
              ["Sensitive one-time messages", "A channel used once and then discarded."]
            ]},
            { label: "Strengths", summary: "Nothing builds up, and walking away is free.", points: [
              ["Little to profile", "No history builds up."],
              ["Easy to discard", "Walking away costs you nothing."],
              ["Low commitment", "No persona to maintain."]
            ]},
            { label: "Risks", summary: "The throwaway still runs on your phone and your connection.", points: [
              ["Device and network linking", "The throwaway still runs on your phone or home connection."],
              ["Verification hurdles", "Phone checks, CAPTCHAs and payment checks can force real details."],
              ["False sense of safety", "People treat “burner” as a guarantee when it is only a tactic."]
            ]},
            { label: "Practical moves", summary: "Dispose cleanly, and assume it can be linked.", points: [
              ["Use a dedicated profile", "A clean browser profile or device with nothing personal on it."],
              ["Do not reuse numbers or emails", "A recycled address links the burners to each other."],
              ["Dispose deliberately", "Delete the account and its contents when the task is done."],
              ["Assume it can be linked", "A burner reduces exposure; it does not erase it."]
            ]}
          ]},

        { name: "Anonymity", tag: "unlinkable by design",
          summary: "Unlinkability by design: nothing ties the identity to a real person, across contexts and over time. It is maintained, not achieved once.",
          branches: [
            { label: "What it is", summary: "No link to a person, and that has to hold everywhere.", points: [
              ["No link to a person", "The identity cannot be tied to a name, face or address."],
              ["Holds across contexts", "Knowing one activity does not reveal the others."],
              ["Maintained, not bought", "It is a discipline, not a product you install once."]
            ]},
            { label: "Requirements", summary: "Four layers that all have to agree.", points: [
              ["Network layer", "Traffic must not reveal where you connect from."],
              ["Device discipline", "One personal device can undo any network protection."],
              ["Consistent behaviour", "Style, timing and routines are the easiest things to correlate."],
              ["Financial separation", "Payments and deliveries are where most identities meet the real world."]
            ]},
            { label: "Strengths", summary: "The activity never attaches to your name or job.", points: [
              ["No reputational fallout", "The activity does not attach to your name or job."],
              ["Protects the message and the messenger", "Useful for reporting, research and activism under pressure."],
              ["Hard to target", "No name means no easy subject for pressure or retaliation."]
            ]},
            { label: "Fragility", summary: "It fails all at once, and usually by habit.", points: [
              ["One slip", "A single login on the wrong network, or one forgotten setting, can undo years of care."],
              ["Routine leaks", "Travel, shopping habits and phone usage correlate over time."],
              ["Correlation across sessions", "Two supposedly separate sessions that act alike get joined."]
            ]},
            { label: "Practical moves", summary: "Model the adversary, then minimise.", points: [
              ["Model your adversary", "Know who you are protecting against before choosing tools."],
              ["Minimise and standardise", "Use fewer devices, fewer patterns, fewer shared details."],
              ["Test before you trust", "Verify what the connection actually reveals before relying on it."],
              ["Have a recovery plan", "Know how to abandon the identity cleanly if it is suspected."]
            ]}
          ]}
      ]
    }
  };

/* ============================================================
     RENDERER
     ============================================================ */
  const NS = "http://www.w3.org/2000/svg";
  const X  = [58, 200, 430, 660];
  const R  = { root: 9, level: 11, branch: 8, leaf: 4.5 };

  let T, svg, detailEl, rootNode, levels, sel, H = 140, cursorY = 40;

  function getLang() {
    const l = (document.documentElement.lang || "pt-PT").toLowerCase();
    return l.indexOf("en") === 0 ? "en-US" : "pt-PT";
  }

  function el(name, attrs) {
    const e = document.createElementNS(NS, name);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function link(x1, y1, x2, y2, color, op) {
    const mx = (x1 + x2) / 2;
    return el("path", {
      d: `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`,
      fill: "none", stroke: color, "stroke-width": 1.4,
      "stroke-opacity": op, "stroke-linecap": "round"
    });
  }

  /* ---------- tree model ---------- */
  function buildTree() {
    levels = T.levels.map(function (lv, i) {
      const meta = LEVEL_META[i];
      const node = {
        num: meta.num, color: meta.color, name: lv.name, tag: lv.tag,
        summary: lv.summary, _open: false, branches: []
      };
      node.branches = lv.branches.map(function (b) {
        const bn = { label: b.label, summary: b.summary, _open: false, points: [], _level: node };
        bn.points = b.points.map(function (p) { return { label: p[0], body: p[1], _branch: bn }; });
        return bn;
      });
      return node;
    });
    rootNode = { label: T.tree.rootLabel, children: levels };
  }

  function kidsOf(n) {
    if (n === rootNode) return n.children;
    if (n.branches) return n._open ? n.branches : [];
    return n._open ? n.points : [];
  }

  function layout() {
    cursorY = 40;
    (function place(n, depth) {
      n._depth = depth;
      n._x = X[depth];
      const kids = kidsOf(n);
      if (kids.length === 0) {
        if (depth === 3) { n._y = cursorY; cursorY += 30; }
        else if (depth === 2) { n._y = cursorY + 10; cursorY += 46; }
        else { n._y = cursorY + 40; cursorY += 82; }
        return;
      }
      kids.forEach(function (k) { place(k, depth + 1); });
      n._y = (kids[0]._y + kids[kids.length - 1]._y) / 2;
    })(rootNode, 0);
    H = Math.max(cursorY + 20, 140);
  }

  function clickable(g, fn, label) {
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    if (label) g.setAttribute("aria-label", label);
    g.addEventListener("click", fn);
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); }
    });
  }

  /* mobile: the tree card scrolls sideways — bring the selected column into view */
  function keepColumnInView() {
    const card = svg && svg.parentElement;
    if (!card || card.scrollWidth <= card.clientWidth + 4) return;
    const target = sel && (sel.point || sel.branch || sel.level);
    if (!target) return;
    const scale = svg.getBoundingClientRect().width / 1000;   /* viewBox width is 1000 */
    const x = target._x * scale;
    const left = card.scrollLeft, right = left + card.clientWidth;
    if (x < left + 48 || x > right - 48) {
      card.scrollLeft = Math.max(0, x - card.clientWidth * 0.3);
    }
  }

  /* ---------- tree render ---------- */
  function renderTree() {
    layout();
    svg.setAttribute("viewBox", "0 0 1000 " + H);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    /* links first, so nodes sit on top */
    levels.forEach(function (lv) {
      svg.appendChild(link(rootNode._x + R.root + 4, rootNode._y, lv._x - R.level - 12, lv._y, lv.color, 0.3));
      if (!lv._open) return;
      lv.branches.forEach(function (b) {
        svg.appendChild(link(lv._x + 34, lv._y, b._x - 16, b._y, lv.color, 0.45));
        if (!b._open) return;
        b.points.forEach(function (p) {
          svg.appendChild(link(b._x + 14, b._y, p._x - 10, p._y, lv.color, 0.5));
        });
      });
    });

    /* root */
    const rg = el("g");
    rg.appendChild(el("circle", { class: "ps-root-disc", cx: rootNode._x, cy: rootNode._y, r: R.root }));

    /* etiqueta em duas linhas, centrada e dentro do viewBox */
    const words = String(rootNode.label).trim().split(/\s+/);
    const lines = words.length > 2
      ? [words.slice(0, Math.ceil(words.length / 2)).join(" "),
         words.slice(Math.ceil(words.length / 2)).join(" ")]
      : words;

    const rt = el("text", {
      class: "ps-root-text", x: rootNode._x, "text-anchor": "middle"
    });
    lines.forEach(function (ln, i) {
      const ts = el("tspan", {
        x: rootNode._x,
        y: rootNode._y - 22 - (lines.length - 1 - i) * 13
      });
      ts.textContent = ln;
      rt.appendChild(ts);
    });
    rg.appendChild(rt);
    svg.appendChild(rg);

    /* levels */
    levels.forEach(function (lv) {
      const isSel = sel && sel.level === lv && !sel.branch && !sel.point;
      const g = el("g", { class: "ps-node" });

      /* invisible hit shape — bigger tap target on touch screens */
      g.appendChild(el("circle", {
        cx: lv._x, cy: lv._y, r: 22, fill: "transparent"
      }));

      const disc = el("circle", {
        class: "ps-disc", cx: lv._x, cy: lv._y, r: R.level,
        stroke: lv.color, "stroke-width": isSel ? 2 : 3
      });
      disc.style.fill = isSel ? lv.color : "var(--surface)";
      g.appendChild(disc);

      const num = el("text", {
        class: "ps-num" + (isSel ? " on" : ""),
        x: lv._x, y: lv._y + 4, "text-anchor": "middle",
        fill: isSel ? "var(--surface)" : lv.color
      });
      num.textContent = lv.num;
      g.appendChild(num);

      g.appendChild(el("circle", {
        class: "ps-badge-disc", cx: lv._x + 24, cy: lv._y, r: 8.5
      }));
      const badge = el("text", {
        class: "ps-badge-text", x: lv._x + 24, y: lv._y + 3.5, "text-anchor": "middle"
      });
      badge.textContent = lv._open ? "–" : String(lv.branches.length);
      g.appendChild(badge);

      const name = el("text", {
        class: "ps-node-name", x: lv._x, y: lv._y - 26, "text-anchor": "middle"
      });
      name.textContent = lv.name;
      const tag = el("text", {
        class: "ps-node-tag", x: lv._x, y: lv._y - 13, "text-anchor": "middle"
      });
      tag.textContent = lv.tag;
      g.appendChild(name);
      g.appendChild(tag);

      clickable(g, function () {
        if (lv._open) {
          lv._open = false;
          lv.branches.forEach(function (b) { b._open = false; });
          sel = { level: lv, branch: null, point: null };
        } else {
          levels.forEach(function (o) {
            if (o !== lv) { o._open = false; o.branches.forEach(function (b) { b._open = false; }); }
          });
          lv._open = true;
          sel = { level: lv, branch: null, point: null };
        }
        renderTree();
        updateDetail();
      }, T.tree.levelWord + " " + lv.num + " " + lv.name + ", " +
         (lv._open
            ? T.tree.collapseHint
            : T.tree.expandHint + ", " + lv.branches.length + " " + T.tree.branchesWord));

      svg.appendChild(g);

      if (!lv._open) return;

      /* branches */
      lv.branches.forEach(function (b) {
        const bSel = sel && sel.branch === b && !sel.point;
        const bg = el("g", { class: "ps-node" });

        /* invisible hit shape */
        bg.appendChild(el("circle", {
          cx: b._x, cy: b._y, r: 20, fill: "transparent"
        }));

        const bc = el("circle", {
          class: "ps-disc", cx: b._x, cy: b._y, r: R.branch,
          stroke: lv.color, "stroke-width": bSel ? 2.4 : 1.5
        });
        bc.style.fill = "var(--surface)";
        bg.appendChild(bc);

        const gl = el("text", {
          class: "ps-glyph", x: b._x, y: b._y + 4.5, "text-anchor": "middle", fill: lv.color
        });
        gl.textContent = b._open ? "–" : "+";
        bg.appendChild(gl);

        const bl = el("text", {
          class: "ps-branch-label" + (bSel ? "" : " dim"),
          x: b._x + 18, y: b._y + 4.5
        });
        bl.textContent = b.label;
        bg.appendChild(bl);

        clickable(bg, function () {
          b._open = !b._open;
          sel = { level: lv, branch: b, point: null };
          renderTree();
          updateDetail();
        }, T.tree.branchWord + " " + b.label + ", " +
           (b._open
            ? T.tree.collapseHint
            : T.tree.expandHint + ", " + b.points.length + " " + T.tree.pointsWord));

        svg.appendChild(bg);

        if (!b._open) return;

        /* sub-points */
        b.points.forEach(function (p) {
          const pSel = sel && sel.point === p;
          const pg = el("g", { class: "ps-node" });

          /* invisible hit shape — the row is much taller than the 4.5px dot */
          const hitW = Math.max(64, p.label.length * 7.5);
          pg.appendChild(el("rect", {
            x: p._x - 16, y: p._y - 14,
            width: hitW + 28, height: 28, rx: 6, fill: "transparent"
          }));

          pg.appendChild(el("circle", {
            cx: p._x, cy: p._y, r: R.leaf,
            fill: lv.color, "fill-opacity": pSel ? 1 : 0.65
          }));
          if (pSel) {
            pg.appendChild(el("circle", {
              cx: p._x, cy: p._y, r: 8.5, fill: "none",
              stroke: lv.color, "stroke-width": 1.5, "stroke-opacity": 0.7
            }));
          }

          const pl = el("text", {
            class: "ps-leaf-label" + (pSel ? " sel" : ""),
            x: p._x + 14, y: p._y + 4
          });
          pl.textContent = p.label;
          pg.appendChild(pl);

          clickable(pg, function () {
            sel = { level: lv, branch: b, point: p };
            renderTree();
            updateDetail();
            openDetailBox();      /* box opens for every sub-point (leaf) */
          }, p.label);

          svg.appendChild(pg);
        });
      });
    });

    keepColumnInView();
  }

  /* ---------- detail panel ---------- */
  function detailHTML() {
    const lv = sel.level, b = sel.branch, p = sel.point;

    const head =
      '<div class="ps-eyebrow">' +
        '<span class="ps-dot ps-c' + lv.num + '"></span>' +
        '<span>' + T.tree.levelWord + " " + lv.num + " · " + lv.name + '</span>' +
        (b ? '<span>› ' + b.label + '</span>' : '') +
        (p ? '<span>› ' + p.label + '</span>' : '') +
      '</div>';

    let body;
    if (p) {
      body = '<h3>' + p.label + '</h3><p>' + p.body + '</p>' +
             '<p class="ps-hint">' + b.label + ' — ' + b.summary + '</p>';
    } else if (b) {
      body = '<h3>' + b.label + '</h3>' +
             '<p class="ps-split"><span>' + b.points.length + ' ' + T.tree.pointsWord + '</span></p>' +
             '<p>' + b.summary + '</p>' +
             b.points.map(function (pt) {
               return '<p><strong>' + pt.label + '.</strong> ' + pt.body + '</p>';
             }).join("");
    } else {
      body = '<h3>' + lv.name + ' — ' + lv.tag + '</h3>' +
             '<p>' + lv.summary + '</p>' +
             '<p class="ps-hint">' + T.tree.branchHint + '</p>';
    }

    return head + body;
  }

  function updateDetail() {
    detailEl.style.borderLeftColor = sel.level.color;
    detailEl.innerHTML = detailHTML();
  }

  /* ---------- box for the detail text ---------- */
  let psBoxOverlay = null;

  function openDetailBox() {
    const html = detailHTML();
    const color = sel.level.color;
    const en = getLang() === "en-US";

    if (psBoxOverlay) {                            /* already open: refresh its content */
      const host = psBoxOverlay.querySelector(".ps-box-detail");
      host.innerHTML = html;
      host.style.borderLeftColor = color;
      return;
    }

    const lastFocus = document.activeElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay service-overlay ps-box-overlay";

    const box = document.createElement("div");
    box.className = "modal-box service-box ps-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", sel.point ? sel.point.label : sel.level.name);

    const close = document.createElement("button");
    close.className = "modal-close";
    close.type = "button";
    close.textContent = "✕";
    close.setAttribute("aria-label", en ? "Close" : "Fechar");

    const content = document.createElement("div");
    content.className = "ps-detail ps-box-detail";
    content.innerHTML = html;
    content.style.borderLeftColor = color;

    const onKey = (e) => { if (e.key === "Escape") hide(); };
    const done = () => {
      overlay.remove();
      psBoxOverlay = null;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lastFocus && lastFocus.focus && lastFocus.focus();
    };
    const hide = () => {
      if (reduced) return done();
      overlay.classList.add("closing");
      setTimeout(done, 220);
    };

    overlay.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = box.querySelectorAll("button, a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    close.addEventListener("click", hide);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) hide(); });
    document.addEventListener("keydown", onKey);

    box.append(close, content);
    overlay.append(box);
    document.body.append(overlay);
    document.body.style.overflow = "hidden";
    psBoxOverlay = overlay;
    close.focus();
  }

  /* ---------- chart ---------- */
  function chartInner() {
    const rows = LEVEL_META.map(function (m, i) {
      const y = 30 + i * 38;
      const w = m.value * 5.4;
      const fill = m.num === 8
        ? 'fill="' + m.color + '" fill-opacity=".45" stroke="' + m.color + '" stroke-dasharray="5 4"'
        : 'fill="' + m.color + '"';
      return '<text class="ps-row-text" x="158" y="' + (y + 16) + '" text-anchor="end">' +
               T.chart.labels[i] + '</text>' +
             '<rect x="170" y="' + y + '" width="' + w + '" height="22" rx="4" ' + fill + '/>' +
             '<text class="ps-val-text" x="' + (170 + w + 12) + '" y="' + (y + 16) + '">' +
               m.value + '</text>';
    }).join("");

    let grid = "";
    [170, 305, 440, 575, 710].forEach(function (x) {
      grid += '<line class="ps-grid-line" x1="' + x + '" y1="16" x2="' + x + '" y2="364"/>';
    });
    const ticks = [[170, "0"], [305, "25"], [440, "50"], [575, "75"], [710, "100"]]
      .map(function (t) {
        return '<text class="ps-axis-text" x="' + t[0] + '" y="382" text-anchor="middle">' + t[1] + '</text>';
      }).join("");

    return '<title id="psBarTitle">' + T.chart.title + '</title>' +
           '<desc id="psBarDesc">' + T.chart.desc + '</desc>' +
           grid + ticks +
           '<text class="ps-axis-text" x="440" y="398" text-anchor="middle">' + T.chart.axis + '</text>' +
           rows +
           '<line class="ps-grid-line" x1="170" y1="364" x2="710" y2="364"/>';
  }

  /* ---------- table ---------- */
  function tableInner() {
    const head = T.table.cols.map(function (c) {
      return '<th scope="col">' + c + "</th>";
    }).join("");

    const body = T.table.rows.map(function (r, i) {
      return '<tr class="ps-trow">' +
        '<th scope="row" class="ps-tlevel">' +
          '<span class="ps-dot ps-c' + (i + 1) + '" aria-hidden="true"></span>' +
          '<span class="ps-tlevel-text">' + r[0] + "</span>" +
        "</th>" +
        '<td class="ps-tsee">' + r[1] + "</td>" +
        '<td class="ps-tdur">' + r[2] + "</td>" +
        '<td class="ps-tuse">' + r[3] + "</td>" +
      "</tr>";
    }).join("");

    return '<table class="ps-table">' +
      '<caption class="ps-sr-only">' + T.table.h2 + "</caption>" +
      "<thead><tr>" + head + "</tr></thead>" +
      "<tbody>" + body + "</tbody>" +
    "</table>";
  }

  /* ---------- self-check ---------- */
  function checkInner() {
    return T.check.groups.map(function (g) {
      const items = g.items.map(function (it) {
        return '<label class="ps-check">' +
          '<input type="checkbox" data-pts="' + it.pts + '">' +
          '<span>' + it.text + '<span class="ps-why">' + it.why + '</span></span>' +
        '</label>';
      }).join("");
      return '<div class="ps-group">' +
        '<h3 class="ps-group-title">' + g.title + ' <span>· ' + g.items.length + '</span></h3>' +
        '<div class="ps-checks">' + items + '</div>' +
      '</div>';
    }).join("");
  }

  function wireChecks(host) {
    const boxes = Array.prototype.slice.call(host.querySelectorAll(".ps-check input"));
    const out = host.querySelector(".ps-result");
    const reset = host.querySelector('[data-act="reset"]');

    const max = boxes.reduce(function (s, b) { return s + Number(b.getAttribute("data-pts")); }, 0);

    function bandFor(score) {
      for (let i = 0; i < T.bands.length; i++) if (score <= T.bands[i].max) return T.bands[i];
      return T.bands[T.bands.length - 1];
    }

    function render() {
      let score = 0;
      boxes.forEach(function (b) { if (b.checked) score += Number(b.getAttribute("data-pts")); });

      let name, text, next;
      if (score === 0) {
        name = T.zero.name; text = T.zero.text; next = T.zero.next;
      } else {
        const band = bandFor(score);
        name = band.name; text = band.text; next = band.next;
      }

      out.innerHTML =
        '<div class="ps-meter-row">' +
          '<div class="ps-meter"><div class="ps-meter-fill"></div></div>' +
          '<span class="ps-score">' + score + " / " + max + '</span>' +
        '</div>' +
        "<strong>" + name + '</strong>' +
        '<span class="ps-muted">' + text + '</span>' +
        '<span class="ps-next"><b>' + T.check.nextLabel + '</b> ' + next + '</span>';

      const fill = out.querySelector(".ps-meter-fill");
      if (fill) fill.style.width = (score / max * 100) + "%";
    }

    boxes.forEach(function (b) { b.addEventListener("change", render); });
    if (reset) reset.addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      render();
    });

    render();
  }

  /* ---------- page ---------- */
  function pageHTML() {
    return (
      '<header class="ps-hero">' +
        '<p class="post-kicker">' + T.hero.kicker + '</p>' +
        '<h1>' + T.hero.h1 + '</h1>' +
        '<p class="ps-sub">' + T.hero.lead + '</p>' +
        '<ul class="ps-chips">' +
          T.hero.chips.map(function (c) { return '<li class="ps-chip">' + c + '</li>'; }).join("") +
        '</ul>' +
      '</header>' +

      '<section class="ps-sec">' +
        '<h2>' + T.tree.h2 + '</h2>' +
        '<p class="ps-sub">' + T.tree.sub + '</p>' +
        '<div class="ps-toolbar">' +
          '<button class="ps-btn" type="button" data-act="open">' + T.tree.openAll + '</button>' +
          '<button class="ps-btn" type="button" data-act="close">' + T.tree.closeAll + '</button>' +
        '</div>' +
        '<div class="ps-tree-card">' +
          '<svg class="ps-tree-svg" role="group" aria-label="' + T.tree.aria + '"></svg>' +
        '</div>' +
        '<p class="ps-swipe" aria-hidden="true"></p>' +
        '<div class="ps-detail" aria-live="polite"></div>' +
      '</section>' +

      '<section class="ps-sec">' +
        '<h2>' + T.chart.h2 + '</h2>' +
        '<p class="ps-sub">' + T.chart.sub + '</p>' +
        '<div class="ps-chart-card">' +
          '<div class="ps-chart-scroll">' +
            '<svg class="ps-chart-svg" viewBox="0 0 780 400" role="img" aria-labelledby="psBarTitle psBarDesc">' +
              chartInner() +
            '</svg>' +
          '</div>' +
          '<p class="ps-cap">' + T.chart.cap + '</p>' +
          '<p class="ps-swipe" aria-hidden="true"></p>' +
        '</div>' +
      '</section>' +

      '<section class="ps-sec">' +
        '<h2>' + T.table.h2 + '</h2>' +
        '<p class="ps-sub">' + T.table.sub + '</p>' +
        '<div class="ps-chart-card ps-table-card">' +
          '<div class="ps-chart-scroll">' + tableInner() + '</div>' +
          '<p class="ps-swipe" aria-hidden="true"></p>' +
        '</div>' +
      '</section>' +

      '<section class="ps-sec">' +
        '<h2>' + T.check.h2 + '</h2>' +
        '<div class="ps-check-intro">' +
          '<p>' + T.check.intro + '</p>' +
          '<button class="ps-btn" type="button" data-act="reset">' + T.check.reset + '</button>' +
        '</div>' +
        '<div class="ps-checklist">' + checkInner() + '</div>' +
        '<div class="card ps-result"></div>' +
      '</section>' +

      '<section class="ps-sec">' +
        '<h2>' + T.take.h2 + '</h2>' +
        '<div class="ps-take">' +
          T.take.cards.map(function (c) {
            return '<div class="card"><h3>' + c.h + '</h3><p>' + c.p + '</p></div>';
          }).join("") +
        '</div>' +
        '<div class="ps-note"><strong>' + T.note.heading + '</strong> ' + T.note.body + '</div>' +
      '</section>'
    );
  }

  function build(lang) {
    const host = document.getElementById("psRoot");
    if (!host) return;

    T = TEXT[lang];
    document.title = T.title;
    if (document.documentElement.lang !== lang) document.documentElement.lang = lang;

    host.innerHTML = pageHTML();
    psBoxOverlay = null;                 /* page re-rendered: drop any stale reference */

    svg = host.querySelector(".ps-tree-svg");
    detailEl = host.querySelector(".ps-detail");

    buildTree();

    /* open on Level 5 with its "Risks" branch expanded */
    levels[4]._open = true;
    levels[4].branches[3]._open = true;
    sel = { level: levels[4], branch: null, point: null };

    host.querySelector('[data-act="open"]').addEventListener("click", function () {
      levels.forEach(function (lv) {
        lv._open = true;
        lv.branches.forEach(function (b) { b._open = true; });
      });
      renderTree();
      updateDetail();
    });

    host.querySelector('[data-act="close"]').addEventListener("click", function () {
      levels.forEach(function (lv) {
        lv._open = false;
        lv.branches.forEach(function (b) { b._open = false; });
      });
      sel = { level: sel.level, branch: null, point: null };
      renderTree();
      updateDetail();
    });

    renderTree();
    updateDetail();
    wireChecks(host);
  }

  /* ---------- boot + language switch ---------- */
  let last = null;

  function boot() {
    const lang = getLang();
    if (lang === last) return;
    last = lang;
    build(lang);
  }

  boot();

  new MutationObserver(function () {
    const lang = getLang();
    if (lang !== last) { last = lang; build(lang); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

/* ================================================================
   Memória local — guarda o que escreve e escolhe (só neste aparelho)
   ================================================================ */
(function () {
  "use strict";

  const PREFIX = "ethics:remembered:";
  const ASK_AFTER = 2 * 60 * 60 * 1000;        // 2 horas sem atividade
  const SAVE_DELAY = 400;                      // ms (debounce)

  const STR = {
    "pt-PT": {
      staleTitle: "Manter o que escreveu?",
      staleBody: "O que escreveu e escolheu nesta página está guardado neste dispositivo há mais de 2 horas. Quer mantê-lo ou apagá-lo?",
      clearTitle: "Esquecer dados guardados?",
      clearBody: "Isto apaga o que escreveu e escolheu em todas as páginas, neste dispositivo. Não existe nenhuma cópia.",
      infoTitle: "O que é guardado neste dispositivo",
      infoBody: "O que escreve e escolhe neste site fica guardado apenas no seu navegador, neste dispositivo — nada é enviado para a internet. Ao fim de 2 horas sem atividade, o site pergunta se quer mantê-lo ou apagá-lo. Pode apagar tudo quando quiser, no rodapé.",
      keep: "Manter",
      clear: "Apagar",
      ok: "Entendi",
      forget: "Esquecer dados guardados",
      infoAria: "Sobre os dados guardados neste dispositivo"
    },
    "en-US": {
      staleTitle: "Keep what you wrote?",
      staleBody: "What you typed and chose on this page has been saved on this device for more than 2 hours. Would you like to keep it or delete it?",
      clearTitle: "Forget saved data?",
      clearBody: "This deletes what you typed and chose across all pages, on this device. No copy exists anywhere else.",
      infoTitle: "What is stored on this device",
      infoBody: "What you type and choose on this site is kept only in your browser, on this device — nothing is sent anywhere. After 2 hours without activity, the site asks whether to keep or delete it. You can erase everything at any time, in the footer.",
      keep: "Keep",
      clear: "Delete",
      ok: "Got it",
      forget: "Forget saved data",
      infoAria: "About data saved on this device"
    }
  };

  const lang = () =>
    (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0 ? "en-US" : "pt-PT";
  const t = () => STR[lang()];

  /* ---- armazenamento ---------------------------------------------------- */
  function pageKey() {
    const last = (location.pathname.split("/").pop() || "index").replace(/\.html?$/i, "");
    return last || "index";
  }
  function readRecord() {
    try {
      const raw = localStorage.getItem(PREFIX + pageKey());
      if (!raw) return null;
      const o = JSON.parse(raw);
      return (o && typeof o === "object" && o.fields) ? o : null;
    } catch (_) { return null; }
  }
  function writeRecord(o) {
    try { localStorage.setItem(PREFIX + pageKey(), JSON.stringify(o)); } catch (_) {}
  }
  function removeRecord() {
    try { localStorage.removeItem(PREFIX + pageKey()); } catch (_) {}
  }
  function hasAnyRecord() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        if (String(localStorage.key(i)).indexOf(PREFIX) === 0) return true;
      }
    } catch (_) {}
    return false;
  }

  /* ---- campos ----------------------------------------------------------- */
  const FIELD_SEL = "textarea, input, select";

  function fieldRoot() {
    const blocks = Array.prototype.slice.call(
      document.querySelectorAll("main .lang-pt, main .lang-en"));
    if (blocks.length) {
      for (const b of blocks) {
        if (getComputedStyle(b).display !== "none") return b;
      }
      return blocks[0];
    }
    return document.querySelector("main");
  }

  function usable(el) {
    if (el.readOnly || el.disabled) return false;
    if (el.tagName === "INPUT") {
      const ty = el.type;
      if (ty === "hidden" || ty === "password" || ty === "submit" ||
          ty === "button" || ty === "reset" || ty === "file" || ty === "image") return false;
    }
    return true;
  }

  function controls() {
    const root = fieldRoot();
    if (!root) return [];
    return Array.prototype.slice.call(root.querySelectorAll(FIELD_SEL)).filter(usable);
  }

  function isText(el) {
    if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
    if (el.tagName !== "INPUT") return false;
    return /^(text|email|search|url|tel|number)$/.test(el.type);
  }
  function kindOf(el) {
    if (el.tagName === "TEXTAREA") return "ta";
    if (el.tagName === "SELECT") return "sel";
    return el.type === "checkbox" ? "cb" : el.type === "radio" ? "rd" : "tx";
  }

  /* ---- guardar / repor -------------------------------------------------- */
  let applying = false;
  let timer = null;

  function collect() {
    const list = controls();
    const fields = {};
    list.forEach(function (el, i) {
      const k = i + ":" + kindOf(el);
      if (isText(el)) {
        if (el.value.trim()) fields[k] = el.value;
      } else if (el.checked) {
        fields[k] = true;
      }
    });
    return { n: list.length, fields: fields };
  }

  function save() {
    const list = controls();
    if (!list.length) return;
    const snap = collect();
    if (!Object.keys(snap.fields).length) {
      removeRecord();
    } else {
      writeRecord({ v: 1, updated: Date.now(), n: snap.n, fields: snap.fields });
    }
    syncFooterButton();
  }

  function scheduleSave() {
    if (applying) return;
    clearTimeout(timer);
    timer = setTimeout(function () { timer = null; save(); }, SAVE_DELAY);
  }

  function restore(record) {
    if (!record || !record.fields) return false;
    const list = controls();
    if (!list.length) return false;
    if (typeof record.n === "number" && record.n !== list.length) return false;

    let changed = false;
    applying = true;
    try {
      list.forEach(function (el, i) {
        const k = i + ":" + kindOf(el);
        if (!(k in record.fields)) return;
        const v = record.fields[k];

        if (isText(el)) {
          if (typeof v === "string" && el.value !== v) {
            el.value = v;
            changed = true;
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        } else {
          const on = !!v;
          if (el.checked !== on) {
            el.checked = on;
            changed = true;
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        }
      });
    } finally { applying = false; }
    return changed;
  }

  function resetVisibleFields() {
    const list = controls();
    applying = true;
    try {
      list.forEach(function (el) {
        if (isText(el)) {
          if (el.value) {
            el.value = "";
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
          }
        } else if (el.checked) {
          el.checked = false;
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });
    } finally { applying = false; }

    document.querySelectorAll(".tq-result").forEach(function (r) {
      r.hidden = true;
      const out = r.querySelector(".tq-output");
      if (out) out.value = "";
    });
  }

  function forgetPage() {
    removeRecord();
    resetVisibleFields();
    syncFooterButton();
  }

  function forgetAll() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (_) {}
    resetVisibleFields();
    syncFooterButton();
  }

  /* ---- diálogo (genérico: 1 ou 2 botões) -------------------------------- */
  let openOverlay = null;

  function openDialog(o) {
    if (openOverlay) { openOverlay.remove(); openOverlay = null; }

    const lastFocus = document.activeElement;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay remember-overlay";

    const box = document.createElement("div");
    box.className = "modal-box remember-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");

    const h = document.createElement("h2");
    h.id = "rememberDialogTitle";
    h.textContent = o.title;
    box.setAttribute("aria-labelledby", "rememberDialogTitle");

    const p = document.createElement("p");
    p.className = "modal-hint";
    p.textContent = o.body;

    const row = document.createElement("div");
    row.className = "remember-actions";

    const onKey = function (e) { if (e.key === "Escape") hide(); };
    function hide() {
      overlay.remove();
      if (openOverlay === overlay) openOverlay = null;
      document.removeEventListener("keydown", onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    let firstBtn;
    if (o.okLabel) {
      const ok = document.createElement("button");
      ok.type = "button";
      ok.className = "cta";
      ok.textContent = o.okLabel;
      ok.addEventListener("click", hide);
      row.append(ok);
      firstBtn = ok;
    } else {
      const keep = document.createElement("button");
      keep.type = "button";
      keep.className = "cta";
      keep.textContent = o.keepLabel;
      keep.addEventListener("click", function () { hide(); if (o.onKeep) o.onKeep(); });

      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "cta ghost";
      clear.textContent = o.clearLabel;
      clear.addEventListener("click", function () { hide(); if (o.onClear) o.onClear(); });

      row.append(keep, clear);
      firstBtn = keep;
    }

    overlay.addEventListener("click", function (e) { if (e.target === overlay) hide(); });
    document.addEventListener("keydown", onKey);

    box.append(h, p, row);
    overlay.append(box);
    document.body.append(overlay);
    openOverlay = overlay;

    if (typeof trapFocus === "function") trapFocus(box);
    firstBtn.focus();
  }

  /* ---- rodapé: (i) sempre visível + "esquecer" quando há dados ---------- */
  function ensureBar() {
    let bar = document.getElementById("rememberBar");
    if (!bar) {
      const footer = document.querySelector("footer");
      if (!footer) return null;

      bar = document.createElement("div");
      bar.id = "rememberBar";
      bar.className = "remember-bar";

      const info = document.createElement("button");
      info.type = "button";
      info.id = "rememberInfo";
      info.className = "remember-info";
      info.textContent = "i";
      info.addEventListener("click", function () {
        const s = t();
        openDialog({ title: s.infoTitle, body: s.infoBody, okLabel: s.ok });
      });

      const clear = document.createElement("button");
      clear.type = "button";
      clear.id = "rememberClear";
      clear.className = "remember-clear";
      clear.hidden = true;
      clear.addEventListener("click", function () {
        const s = t();
        openDialog({
          title: s.clearTitle,
          body: s.clearBody,
          keepLabel: s.keep,
          clearLabel: s.clear,
          onClear: forgetAll
        });
      });

      bar.append(info, clear);
      footer.append(bar);
    }

    const s = t();
    const info = document.getElementById("rememberInfo");
    const clear = document.getElementById("rememberClear");
    if (info) {
      info.setAttribute("aria-label", s.infoAria);
      info.title = s.infoAria;
    }
    if (clear) {
      clear.textContent = s.forget;
      clear.hidden = !hasAnyRecord();
    }
    return bar;
  }

  function syncFooterButton() { ensureBar(); }

  /* ---- arranque --------------------------------------------------------- */
  function boot() {
    const record = readRecord();

    if (record) restore(record);

    if (record && record.updated && (Date.now() - record.updated) >= ASK_AFTER) {
      const s = t();
      openDialog({
        title: s.staleTitle,
        body: s.staleBody,
        keepLabel: s.keep,
        clearLabel: s.clear,
        onKeep: function () {
          const r = readRecord();
          if (r) { r.updated = Date.now(); writeRecord(r); }
        },
        onClear: forgetPage
      });
    }

    syncFooterButton();

    document.addEventListener("input", function (e) {
      if (e.target && e.target.nodeType === 1 && e.target.closest &&
          e.target.closest("main")) scheduleSave();
    });
    document.addEventListener("change", function (e) {
      if (e.target && e.target.nodeType === 1 && e.target.closest &&
          e.target.closest("main")) scheduleSave();
    });

    const main = document.querySelector("main");
    if (main) {
      let t2 = null;
      new MutationObserver(function () {
        clearTimeout(t2);
        t2 = setTimeout(function () {
          if (timer || applying) return;
          const r = readRecord();
          if (r) restore(r);
          syncFooterButton();
        }, 80);
      }).observe(main, { childList: true, subtree: true });
    }

    new MutationObserver(function () { syncFooterButton(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/* ================================================================
   why_signal.html — Signal vs WhatsApp, por pontos.
   Renderiza o conteúdo bilingue dentro de <main id="main"> e
   reage à mudança de idioma (atributo lang) feita por app.js.
   ================================================================ */
(function () {
  "use strict";

  const DATA = {
    en: {
      title: "Signal vs WhatsApp — privacy and security, scored",
      kicker: "ethics.click · analysis",
      metaDesc: "Scored, point-by-point privacy and security comparison of Signal and WhatsApp: metadata, collection, identity, legal exposure, AI training, verification and defaults.",
      lede: "Content encryption is essentially equivalent: WhatsApp licensed the Signal Protocol. The difference is collection, metadata, defaults, verifiability, AI and incentive — which is what the scores below measure.",
      thesis: "<strong>The short version:</strong> Signal designs collection out. WhatsApp's data flows follow a Meta-wide advertising, AI and personalisation model that its own privacy policy documents openly.",
      scoreTitle: "Scoreboard",
      scoreSig: "Signal", scoreWa: "WhatsApp",
      subSig: (n, t) => n + " of " + t + " points",
      subWa:  (n, t) => n + " of " + t + " points",
      statItems: (wins, ties, loses, t) => [
        "<b>" + t + "</b> points assessed",
        "<b>" + wins + "</b> favour Signal",
        "<b>" + ties + "</b> tie",
        "<b>" + loses + "</b> favour WhatsApp"
      ],
      radarTitle: "Where the gap comes from",
      radarLede: "Average score per category, 0–100. The two profiles overlap only on content encryption.",
      radarSigLabel: "Signal", radarWaLabel: "WhatsApp",
      figTitle: "Where the gap comes from",
      figLede: "The same category averages as a radar chart, 0–100. The two profiles overlap only on content encryption.",
      figCat: "Category",
      figDesc: "Radar chart comparing Signal and WhatsApp privacy scores across eight categories",
      tableTitle: "The checklist",
      caption: "Seventeen points where Signal leads, one tie, no WhatsApp advantage.",
      thSignal: "Signal", thWhatsApp: "WhatsApp", thWhy: "Why it matters",
      markLegend: [["ok", "7–10", "strong"], ["mid", "4–6", "partial"], ["bad", "0–3", "weak"]],
      tieLabel: "draw",
      rows: [
        ["Address book", 10, "No upload, no retention. Contacts are matched with privacy-preserving hashes and nothing is stored server-side.", 2, "Your address book is uploaded to its servers — including numbers of people who never installed WhatsApp.", "Your social graph is the most sensitive dataset you hold; it maps people who never consented."],
        ["Identity", 9, "Usernames supported; your phone number can be hidden.", 3, "A phone number is mandatory and visible to contacts.", "A phone number is a real-world identifier tied to SIM registration, billing and carrier records."],
        ["Unique identifier", 10, "No advertising ID, no cross-product identifier.", 2, "Device identifiers plus identifiers that link your device across Meta products.", "Cross-product linking is what turns separate data points into a profile."],
        ["Device telemetry", 10, "Does not collect device or connection telemetry.", 2, "Per its own policy: hardware model, OS, battery level, signal strength, browser, mobile network, ISP, language, time zone, IP address, device operations information, activity time, frequency and duration.", "Logging battery level and signal strength serves no messaging purpose."],
        ["Location", 10, "No IP-based location profiling.", 3, "Estimates general location from IP address and area code even if you never grant location.", "Location traces reconstruct home, work and daily routine."],
        ["Presence", 9, "Online status off by default; read receipts optional.", 4, "Online and last-seen are visible and can be recorded.", "Second-by-second presence data is behavioural data, not just technical."],
        ["Who talks to whom", 10, "Sealed Sender hides the sender from Signal's own servers by default; no delivery logs.", 4, "Delivery requires the server to see sender and recipient. WhatsApp says it keeps no logs, but can start collecting them for a flagged account on a legal order.", "Metadata proves relationships; content encryption does not hide it."],
        ["Group membership", 9, "Group state and member list are encrypted end to end — the server cannot enumerate members.", 4, "The server knows group membership and who the admins are.", "Membership lists are sensitive when people organise, protest or unionise."],
        ["Backups", 9, "Encrypted cloud backup with a 64-digit key only you hold.", 3, "Unencrypted in iCloud or Google Drive unless you set a separate end-to-end passphrase.", "The backup is usually the weakest link in the whole chain."],
        ["Media and attachments", 9, "Encrypted end to end, metadata included.", 5, "Encrypted in transit; media stored on Meta infrastructure.", "Storage-side systems still see names, sizes and timestamps."],
        ["Legal exposure", 10, "Almost nothing held to hand over. Registration lock and number-change alerts warn you of takeover attempts.", 3, "A subpoena can yield IP address, device type, last seen, group information and contact list.", "Designing collection out is stronger than promising discretion."],
        ["Defaults", 9, "Disappearing messages, screen lock, number-change alerts, no cloud dependency.", 4, "Most protections are opt-in or partial.", "Defaults decide what the vast majority of users actually get."],
        ["Code transparency", 10, "Fully open source, reproducible builds, independent audits of protocol and apps.", 2, "The client is closed; only the protocol specification and library are public.", "You cannot verify what a closed client does with sensor APIs; you can verify Signal's."],
        ["Third-party code", 10, "No advertising or analytics SDKs in the client.", 2, "Meta SDKs, telemetry, payments and business-tooling surfaces.", "Every SDK is a separate route for data to leave the device."],
        ["Dependencies", 9, "Runs without Google Play Services; username registration needs no phone number.", 4, "Depends on Google Play Services or APNs; phone number required.", "Fewer dependencies means fewer parties that must be trusted."],
        ["Governance", 10, "Non-profit foundation, no advertising revenue.", 2, "Subsidiary of an advertising-funded company; the policy explicitly allows sharing with other Meta companies.", "A business model predicts future policy better than a promise does."],
        ["Content encryption", 10, "Signal Protocol — open specification, audited, reproduced builds.", 10, "Also the Signal Protocol, licensed. Cipher strength is equivalent.", "A draw here is the point: the gap is not the cipher, it is everything around it."],
        ["AI and model training", 10, "No AI assistant, no training on your messages or media. Nothing you send is used to build or improve a model.", 2, "Meta AI sits in the chat list and cannot be fully removed. Meta's AI terms cover what you send to it and public content, and its image tools upload the photo you edit. Meta says ordinary WhatsApp chats are not used for training.", "AI adds a second use for the same data: what you sent to one person can become training material. The surfaces that do this ship on by default and cannot be switched off."]
      ],
      cats: [
        { name: "Collection",      idx: [0, 2, 3, 4, 5, 9] },
        { name: "Identity",        idx: [1] },
        { name: "Metadata",        idx: [6, 7] },
        { name: "Legal & backups", idx: [8, 10] },
        { name: "Defaults",        idx: [11, 15] },
        { name: "Verification",    idx: [12, 13, 14] },
        { name: "Content",         idx: [16] },
        { name: "AI & training",   idx: [17] }
      ],
      cavTitle: "The sensor claim: what is verified and what is not",
      cavLede: "This is where the argument is strongest — and where it is easiest to overstate.",
      caveat: [
        { tag: "Confirmed", cls: "ok", h: "WhatsApp's own privacy policy", p: "The list of device and connection data — battery level, signal strength, hardware model, OS, IP address, network, activity timing — is WhatsApp's own wording. The same policy allows sharing with other Meta companies." },
        { tag: "Reported", cls: "warn", h: "Permissions in the manifest", p: "A developer audit reports activity-recognition and call-log permissions in WhatsApp's Android manifest. That source is secondary, so check it on your own device below." },
        { tag: "Capability", cls: "warn", h: "Zero-permission sensors on any Android phone", p: "Accelerometer, gyroscope, magnetometer and barometer can be read with no permission prompt and no notification. Research (TapLogger; SENSORID, IEEE S&P 2019; ARMOUR, 2025) shows such data can infer keystrokes, speech, identity and location. That is a capability, not evidence that a specific app does it." },
        { tag: "Unresolvable", cls: "unknown", h: "Why the gap cannot be settled by argument", p: "Whether WhatsApp reads motion sensors cannot be checked from outside, because the client is closed source. Motion sensors need no permission at all, so no messenger can be trusted to abstain on the basis of prompts — only code you can read, or the absence of a reason to collect." }
      ],
      cavClose: "<strong>The part that needs no trust:</strong> the address-book upload, Meta-company sharing and Meta AI terms are written into WhatsApp's own policies. That is a fact about policy, not a speculation about sensors.",
      reasonsTitle: "Top reasons to avoid Meta products such as WhatsApp",
      reasonsLede: "The recurring arguments for choosing something else, stated as plainly as possible.",
      reasons: [
        ["Extensive data collection", "Meta may collect information about your account, device, usage, contacts, and interactions. What's collected varies by product, settings, and location."],
        ["Metadata remains visible", "WhatsApp messages are end-to-end encrypted by default in personal chats, but details such as who you contact and when you communicate may still be processed. Encryption doesn't hide all activity."],
        ["Data sharing across Meta services", "Some information may be used across Meta products or shared with service providers, depending on the service, settings, and applicable law."],
        ["Business chats and backups need care", "End-to-end encryption protections can differ for business interactions, and cloud backups may require separate encryption settings."],
        ["Limited control over the platform", "Meta sets the rules, features, and account policies. Changes can affect how a service works or what data it processes."],
        ["Centralized ownership", "Using several Meta products concentrates more of your social activity within one company's ecosystem."],
        ["Engagement-focused design", "Features such as notifications, feeds, and recommendations can encourage frequent use and make it harder to limit screen time."],
        ["Scams, misinformation, and abuse", "Large messaging and social platforms can be used for fraud, harassment, and misleading content; moderation and enforcement may not catch everything."],
        ["Record of fines and reversed promises", "Regulators have repeatedly ruled Meta's practices unlawful: a €1.2 billion GDPR fine, a $5 billion FTC settlement and a $100 million SEC order. Some are under appeal, but the pattern spans more than a decade."]
      ],
      reasonsNote: "These are reasons someone might choose alternatives — not proof that every Meta product or feature is unsafe. For a practical switch, compare alternatives' encryption, metadata practices, backup settings, and contact-network effects.",
      srcSummary: "Sources and method",
      footNote: "Sources: WhatsApp Privacy Policy; Meta AI Terms and 'AI at Meta' privacy policy; Google Play data-safety disclosures; academic sensor-privacy research (TapLogger, SENSORID, ARMOUR); Irish Data Protection Commission fines register; FTC settlement records (2019); SEC administrative order (2019).",
      footMethod: "Method: scores 0–10 are editorial assessments of documented behaviour on each axis, weighted equally — not measurements. Verify on Android: <code>adb shell dumpsys package com.whatsapp | grep -i permission</code>"
    },

    pt: {
      title: "Signal vs WhatsApp — privacidade e segurança, com pontuação",
      kicker: "ethics.click · análise",
      metaDesc: "Comparação pontuada, ponto por ponto, de privacidade e segurança entre Signal e WhatsApp: metadados, recolha, identidade, exposição legal, treino de IA, verificação e predefinições.",
      lede: "A cifra do conteúdo é praticamente equivalente: o WhatsApp licenciou o Protocolo Signal. A diferença está na recolha, nos metadados, nos valores por defeito, na verificabilidade, na IA e no incentivo — é isso que as pontuações medem.",
      thesis: "<strong>Em resumo:</strong> o Signal concebe o produto para não recolher. Os fluxos de dados do WhatsApp seguem um modelo de publicidade, IA e personalização da Meta que a própria política de privacidade documenta abertamente.",
      scoreTitle: "Placar",
      scoreSig: "Signal", scoreWa: "WhatsApp",
      subSig: (n, t) => n + " de " + t + " pontos",
      subWa:  (n, t) => n + " de " + t + " pontos",
      statItems: (wins, ties, loses, t) => [
        "<b>" + t + "</b> pontos avaliados",
        "<b>" + wins + "</b> favorecem o Signal",
        "<b>" + ties + "</b> empate",
        "<b>" + loses + "</b> favorecem o WhatsApp"
      ],
      radarTitle: "De onde vem a diferença",
      radarLede: "Pontuação média por categoria, 0–100. Os dois perfis só se cruzam na cifra do conteúdo.",
      radarSigLabel: "Signal", radarWaLabel: "WhatsApp",
      figTitle: "De onde vem a diferença",
      figLede: "As mesmas médias por categoria em gráfico radar, 0–100. Os dois perfis só se cruzam na cifra do conteúdo.",
      figCat: "Categoria",
      figDesc: "Gráfico radar que compara as pontuações de privacidade do Signal e do WhatsApp em oito categorias",
      tableTitle: "A lista de verificação",
      caption: "Dezassete pontos em que o Signal lidera, um empate, nenhuma vantagem do WhatsApp.",
      thSignal: "Signal", thWhatsApp: "WhatsApp", thWhy: "Porque importa",
      markLegend: [["ok", "7–10", "forte"], ["mid", "4–6", "parcial"], ["bad", "0–3", "fraco"]],
      tieLabel: "empate",
      rows: [
        ["Lista de contactos", 10, "Não envia nem retém nada. Os contactos são comparados com hashes que preservam a privacidade e nada fica guardado no servidor.", 2, "A sua lista de contactos é enviada para os servidores — incluindo números de pessoas que nunca instalaram o WhatsApp.", "A sua rede de contactos é o dado mais sensível que tem; mapeia pessoas que nunca deram consentimento."],
        ["Identidade", 9, "Suporta nomes de utilizador; o número de telefone pode ficar oculto.", 3, "O número de telefone é obrigatório e visível para os contactos.", "O número é um identificador do mundo real, ligado ao registo do SIM, à faturação e aos registos da operadora."],
        ["Identificador único", 10, "Sem ID publicitário, sem identificador entre produtos.", 2, "Identificadores do dispositivo e identificadores que ligam o dispositivo a vários produtos da Meta.", "A ligação entre produtos é o que transforma dados soltos num perfil."],
        ["Telemetria do dispositivo", 10, "Não recolhe telemetria de dispositivo nem de ligação.", 2, "Segundo a própria política: modelo de hardware, sistema operativo, nível de bateria, intensidade do sinal, navegador, rede móvel, ISP, idioma, fuso horário, endereço IP, informação sobre operações do dispositivo, tempo, frequência e duração da atividade.", "Registar o nível da bateria e a intensidade do sinal não serve nenhuma finalidade de mensagens."],
        ["Localização", 10, "Sem perfilização de localização por IP.", 3, "Estima a localização geral pelo endereço IP e pelo indicativo de área, mesmo sem nunca conceder localização.", "Os rastos de localização reconstroem casa, trabalho e rotinas."],
        ["Presença", 9, "Estado online desligado por defeito; confirmações de leitura opcionais.", 4, "O estado online e o último acesso são visíveis e podem ser registados.", "Dados de presença minuto a minuto são dados comportamentais, não apenas técnicos."],
        ["Quem fala com quem", 10, "O Sealed Sender oculta o remetente dos próprios servidores do Signal por defeito; sem registos de entrega.", 4, "A entrega obriga o servidor a ver remetente e destinatário. O WhatsApp diz que não guarda registos, mas pode começar a recolhê-los para uma conta sinalizada por ordem judicial.", "Os metadados provam relações; a cifra do conteúdo não as esconde."],
        ["Membros de grupos", 9, "O estado do grupo e a lista de membros são cifrados ponto a ponto — o servidor não consegue enumerar membros.", 4, "O servidor conhece a composição do grupo e quem são os administradores.", "Listas de membros são sensíveis quando as pessoas se organizam, protestam ou sindicalizam."],
        ["Cópias de segurança", 9, "Cópia cifrada na nuvem com uma chave de 64 dígitos que só você tem.", 3, "Sem cifra no iCloud ou no Google Drive, a menos que defina uma frase-passe separada ponto a ponto.", "A cópia de segurança é normalmente o elo mais fraco de toda a cadeia."],
        ["Media e anexos", 9, "Cifrados ponto a ponto, incluindo metadados.", 5, "Cifrados em trânsito; os ficheiros ficam armazenados em infraestrutura da Meta.", "Os sistemas de armazenamento continuam a ver nomes, tamanhos e datas."],
        ["Exposição legal", 10, "Quase nada guardado para entregar. O bloqueio de registo e os alertas de mudança de número avisam-no de tentativas de tomada de conta.", 3, "Um mandado pode obter endereço IP, tipo de dispositivo, último acesso, informação de grupos e lista de contactos.", "Não recolher é mais forte do que prometer discrição."],
        ["Valores por defeito", 9, "Mensagens temporárias, bloqueio de ecrã, alertas de mudança de número, sem dependência da nuvem.", 4, "A maioria das proteções é opcional ou parcial.", "Os valores por defeito decidem o que a esmagadora maioria dos utilizadores realmente tem."],
        ["Transparência do código", 10, "Código totalmente aberto, builds reprodutíveis, auditorias independentes ao protocolo e às aplicações.", 2, "O cliente é fechado; apenas a especificação e a biblioteca do protocolo são públicas.", "Não pode verificar o que um cliente fechado faz com as APIs dos sensores; pode verificar o do Signal."],
        ["Código de terceiros", 10, "Sem SDK de publicidade ou de análise no cliente.", 2, "SDK da Meta, telemetria, pagamentos e ferramentas para empresas.", "Cada SDK é uma via separada para os dados saírem do dispositivo."],
        ["Dependências", 9, "Funciona sem os Serviços Google Play; o registo por nome de utilizador dispensa número de telefone.", 4, "Depende dos Serviços Google Play ou do APNs; número de telefone obrigatório.", "Menos dependências significa menos partes em que é preciso confiar."],
        ["Governação", 10, "Fundação sem fins lucrativos, sem receita publicitária.", 2, "Subsidiária de uma empresa financiada por publicidade; a política permite explicitamente a partilha com outras empresas da Meta.", "Um modelo de negócio prevê a política futura melhor do que uma promessa."],
        ["Cifra do conteúdo", 10, "Protocolo Signal — especificação aberta, auditada, builds reprodutíveis.", 10, "Também o Protocolo Signal, licenciado. A força da cifra é equivalente.", "O empate é o ponto: a diferença não está na cifra, mas em tudo à volta dela."],
        ["IA e treino de modelos", 10, "Sem assistente de IA e sem treino com as suas mensagens ou media. Nada do que envia é usado para criar ou melhorar um modelo.", 2, "O Meta AI está na lista de conversas e não pode ser totalmente removido. Os termos de IA da Meta cobrem o que lhe envia e conteúdo público, e as ferramentas de imagem enviam a fotografia que edita. A Meta afirma que as conversas normais do WhatsApp não são usadas para treino.", "A IA acrescenta uma segunda finalidade aos mesmos dados: o que enviou a uma pessoa pode tornar-se material de treino. As funcionalidades que o fazem vêm ativas por defeito e não podem ser desligadas."]
      ],
      cats: [
        { name: "Recolha",        idx: [0, 2, 3, 4, 5, 9] },
        { name: "Identidade",     idx: [1] },
        { name: "Metadados",      idx: [6, 7] },
        { name: "Legal e cópias", idx: [8, 10] },
        { name: "Predefinições",  idx: [11, 15] },
        { name: "Verificação",    idx: [12, 13, 14] },
        { name: "Conteúdo",       idx: [16] },
        { name: "IA e treino",    idx: [17] }
      ],
      cavTitle: "A questão dos sensores: o que está verificado e o que não está",
      cavLede: "É aqui que o argumento é mais forte — e também onde é mais fácil exagerar.",
      caveat: [
        { tag: "Confirmado", cls: "ok", h: "A própria política de privacidade do WhatsApp", p: "A lista de dados de dispositivo e ligação — nível de bateria, intensidade do sinal, modelo de hardware, sistema operativo, endereço IP, rede, horários de atividade — é texto do próprio WhatsApp. A mesma política permite a partilha com outras empresas da Meta." },
        { tag: "Noticiado", cls: "warn", h: "Permissões no manifesto", p: "Uma auditoria de programador refere permissões de reconhecimento de atividade e de registo de chamadas no manifesto Android do WhatsApp. Essa fonte é secundária, por isso verifique no seu próprio dispositivo." },
        { tag: "Capacidade", cls: "warn", h: "Sensores sem permissão em qualquer Android", p: "Acelerómetro, giroscópio, magnetómetro e barómetro podem ser lidos sem pedido de permissão e sem notificação. Investigação académica (TapLogger; SENSORID, IEEE S&P 2019; ARMOUR, 2025) mostra que esses dados permitem inferir teclas, fala, identidade e localização. Isso é uma capacidade, não prova de que uma aplicação concreta o faça." },
        { tag: "Indeterminável", cls: "unknown", h: "Porque esta diferença não se resolve com argumentos", p: "Se o WhatsApp lê sensores de movimento não pode ser verificado de fora, porque o cliente é de código fechado. Os sensores de movimento não exigem permissão, por isso nenhuma aplicação de mensagens pode ser considerada confiável com base em pedidos de permissão — apenas código que pode ler, ou a ausência de motivo para recolher." }
      ],
      cavClose: "<strong>A parte que não exige confiança:</strong> o envio da lista de contactos, a partilha com empresas da Meta e os termos do Meta AI estão escritos nas próprias políticas do WhatsApp. É um facto sobre a política, não uma especulação sobre sensores.",
      reasonsTitle: "Principais razões para evitar produtos da Meta como o WhatsApp",
      reasonsLede: "Os argumentos recorrentes para escolher outra alternativa, ditos com a maior clareza possível.",
      reasons: [
        ["Recolha extensa de dados", "A Meta pode recolher informação sobre a sua conta, dispositivo, utilização, contactos e interações. O que é recolhido varia consoante o produto, as definições e a localização."],
        ["Os metadados continuam visíveis", "As mensagens do WhatsApp são cifradas ponto a ponto por defeito nas conversas pessoais, mas detalhes como quem contacta e quando comunica podem continuar a ser tratados. A cifra não esconde toda a atividade."],
        ["Partilha de dados entre serviços da Meta", "Alguma informação pode ser usada entre produtos da Meta ou partilhada com prestadores de serviços, consoante o serviço, as definições e a lei aplicável."],
        ["Conversas comerciais e cópias de segurança exigem cuidado", "As proteções de cifra ponto a ponto podem diferir nas interações comerciais, e as cópias na nuvem podem exigir definições de cifra separadas."],
        ["Controlo limitado sobre a plataforma", "A Meta define as regras, as funcionalidades e as políticas da conta. Alterações podem afetar o funcionamento do serviço ou os dados que trata."],
        ["Propriedade centralizada", "Usar vários produtos da Meta concentra mais da sua atividade social no ecossistema de uma só empresa."],
        ["Design focado no envolvimento", "Funcionalidades como notificações, feeds e recomendações podem incentivar o uso frequente e dificultar a limitação do tempo de ecrã."],
        ["Fraudes, desinformação e abuso", "Grandes plataformas de mensagens e redes sociais podem ser usadas para fraude, assédio e conteúdo enganoso; a moderação e a aplicação das regras podem não detetar tudo."],
        ["Histórico de coimas e promessas incumpridas", "Os reguladores já consideraram ilegais, por várias vezes, práticas da Meta: 1,2 mil milhões de euros de coima ao abrigo do RGPD, um acordo de 5 mil milhões com a FTC e 100 milhões com a SEC. Algumas decisões estão em recurso, mas o padrão vem de há mais de uma década."]
      ],
      reasonsNote: "Estes são motivos para alguém escolher alternativas — não prova de que qualquer produto ou funcionalidade da Meta seja inseguro. Para uma mudança prática, compare a cifra, as práticas de metadados, as definições de cópia de segurança e os efeitos na rede de contactos das alternativas.",
      srcSummary: "Fontes e método",
      footNote: "Fontes: Política de Privacidade do WhatsApp; Termos do Meta AI e política de privacidade «AI at Meta»; declarações de segurança de dados da Google Play; investigação académica sobre privacidade de sensores (TapLogger, SENSORID, ARMOUR); registo de coimas da Comissão de Proteção de Dados da Irlanda; registos de acordos da FTC (2019); ordem administrativa da SEC (2019).",
      footMethod: "Método: as pontuações 0–10 são apreciações editoriais do comportamento documentado em cada eixo, com igual peso — não são medições. Verifique em Android: <code>adb shell dumpsys package com.whatsapp | grep -i permission</code>"
    }
  };

  /* ---------------------------------------------------------------- utils */
  function getLang() {
    const l = (document.documentElement.lang || "").toLowerCase();
    return l.indexOf("pt") === 0 ? "pt-PT" : "en-US";
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function markClass(score) { return score >= 7 ? "ok" : score >= 4 ? "mid" : "bad"; }
  function markGlyph(score) { return score >= 7 ? "✓" : score >= 4 ? "~" : "✗"; }

  function categoryScores(d) {
    return d.cats.map(function (c) {
      const s = c.idx.reduce(function (a, i) { return a + d.rows[i][1]; }, 0) / c.idx.length * 10;
      const w = c.idx.reduce(function (a, i) { return a + d.rows[i][3]; }, 0) / c.idx.length * 10;
      return { label: c.name, s: Math.round(s), w: Math.round(w) };
    });
  }

  /* -------------------------------------------------------------- gráficos */
  function catRow(c) {
    return '<div class="ws-cat">' +
      '<div class="ws-cat-name">' + esc(c.label) + '</div>' +
      '<div class="ws-cat-bars">' +
        '<div class="ws-cat-bar"><span class="val">' + c.s + '%</span>' +
          '<progress class="ws-bar" max="100" value="' + c.s + '"></progress></div>' +
        '<div class="ws-cat-bar wa"><span class="val">' + c.w + '%</span>' +
          '<progress class="ws-bar wa" max="100" value="' + c.w + '"></progress></div>' +
      '</div>' +
    '</div>';
  }

  function buildRadar(cats, d) {
    const R = 200, n = cats.length;
    const pt = function (i, val) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n;
      const r = val / 100 * R;
      return [Math.sin(a) * r, -Math.cos(a) * r];
    };
    const ring = function (v) {
      return cats.map(function (_, i) { return pt(i, v).map(function (c) { return c.toFixed(1); }).join(","); }).join(" ");
    };
    const poly = function (key) {
      return cats.map(function (c, i) { return pt(i, c[key]).map(function (v) { return v.toFixed(1); }).join(","); }).join(" ");
    };

    const rings = [25, 50, 75, 100].map(function (v) {
      return '<polygon points="' + ring(v) + '"/>';
    }).join("");

    const spokes = cats.map(function (_, i) {
      const p = pt(i, 100);
      return '<line x1="0" y1="0" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>';
    }).join("");

    const labels = cats.map(function (c, i) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n;
      const lx = Math.sin(a) * 248, ly = -Math.cos(a) * 248;
      const anchor = Math.sin(a) > 0.25 ? "start" : Math.sin(a) < -0.25 ? "end" : "middle";
      return '<text x="' + lx.toFixed(1) + '" y="' + (ly + 5).toFixed(1) + '" text-anchor="' + anchor + '">' +
        esc(c.label) + '</text>';
    }).join("");

    const svg =
      '<g fill="none" stroke="var(--border)" stroke-width="1">' + rings + spokes + '</g>' +
      '<polygon points="' + poly("w") + '" fill="var(--ws-wa)" fill-opacity="0.18" stroke="var(--ws-wa)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<polygon points="' + poly("s") + '" fill="var(--accent)" fill-opacity="0.18" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<g font-size="15" fill="var(--muted)">' + labels + '</g>';

    const legend =
      '<div class="ws-rhead"><span>' + esc(d.figCat) + '</span>' +
        '<span class="ws-rs">' + esc(d.radarSigLabel) + '</span>' +
        '<span class="ws-rw">' + esc(d.radarWaLabel) + '</span></div>' +
      cats.map(function (c) {
        return '<div class="ws-rrow"><span>' + esc(c.label) + '</span>' +
          '<span class="ws-rs">' + c.s + '%</span>' +
          '<span class="ws-rw">' + c.w + '%</span></div>';
      }).join("");

    return { svg: svg, legend: legend };
  }

  function scoreCard(cls, name, pct, sub) {
    return '<article class="card ws-score ' + cls + '">' +
      '<header class="ws-score-head">' +
        '<span class="ws-dot" aria-hidden="true"></span>' +
        '<span class="ws-name">' + esc(name) + '</span>' +
      '</header>' +
      '<div class="ws-main">' +
        '<span class="ws-pct">' + pct + '%</span>' +
        '<span class="ws-sub">' + esc(sub) + '</span>' +
      '</div>' +
      '<progress class="ws-bar" max="100" value="' + pct + '">' + pct + '%</progress>' +
    '</article>';
  }

  /* ------------------------------------------------------------- checklist */
  function ckSide(cls, label, score, text) {
    return '<div class="ws-side ' + cls + '">' +
      '<div class="ws-side-head">' +
        '<span class="ws-dot" aria-hidden="true"></span>' +
        '<span class="ws-app">' + esc(label) + '</span>' +
        '<span class="ws-scorenum">' +
          '<span class="ws-mark ' + markClass(score) + '" aria-hidden="true">' + markGlyph(score) + '</span>' +
          score +
        '</span>' +
      '</div>' +
      '<progress class="ws-bar thin ' + markClass(score) + '" max="10" value="' + score + '"></progress>' +
      '<p class="ws-text">' + esc(text) + '</p>' +
    '</div>';
  }

  function buildChecklist(d) {
    return d.rows.map(function (r, i) {
      const tie = r[1] === r[3] ? '<span class="ws-tie">' + esc(d.tieLabel) + '</span>' : "";
      return '<article class="ws-item">' +
        '<header class="ws-item-head">' +
          '<span class="ws-num">' + String(i + 1).padStart(2, "0") + '</span>' +
          '<h3 class="ws-point">' + esc(r[0]) + '</h3>' + tie +
        '</header>' +
        '<div class="ws-cmp">' +
          ckSide("sig", d.thSignal, r[1], r[2]) +
          ckSide("wa",  d.thWhatsApp, r[3], r[4]) +
        '</div>' +
        '<div class="ws-why">' +
          '<span class="ws-why-label">' + esc(d.thWhy) + '</span>' +
          '<p>' + esc(r[5]) + '</p>' +
        '</div>' +
      '</article>';
    }).join("");
  }

  /* --------------------------------------------------------------- página */
  function pageHTML(d) {
    const cats = categoryScores(d);
    const total = d.rows.length * 10;
    const sSum = d.rows.reduce(function (a, r) { return a + r[1]; }, 0);
    const wSum = d.rows.reduce(function (a, r) { return a + r[3]; }, 0);
    const sPct = Math.round(sSum / total * 100);
    const wPct = Math.round(wSum / total * 100);
    const wins  = d.rows.filter(function (r) { return r[1] > r[3]; }).length;
    const ties  = d.rows.filter(function (r) { return r[1] === r[3]; }).length;
    const loses = d.rows.filter(function (r) { return r[1] < r[3]; }).length;
    const radar = buildRadar(cats, d);

    const markLegend = d.markLegend.map(function (m) {
      const g = m[0] === "ok" ? "✓" : m[0] === "mid" ? "~" : "✗";
      return '<span><span class="ws-mark ' + m[0] + '" aria-hidden="true">' + g + '</span>' +
        m[1] + ' — ' + m[2] + '</span>';
    }).join("");

    return (
      /* herói */
      '<header class="hero">' +
        '<p class="post-kicker">' + esc(d.kicker) + '</p>' +
        '<h1>' + esc(d.title) + '</h1>' +
        '<p>' + esc(d.lede) + '</p>' +
      '</header>' +

      '<div class="card ws-thesis"><p>' + d.thesis + '</p></div>' +

      /* radar */
      '<section class="ws-sec" aria-labelledby="wsFigTitle">' +
        '<h2 class="ws-h2" id="wsFigTitle">' + esc(d.figTitle) + '</h2>' +
        '<p class="ws-lede">' + esc(d.figLede) + '</p>' +
        '<figure class="ws-radar">' +
          '<svg viewBox="-380 -290 760 580" role="img" aria-label="' + esc(d.figDesc) + '">' +
            radar.svg +
          '</svg>' +
          '<figcaption class="ws-rleg">' + radar.legend + '</figcaption>' +
        '</figure>' +
      '</section>' +

      /* placar */
      '<section class="ws-sec" aria-labelledby="wsScoreTitle">' +
        '<h2 class="ws-h2" id="wsScoreTitle">' + esc(d.scoreTitle) + '</h2>' +
        '<div class="ws-scores">' +
          scoreCard("",   d.scoreSig, sPct, d.subSig(sSum, total)) +
          scoreCard("wa", d.scoreWa,  wPct, d.subWa(wSum, total)) +
        '</div>' +
        '<div class="ws-stats">' +
          d.statItems(wins, ties, loses, d.rows.length)
            .map(function (t) { return '<div class="ws-stat">' + t + '</div>'; }).join("") +
        '</div>' +
      '</section>' +

      /* categorias */
      '<section class="ws-sec" aria-labelledby="wsRadarTitle">' +
        '<h2 class="ws-h2" id="wsRadarTitle">' + esc(d.radarTitle) + '</h2>' +
        '<p class="ws-lede">' + esc(d.radarLede) + '</p>' +
        '<div class="ws-chart">' +
          '<div class="ws-chart-leg">' +
            '<span class="lg"><span class="ws-dot" aria-hidden="true"></span>' + esc(d.radarSigLabel) + '</span>' +
            '<span class="lg"><span class="ws-dot wa" aria-hidden="true"></span>' + esc(d.radarWaLabel) + '</span>' +
          '</div>' +
          cats.map(catRow).join("") +
        '</div>' +
      '</section>' +

      /* lista de verificação */
      '<section class="ws-sec" aria-labelledby="wsTableTitle">' +
        '<h2 class="ws-h2" id="wsTableTitle">' + esc(d.tableTitle) + '</h2>' +
        '<p class="ws-lede">' + esc(d.caption) + '</p>' +
        '<div class="ws-list">' + buildChecklist(d) + '</div>' +
        '<div class="ws-legend">' + markLegend + '</div>' +
      '</section>' +

      /* ressalva */
      '<section class="ws-sec" aria-labelledby="wsCavTitle">' +
        '<h2 class="ws-h2" id="wsCavTitle">' + esc(d.cavTitle) + '</h2>' +
        '<p class="ws-lede">' + esc(d.cavLede) + '</p>' +
        '<div class="ws-caveats">' +
          d.caveat.map(function (c) {
            return '<div class="card">' +
              '<span class="ws-tag ' + c.cls + '">' + esc(c.tag) + '</span>' +
              '<h3>' + esc(c.h) + '</h3>' +
              '<p>' + esc(c.p) + '</p>' +
            '</div>';
          }).join("") +
        '</div>' +
        '<div class="card ws-thesis"><p>' + d.cavClose + '</p></div>' +
      '</section>' +

      /* porquê evitar a Meta */
      '<section class="ws-sec" aria-labelledby="wsReasonsTitle">' +
        '<h2 class="ws-h2" id="wsReasonsTitle">' + esc(d.reasonsTitle) + '</h2>' +
        '<p class="ws-lede">' + esc(d.reasonsLede) + '</p>' +
        '<div class="ws-reasons">' +
          d.reasons.map(function (r, i) {
            return '<article class="ws-reason">' +
              '<span class="ws-rnum" aria-hidden="true">' + String(i + 1).padStart(2, "0") + '</span>' +
              '<div class="ws-rbody"><h3>' + esc(r[0]) + '</h3><p>' + esc(r[1]) + '</p></div>' +
            '</article>';
          }).join("") +
        '</div>' +
        '<div class="ws-rnote">' + esc(d.reasonsNote) + '</div>' +
      '</section>' +

      /* fontes e método */
      '<details class="ws-src">' +
        '<summary>' + esc(d.srcSummary) + '</summary>' +
        '<div class="ws-src-body"><p>' + d.footNote + '</p><p>' + d.footMethod + '</p></div>' +
      '</details>'
    );
  }

  function build(lang) {
    /* só age na página why_signal — nunca no <main> de outras páginas */
    if (!document.body || document.body.getAttribute("data-page") !== "why-signal") return;

    const host = document.getElementById("main");
    if (!host) return;
    const d = DATA[lang === "pt-PT" ? "pt" : "en"];

    document.title = d.title + " · ethics.click";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", d.metaDesc);

    host.innerHTML = pageHTML(d);
  }

  /* ---------------------------------------------------------------- arranque */
  let last = null;
  function boot() {
    const lang = getLang();
    if (lang === last) return;
    last = lang;
    build(lang);
  }

  boot();
  new MutationObserver(function () {
    const lang = getLang();
    if (lang !== last) { last = lang; build(lang); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();