// Alternativas e posicionamento da cena innovation. Fonte: docs/CONCORRENTES.md
// v1.0 (§2, §4, §5, §7). Regras: rótulos descrevem ÊNFASES, não limites
// exclusivos; méritos documentados são reconhecidos; o diferencial do
// Cognita é posicionamento proposto, não exclusividade nem superioridade.

export const ALTERNATIVAS = [
  {
    nome: 'Matific',
    enfase: 'Matemática',
    meritos: ['Aprendizagem adaptativa', 'Painéis para professor e família', 'Uso em redes públicas'],
  },
  {
    nome: 'Jade',
    enfase: 'Aprendizagem inclusiva',
    meritos: ['Atividades adaptativas', 'Relatórios e planejamento individual', 'Uso na escola e em casa'],
  },
  {
    nome: 'Tutoria particular',
    enfase: 'Mediação individual',
    meritos: ['Acompanhamento humano', 'Estratégia do profissional', 'Presencial ou online'],
  },
]

export const FONTES_RODAPE = 'Páginas oficiais dos fornecedores, consultadas em 29/11/2026 · ênfases, não limites'

// CONCORRENTES.md §4/§5: três eixos complementares + foco de acesso.
export const POSICIONAMENTO = {
  eixos: ['Matemática inicial', 'Crianças autistas de 5 a 9 anos', 'Mediação humana no centro'],
  acesso: 'Foco na escola pública',
  ressalva: 'Recorte e posicionamento propostos · resultados a medir em pilotos',
}

// ── Modo defesa ─────────────────────────────────────────────────────────
// Matriz de evidências (CONCORRENTES.md §3), célula a célula. `c` = código
// da legenda; `n` = ressalva curta da própria célula (quando o documento
// traz). Não é ranking: sem contagem de códigos, sem pontuação agregada.
export const LEGENDA = [
  { c: 'D', t: 'documentado nas fontes públicas consultadas' },
  { c: 'P', t: 'proposta do Cognita' },
  { c: 'V', t: 'depende do profissional ou contrato' },
  { c: 'NC', t: 'não confirmado nesta pesquisa, não equivale a inexistente' },
]

export const COLUNAS = ['Jade App/Edu', 'Matific', 'Otsimo', 'Khan Kids', 'Tutoria particular', 'Cognita']

export const MATRIZ = [
  { dim: 'Matemática como conteúdo', cel: [
    { c: 'D', n: 'entre outros domínios' }, { c: 'D', n: 'foco principal' }, { c: 'D', n: 'entre outros domínios' },
    { c: 'D', n: 'entre outros domínios' }, { c: 'V' }, { c: 'P', n: 'matemática inicial' }] },
  { dim: 'Público neurodivergente explícito', cel: [
    { c: 'D' }, { c: 'NC', n: 'como foco; há acessibilidade' }, { c: 'D' },
    { c: 'NC', n: 'como foco' }, { c: 'D', n: 'ofertas especializadas' }, { c: 'P', n: 'TEA, 5 a 9 anos' }] },
  { dim: 'Personalização e adaptação', cel: [
    { c: 'D' }, { c: 'D' }, { c: 'D' },
    { c: 'NC', n: 'controle pelo adulto' }, { c: 'V' }, { c: 'P' }] },
  { dim: 'Educador ou mediador participa', cel: [
    { c: 'D' }, { c: 'D' }, { c: 'D', n: 'oferta escolar' },
    { c: 'NC', n: 'fluxo equivalente' }, { c: 'D' }, { c: 'P' }] },
  { dim: 'Acompanhamento familiar', cel: [
    { c: 'D' }, { c: 'D' }, { c: 'D' },
    { c: 'D', n: 'guia de pais' }, { c: 'V' }, { c: 'P' }] },
  { dim: 'Acesso pela rede pública', cel: [
    { c: 'D', n: 'oferta escolar; implantação pública NC' }, { c: 'D', n: 'ex.: SP' }, { c: 'NC', n: 'no Brasil' },
    { c: 'NC', n: 'implantação equivalente' }, { c: 'V' }, { c: 'P', n: 'prioridade, não implantação' }] },
  { dim: 'Coortes com horas humanas financiadas', cel: [
    { c: 'NC' }, { c: 'NC' }, { c: 'NC' },
    { c: 'NC' }, { c: 'V' }, { c: 'P', n: 'patrocínio a negociar' }] },
  // §3: "Ciclo integrado perfil → decisão do tutor → atividade → observação →
  // acompanhamento"; NC para a cadeia exata, recursos sobrepostos D.
  { dim: 'Ciclo integrado, do perfil ao acompanhamento', cel: [
    { c: 'NC', n: 'cadeia exata; partes documentadas' }, { c: 'NC', n: 'cadeia exata; partes documentadas' }, { c: 'NC', n: 'cadeia exata; partes documentadas' },
    { c: 'NC' }, { c: 'V' }, { c: 'P', n: 'só etapas disponíveis' }] },
]

