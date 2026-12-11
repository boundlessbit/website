"use strict";

/* ---- Modais dos serviços: conteúdo por idioma ---------------------------
   Cada item pode ser:
     "texto"       → parágrafo
     { h: "…" }    → subtítulo (h3)
     { ol: [ … ] } → lista numerada
     { ul: [ … ] } → lista com marcadores                                       */
const SVC_MODAL = {
  "pt-PT": {
    kicker: "Soluções & Fundamentos",
    close: "Fechar",

    svc1: {
      title: "Hacking Ético & Pentesting",
      tag: "Auditoria e formação · Âmbito definido em 48 h",
      items: [
        "Hacking ético é a prática de procurar propositadamente falhas de segurança em sistemas informáticos, redes e aplicações - sempre com autorização explícita da organização que os possui. Os profissionais desta área são designados hackers éticos (ou “white hats”), e o seu objetivo é identificar vulnerabilidades antes que atacantes maliciosos (“black hats”) as possam explorar.",
        "O teste de penetração (pentesting) é a forma formal e estruturada de hacking ético. Trata-se de um exercício controlado em que um profissional de segurança simula um ataque real contra um alvo específico - uma aplicação web, uma rede interna, uma app móvel ou até os próprios colaboradores (através de simulações de phishing) - para responder a uma questão essencial: “O que é que um atacante conseguiria realmente fazer?”",
        { h: "Como funciona um teste de penetração típico" },
        { ol: [
          "Definição do âmbito e autorização - delimitação do que pode e não pode ser testado, por escrito.",
          "Reconhecimento - recolha de informação sobre o alvo.",
          "Enumeração e descoberta de vulnerabilidades - identificação de fragilidades e configurações incorretas.",
          "Exploração - tentativa controlada de aproveitar essas fragilidades para demonstrar impacto real.",
          "Relatório - documentação das falhas encontradas, do risco para o negócio e das medidas de correção."
        ]},
        { h: "O que distingue esta atividade do hacking criminoso" },
        { ul: [
          "Autorização - tudo é feito com permissão documentada.",
          "Âmbito definido - apenas os sistemas acordados são testados.",
          "Finalidade - melhorar a segurança, nunca roubar dados ou causar danos.",
          "Entregável - um relatório profissional que ajuda a organização a corrigir os problemas."
        ]},
        "Em resumo: o hacker ético utiliza os métodos do atacante com o mandato do defensor. As empresas recorrem a pentests para cumprir requisitos de conformidade (PCI-DSS, ISO 27001, diligência associada ao RGPD), reduzir o risco de incidentes e validar os seus investimentos em segurança."
      ]
    },

    svc2: {
      title: "Forense Digital",
      tag: "Investigação e formação · Evidências que se sustentam",
      items: [
        "A Forense Digital é o ramo das ciências forenses que investiga dispositivos digitais e dados eletrónicos para descobrir, preservar e analisar provas relacionadas com crimes, incidentes ou litígios.",
        "Na prática, funciona assim: quando um crime ou incidente de segurança envolve um computador, telemóvel, servidor ou até uma conta na nuvem, especialistas recolhem os rastos digitais que ficaram para trás - ficheiros, e-mails, fotografias, histórico de navegação, dados apagados, registos de GPS, metadados - e examinam-nos com métodos cientificamente validados, sem alterar as provas originais.",
        { h: "Princípios fundamentais" },
        { ul: [
          "Preservação – a prova original fica protegida e intacta; o trabalho é feito sobre cópias verificadas.",
          "Cadeia de custódia – cada acesso à prova é documentado, para que a mesma seja válida em tribunal.",
          "Análise – ferramentas especializadas recuperam dados ocultos ou apagados e reconstroem o que aconteceu, quando e por quem.",
          "Relatório – as conclusões são apresentadas de forma clara e objetiva, adequada a juízes, júris ou decisores empresariais."
        ]},
        { h: "Onde é aplicada" },
        { ul: [
          "Investigação criminal (fraude, ciberataques, assédio, exploração de menores)",
          "Cibersegurança empresarial (investigação de fugas de dados ou ameaças internas)",
          "Litígios civis (disputas de propriedade intelectual, processos laborais)",
          "Resposta a incidentes e conformidade regulatória"
        ]},
        "Pense nisso como o equivalente moderno de um detetive a procurar impressões digitais - só que as “impressões digitais” são carimbos temporais, ficheiros de registo e fragmentos de dados guardados em dispositivos eletrónicos."
      ]
    },

    svc3: {
      title: "OSINT Avançado",
      tag: "Investigação e formação avançada · Método antes de ferramentas",
      items: [
        "O OSINT (Open-Source Intelligence, ou inteligência de fontes abertas) é a prática de recolher e analisar informação publicamente disponível - sites, redes sociais, registos públicos, bases de dados divulgadas, imagens de satélite - para responder a questões ou produzir inteligência.",
        "O OSINT avançado vai além da pesquisa básica (por exemplo, uma simples consulta num motor de busca). Combina metodologia, automatização e técnicas especializadas para encontrar, correlacionar e validar informação que é pública, mas deliberadamente difícil de aceder.",
        { h: "Capacidades típicas do OSINT avançado" },
        { ul: [
          "Monitorização da deep web e da dark web - acompanhar fóruns, marketplaces e sites de “paste” não indexados pelos motores de busca normais.",
          "Geolocalização (GEOINT) - identificar onde uma fotografia ou vídeo foi capturado, recorrendo a sombras, relevo, sinalética e pontos de referência.",
          "Inteligência em redes sociais (SOCMINT) - mapear redes de contas, detetar comportamentos coordenados ou identidades falsas.",
          "Atribuição técnica - associar nomes de utilizador, endereços de email, domínios e infraestruturas entre plataformas.",
          "Correlação e verificação - cruzar fontes independentes para confirmar a exatidão e detetar desinformação.",
          "Automatização - usar scripts, APIs e ferramentas de monitorização para recolher dados continuamente e em larga escala."
        ]},
        "Quem o utiliza legitimamente? Equipas de cibersegurança (ameaças), jornalistas (investigações), autoridades policiais (com autorização legal), empresas de due diligence e gestão de risco, e investigadores de direitos humanos (por exemplo, na verificação de imagens de conflitos).",
        "Princípio fundamental: o OSINT avançado é poderoso, mas deve permanecer legal e ético - recolhe apenas informação pública, respeita a privacidade e os termos das plataformas, e documenta rigorosamente as fontes, para que as conclusões possam ser verificadas e reproduzidas."
      ]
    },

    svc4: {
      title: "Segurança Operacional (OPSEC)",
      tag: "Plano escrito e implementável · À medida",
      items: [
        "Segurança Operacional (OPSEC) é a prática de proteger informações e atividades sensíveis, identificando o que pode ser explorado por adversários - e prevenindo essa exploração antes de ela acontecer.",
        "Em termos simples: a OPSEC consiste em pensar como um atacante e controlar as informações que expõe, para que partes hostis não as possam usar contra si ou contra a sua organização.",
        "Ideia central: a maioria das violações de segurança não acontece através de ciberataques sofisticados - acontece porque alguém divulgou uma pequena informação que, combinada com outras, revela algo sensível.",
        { h: "Como funciona a OPSEC - os cinco passos" },
        { ol: [
          "Identificar a informação crítica - O que deve permanecer protegido? (segredos comerciais, dados de clientes, planos de deslocação, credenciais de sistemas, etc.)",
          "Analisar as ameaças - Quem poderia querer essa informação? (concorrentes, cibercriminosos, grupos hostis)",
          "Analisar as vulnerabilidades - Como poderia essa informação escapar? (publicações nas redes sociais, metadados públicos, conversas descuidadas, controlos de acesso fracos)",
          "Avaliar o risco - Que fugas são mais prováveis e mais prejudiciais?",
          "Aplicar contramedidas - Agir: limitar a partilha de dados, encriptar comunicações, controlar acessos, formar colaboradores, evitar rotinas previsíveis."
        ]},
        { h: "Exemplos práticos" },
        { ul: [
          "Não publicar nas redes sociais que vai viajar para o estrangeiro (indica que a sua casa está vazia ou que o dirigente está ausente).",
          "Ter cuidado em espaços públicos - não discutir assuntos confidenciais num comboio ou num café.",
          "Evitar padrões previsíveis (mesmo trajeto, mesmo café, mesmos horários de início de sessão) que o tornam um alvo fácil.",
          "Controlar os metadados em documentos e fotografias partilhados publicamente."
        ]},
        "Em resumo: a OPSEC não é paranoia - é disciplina e consciência. Significa tratar consistentemente a informação como um ativo digno de proteção, porque, uma vez divulgada, a informação já não pode ser recuperada."
      ]
    },

    svc5: {
      title: "Hardening & Redes",
      tag: "Documentado do primeiro ao último passo · Autonomia total",
      items: [
        { h: "O que é o hardening?" },
        "O hardening (endurecimento) é o processo de reduzir a superfície de ataque de um sistema - ou seja, desativar ou limitar tudo o que não é estritamente necessário, para que os atacantes tenham menos portas de entrada.",
        "É como fechar bem um edifício: retirar as chaves sobressalentes, tapar as portas sem uso e manter apenas as entradas essenciais, vigiadas e protegidas.",
        { h: "Exemplos comuns" },
        { ul: [
          "Desativar serviços e contas predefinidas não utilizados",
          "Aplicar atualizações de segurança e manter o software atualizado",
          "Impor palavras-passe fortes, MFA (autenticação multifator) e o princípio do privilégio mínimo (cada utilizador só tem o acesso de que precisa)",
          "Configurar firewalls para negar tráfego por defeito",
          "Encriptar dados em repouso e em trânsito",
          "Remover portas, protocolos e software desnecessários"
        ]},
        "Em resumo: o hardening torna os sistemas difíceis de comprometer, reduzindo o número de formas de entrar.",
        { h: "O que é o networking (num contexto de segurança)?" },
        "O networking refere-se à conceção, configuração e proteção das ligações entre computadores, servidores e dispositivos - a infraestrutura que permite aos dados circular. Numa perspetiva de segurança, inclui:",
        { ul: [
          "Segmentação – dividir a rede em zonas (por exemplo, separar os postos de trabalho dos servidores), para que uma brecha numa área não se espalhe a toda a rede.",
          "Firewalls e controlo de acessos – decidir que tráfego pode entrar, sair e circular entre zonas.",
          "VPNs e encriptação – proteger os dados enquanto atravessam a rede.",
          "Monitorização – observar os padrões de tráfego para detetar intrusões ou anomalias."
        ]},
        { h: "Como funcionam em conjunto" },
        "O hardening protege cada sistema individualmente (servidores, portáteis, aplicações). O networking controla com quem esses sistemas podem comunicar. Bem aplicadas, as duas práticas reforçam-se mutuamente: um dispositivo endurecido numa rede segmentada é muito mais difícil de atacar do que qualquer uma das medidas isoladamente."
      ]
    },

    svc6: {
      title: "Privacidade, Direitos Digitais & FLOSS",
      tag: "Formação e sensibilização · Base FLOSS",
      items: [
        "Privacidade é a capacidade de cada pessoa controlar o acesso às suas informações pessoais - o que é recolhido sobre si, por quem, e como é utilizado. No mundo digital, inclui dados como o histórico de navegação, a localização, as comunicações e os registos de compras. Na prática, a privacidade assenta em princípios como a minimização de dados (recolher apenas o necessário), a transparência (os utilizadores sabem o que acontece com os seus dados) e o consentimento. Leis como o RGPD na Europa conferem direitos exigíveis sobre os dados pessoais, incluindo acesso, correção e eliminação.",
        "Direitos digitais são os direitos humanos aplicados ao ambiente online. Incluem a liberdade de expressão na internet, o acesso à informação, a privacidade, a proteção contra vigilância, a neutralidade da rede e o direito de controlo sobre a identidade e os dispositivos digitais. Organizações como a EFF (Electronic Frontier Foundation) defendem estes direitos, argumentando que as liberdades que temos fora de linha - expressão, reunião, devido processo - devem ser igualmente protegidas online. Os direitos digitais abrangem também questões como restrições DRM, a propriedade de software e os direitos dos consumidores sobre os dispositivos que compram.",
        "FLOSS é a sigla de Free/Libre and Open Source Software - software livre e de código aberto - cujo código-fonte está disponível publicamente e licenciado de forma a que qualquer pessoa possa usar, estudar, modificar e partilhar. O termo «livre» refere-se a liberdade, não a preço («livre como em liberdade, não livre como em cerveja grátis»). Exemplos conhecidos são o Linux, o Firefox, o VLC e o LibreOffice. O FLOSS é relevante para a privacidade e os direitos digitais porque o código pode ser auditado publicamente: qualquer pessoa pode verificar que o software não recolhe dados secretamente nem contém portas traseiras. Evita ainda a dependência de um único fornecedor (vendor lock-in), permitindo sair de um produto sem perder dados ou fluxos de trabalho.",
        "Como se relacionam: o FLOSS é uma das bases técnicas mais sólidas dos direitos digitais e da privacidade. Quando o código é aberto, a confiança assenta na verificação e não em promessas; quando as licenças protegem as liberdades dos utilizadores, o controlo permanece com a pessoa - não com a empresa. Em conjunto, estas três ideias formam um quadro coerente: a privacidade define o que deve ser protegido, os direitos digitais definem quem tem direito a essa proteção, e o FLOSS fornece as ferramentas que tornam ambos possíveis."
      ]
    }
  },

  "en-US": {
    kicker: "Solutions & Fundamentals",
    close: "Close",

    svc1: {
      title: "Ethical Hacking & Pentesting",
      tag: "Audit and training · Scope defined in 48 h",
      items: [
        "Ethical hacking is the practice of deliberately probing computer systems, networks and applications for security weaknesses - with the explicit permission of the organization that owns them. The professionals who do this are called ethical hackers (or “white hat” hackers), and their goal is to find vulnerabilities before malicious hackers (“black hats”) can exploit them.",
        "Penetration testing (pentesting) is the formal, structured form of ethical hacking. It's a controlled engagement where a security professional simulates a real-world attack against a specific target - a web application, an internal network, a mobile app, or even employees (via phishing simulations) - to answer one key question: “What could an attacker actually do?”",
        { h: "How a typical pentest works" },
        { ol: [
          "Scoping & authorization - defining what can and cannot be tested, with written consent.",
          "Reconnaissance - gathering information about the target.",
          "Enumeration & vulnerability discovery - identifying weaknesses and misconfigurations.",
          "Exploitation - attempting to safely leverage those weaknesses to prove real impact.",
          "Reporting - documenting what was found, the business risk, and how to fix it."
        ]},
        { h: "What separates it from criminal hacking" },
        { ul: [
          "Authorization - everything is done with documented permission.",
          "Defined scope - only agreed-upon systems are touched.",
          "Purpose - improving security, not stealing data or causing harm.",
          "Deliverable - a professional report that helps the organization remediate issues."
        ]},
        "In short: an ethical hacker uses an attacker's methods with a defender's mandate. Companies use pentests to meet compliance requirements (PCI-DSS, ISO 27001, GDPR-related diligence), reduce breach risk, and validate their security investments."
      ]
    },

    svc2: {
      title: "Digital Forensics",
      tag: "Investigation and training · Evidence that holds up",
      items: [
        "Digital forensics is the branch of forensic science that investigates digital devices and electronic data to uncover, preserve, and analyze evidence related to crimes, incidents, or disputes.",
        "In practice, it works like this: when a crime or security incident involves a computer, phone, server, or even a cloud account, specialists collect the digital traces left behind - files, emails, photos, browsing history, deleted data, GPS logs, metadata - and examine them using scientifically validated methods, without altering the original evidence.",
        { h: "Key principles" },
        { ul: [
          "Preservation – the original evidence is protected and untouched; work is done on verified copies.",
          "Chain of custody – every access to the evidence is documented, so it holds up in court.",
          "Analysis – specialized tools recover hidden or deleted data and reconstruct what happened, when, and by whom.",
          "Reporting – findings are presented in clear, objective language suitable for judges, juries, or corporate decision-makers."
        ]},
        { h: "Where it's used" },
        { ul: [
          "Criminal investigations (fraud, cyberattacks, harassment, child exploitation)",
          "Corporate cybersecurity (investigating data breaches or insider threats)",
          "Civil litigation (intellectual property disputes, employment cases)",
          "Incident response and regulatory compliance"
        ]},
        "Think of it as the modern equivalent of a detective dusting for fingerprints - except the “fingerprints” are timestamps, log files, and data fragments stored on electronic devices."
      ]
    },

    svc3: {
      title: "Advanced OSINT",
      tag: "Investigation and advanced training · Method before tools",
      items: [
        "OSINT (Open-Source Intelligence) is the practice of collecting and analyzing publicly available information - websites, social media, public records, leaked databases, satellite imagery - to answer questions or build intelligence.",
        "Advanced OSINT goes beyond basic searching (e.g., a simple Google query). It combines methodology, automation, and specialized techniques to find, correlate, and validate information that is public but deliberately hard to access.",
        { h: "Typical capabilities of advanced OSINT" },
        { ul: [
          "Deep web & dark web monitoring - tracking forums, marketplaces, and paste sites not indexed by regular search engines.",
          "Geolocation (GEOINT) - identifying where a photo or video was taken using shadows, terrain, signage, and landmarks.",
          "Social media intelligence (SOCMINT) - mapping networks of accounts, detecting coordinated behavior or fake personas.",
          "Technical attribution - linking usernames, email addresses, domains, and infrastructure across platforms.",
          "Correlation & verification - cross-referencing multiple independent sources to confirm accuracy and detect deception (misinformation or disinformation).",
          "Automation - using scripts, APIs, and monitoring tools to collect data continuously at scale."
        ]},
        "Who uses it legitimately? Cybersecurity teams (threat intelligence), journalists (investigations), law enforcement (with legal authorization), due-diligence and risk firms, and human rights investigators (e.g., verifying war footage).",
        "Key principle: advanced OSINT is powerful but must stay legal and ethical - it collects only public information, respects privacy and platform terms of service, and documents sources rigorously so findings can be verified and reproduced."
      ]
    },

    svc4: {
      title: "Operational Security (OPSEC)",
      tag: "Written, implementable plan · Tailored",
      items: [
        "Operational Security (OPSEC) is the practice of protecting sensitive information and activities by identifying what could be exploited by adversaries - and preventing that exploitation before it happens.",
        "In simple terms: OPSEC is about thinking like an attacker and controlling what information you expose, so that hostile parties cannot use it against you or your organization.",
        "Core idea: most security breaches don't happen through sophisticated hacking - they happen because someone disclosed a small piece of information that, combined with other pieces, reveals something sensitive.",
        { h: "How OPSEC works - the five steps" },
        { ol: [
          "Identify critical information - What must stay protected? (trade secrets, client data, travel plans, system credentials, etc.)",
          "Analyze threats - Who might want this information? (competitors, cybercriminals, hostile groups)",
          "Analyze vulnerabilities - How could that information leak? (social media posts, public metadata, careless conversations, weak access controls)",
          "Assess risk - Which leaks are most likely and most damaging?",
          "Apply countermeasures - Take action: limit data sharing, encrypt communications, control access, train staff, avoid predictable routines."
        ]},
        { h: "Practical examples" },
        { ul: [
          "Not posting on social media that you're traveling abroad (signals your home is empty or your executive is away).",
          "Being careful in public spaces - not discussing confidential business on a train or in a café.",
          "Avoiding predictable patterns (same route, same coffee shop, same login times) that make you easy to target.",
          "Controlling metadata in documents and photos shared publicly."
        ]},
        "In short: OPSEC is not paranoia - it's disciplined awareness. It means consistently treating information as an asset worth protecting, because you can't un-leak something once it's out."
      ]
    },

    svc5: {
      title: "Hardening & Networking",
      tag: "Documented from first to last step · Full autonomy",
      items: [
        { h: "What is hardening?" },
        "Hardening is the process of reducing a system's attack surface - that is, disabling or limiting everything that isn't strictly necessary, so attackers have fewer entry points.",
        "Think of it like locking down a building: removing spare keys, bricking up unused doors, and keeping only essential entrances monitored and secured.",
        { h: "Common examples" },
        { ul: [
          "Disabling unused services and default accounts",
          "Applying security patches and keeping software up to date",
          "Enforcing strong passwords, MFA, and the principle of least privilege (users only get the access they need)",
          "Configuring firewalls to deny traffic by default",
          "Encrypting data at rest and in transit",
          "Removing unnecessary ports, protocols, and software"
        ]},
        "In short: hardening makes systems hard to compromise by shrinking the number of ways in.",
        { h: "What is networking (in a security context)?" },
        "Networking refers to the design, configuration, and protection of the connections between computers, servers, and devices - the infrastructure that allows data to travel. Security-focused networking includes:",
        { ul: [
          "Segmentation – dividing networks into zones (e.g., separating user machines from servers) so that a breach in one area doesn't spread everywhere.",
          "Firewalls & access control – deciding what traffic is allowed in, out, and between zones.",
          "VPNs and encryption – protecting data as it crosses the network.",
          "Monitoring – watching traffic patterns to detect intrusions or anomalies."
        ]},
        { h: "How they work together" },
        "Hardening secures each individual system (servers, laptops, applications). Networking controls what those systems can talk to. Done well, they reinforce each other: a hardened device on a segmented network is much harder to attack than either measure alone."
      ]
    },

    svc6: {
      title: "Privacy, Digital Rights & FLOSS",
      tag: "Training and awareness · FLOSS-grounded",
      items: [
        "Privacy is the ability of individuals to control access to their personal information - what is collected about them, by whom, and how it is used. In the digital world, this includes data such as browsing history, location, communications, and purchase records. Practically, privacy rests on principles like data minimization (collect only what is necessary), transparency (users know what happens with their data), and consent. Laws such as the GDPR in Europe give people enforceable rights over their data, including access, correction, and deletion.",
        "Digital rights are the human rights applied to the online environment. They include freedom of expression online, access to information, privacy, protection from surveillance, net neutrality, and the right to control one's digital identity and devices. Organizations like the EFF (Electronic Frontier Foundation) defend these rights, arguing that the freedoms we hold offline - speech, assembly, due process - must be protected online as well. Digital rights also touch issues such as DRM restrictions, software ownership, and consumer rights over purchased devices.",
        "FLOSS stands for Free/Libre and Open Source Software - software whose source code is openly available and licensed so anyone can use, study, modify, and share it. The “free” refers to freedom, not price (“free as in freedom, not free beer”). Well-known examples include Linux, Firefox, VLC, and LibreOffice. FLOSS matters for privacy and digital rights because the code can be publicly audited: anyone can verify that software does not secretly collect data or contain backdoors. It also prevents vendor lock-in, allowing users to leave a product without losing their data or workflows.",
        "How they connect: FLOSS is one of the strongest technical foundations for digital rights and privacy. When code is open, trust is built on verification rather than promises; when licenses protect user freedoms, control stays with the individual - not the company. Together, these three ideas form a coherent framework: privacy defines what should be protected, digital rights define who is entitled to that protection, and FLOSS provides the tools that make both possible."
      ]
    }
  }
};