// Alternativas pesquisadas (CONCORRENTES.md §2), com as capacidades
// DOCUMENTADAS de cada uma — a defesa reconhece méritos, não ataca.
export const PESQUISADAS = [
  { nome: 'Jade ND', tipo: 'Concorrente direto', capacidades: ['Atividades adaptativas, incluindo números e matemática', 'Relatórios e apoio ao planejamento individualizado', 'Uso escolar e familiar; gratuito limitado, assinatura e oferta institucional'] },
  { nome: 'Matific', tipo: 'Concorrente adjacente', capacidades: ['Matemática interativa com aprendizagem adaptativa', 'Atividades atribuídas por educadores; painéis de professor e responsável', 'Implantação em redes públicas brasileiras'] },
  { nome: 'Otsimo', tipo: 'Concorrente direto internacional', capacidades: ['Jogos de educação especial', 'Currículo configurado por criança e relatórios a cuidadores', 'Oferta escolar com apoio a planos individualizados'] },
  { nome: 'Khan Academy Kids', tipo: 'Substituto gratuito', capacidades: ['2 a 8 anos, matemática inicial e outros domínios', 'Atividades lúdicas gratuitas'] },
  { nome: 'Tutoria particular', tipo: 'Substituto de serviço', capacidades: ['Acompanhamento humano individual, presencial ou online', 'Preço por hora; estratégia depende do profissional'] },
]

// Fontes externas (CONCORRENTES.md §7), consultadas em 29/11/2026. No palco
// aparecem como texto: nenhuma navegação web durante a arguição.
export const FONTES_CONSULTA = '29/11/2026'
export const FONTES = [
  { grupo: 'Jade ND', itens: [
    { site: 'jadend.tech/jade-edu', apoia: 'planejamento individualizado, relatórios, uso escolar e familiar' },
    { site: 'jadend.tech/jade-app', apoia: 'jogos adaptativos, acesso gratuito limitado, assinatura' },
    { site: 'App Store · Jade: Aprender Brincando', apoia: 'jogos, matemática, histórico de versões' },
    { site: 'jadend.tech/assinatura', apoia: 'assinatura institucional' },
    { site: 'wipo.int · Global Awards 2026', apoia: 'reconhecimento externo; não comprova superioridade' },
  ] },
  { grupo: 'Matific', itens: [
    { site: 'matific.com · funcionalidades', apoia: 'aprendizagem adaptativa, ferramentas docentes e familiares' },
    { site: 'matific.com · pedagogia', apoia: 'abordagem matemática e feedback' },
    { site: 'educacao.sp.gov.br · SED-07653', apoia: 'uso e orientação em rede pública' },
    { site: 'matific.com · Matific em 2026', apoia: 'declaração comercial de acessibilidade' },
  ] },
  { grupo: 'Otsimo', itens: [
    { site: 'otsimo.com · guia do usuário', apoia: 'currículo, configurações e relatórios' },
    { site: 'App Store · Otsimo Special Education', apoia: 'jogos, currículo e relatórios' },
    { site: 'App Store · Otsimo School and Classroom', apoia: 'oferta escolar e planos individualizados' },
  ] },
  { grupo: 'Khan Academy Kids', itens: [
    { site: 'khanacademy.org/kids', apoia: 'faixa etária e proposta gratuita' },
    { site: 'khanacademy.org/kids/math', apoia: 'matemática inicial' },
    { site: 'khankids.zendesk.com · guia para pais', apoia: 'contexto familiar' },
  ] },
  { grupo: 'Tutoria particular', itens: [
    { site: 'superprof.com.br · auxílio para alunos com autismo', apoia: 'anúncios de R$ 54–56/h; não é média do mercado' },
  ] },
]