/* ---- Construção do modal (DOM seguro, sem innerHTML) ---------------------- */
function appendSvcItem(parent, item) {
  if (typeof item === "string") {
    const p = document.createElement("p");
    p.textContent = item;
    parent.appendChild(p);
  } else if (item.h) {
    const h = document.createElement("h3");
    h.textContent = item.h;
    parent.appendChild(h);
  } else if (item.ol) {
    const ol = document.createElement("ol");
    for (const li of item.ol) {
      const el = document.createElement("li");
      el.textContent = li;
      ol.appendChild(el);
    }
    parent.appendChild(ol);
  } else if (item.ul) {
    const ul = document.createElement("ul");
    for (const li of item.ul) {
      const el = document.createElement("li");
      el.textContent = li;
      ul.appendChild(el);
    }
    parent.appendChild(ul);
  }
}

function openServiceModal(key) {
  const lang = (currentLang === "pt-PT") ? "pt-PT" : "en-US";
  const data = SVC_MODAL[lang] && SVC_MODAL[lang][key];
  if (!data) return;

  const lastFocus = document.activeElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay service-overlay";

  const box = document.createElement("div");
  box.className = "modal-box service-box svc-modal";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", data.title);

  const close = document.createElement("button");
  close.className = "modal-close";
  close.type = "button";
  close.textContent = "✕";
  close.setAttribute("aria-label", SVC_MODAL[lang].close);

  const kicker = document.createElement("p");
  kicker.className = "post-kicker";
  kicker.textContent = SVC_MODAL[lang].kicker;

  const h2 = document.createElement("h2");
  h2.textContent = data.title;

  const tag = document.createElement("p");
  tag.className = "svc-tag";
  tag.textContent = data.tag;

  const content = document.createElement("div");
  content.className = "svc-content";
  for (const item of data.items) appendSvcItem(content, item);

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

  // Foco preso dentro do diálogo (Tab / Shift+Tab)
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

/* ---- Liga os botões dos cartões ------------------------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".svc-more").forEach((btn) =>
    btn.addEventListener("click", () => openServiceModal(btn.dataset.svc)));
});