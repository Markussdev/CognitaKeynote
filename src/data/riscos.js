// Matriz de riscos do Cognita Hub. FONTE: "matriz de riscos v1.xlsx"
// (abas "Riscos Macroprocesso" A5:G14 e "Plano de Ação" A5:F14), citada no
// docs/FINANCEIRO.md §Riscos e arguição. Transcrição literal das colunas
// numéricas e dos textos (só acentuação corrigida no fim de R02);
// `rotulo`, `seAcontecer`, `medidas` e `acompanhar` são SÍNTESES curtas
// para o palco (o texto integral fica em `acaoImediata`/`reducao`/`indicador`).
//
// Natureza dos números (aba "Orientações"): risco inerente = impacto ×
// probabilidade, 1 a 100; notas PRELIMINARES da equipe, a validar com
// evidências, contratos e condições reais. Não são probabilidades
// percentuais. Escalas adaptadas do TCU (Roteiro de Auditoria de Gestão de
// Riscos, 2017). Os nomes de autores do modelo da planilha não entram.
// Puro (sem DOM): usado pelo modo defesa e pelos testes.

import { preco } from './finance.js'
import { PREMISSAS_A, UNIVERSIDADES } from './plano-a.js'

export const FONTE_RISCOS = 'matriz de riscos v1.xlsx · abas Riscos Macroprocesso e Plano de Ação'
export const ESCALA_FONTE = 'Escalas adaptadas do Roteiro de Auditoria de Gestão de Riscos (TCU, 2017)'
export const AVISO_RISCOS = 'Avaliações preliminares da equipe, não probabilidades percentuais'

// Aba "Escalas Impacto e Probabilidade" (magnitudes usadas pela matriz).
export const ESCALA = [
  { valor: 1, impacto: 'Muito baixo', probabilidade: 'Muito baixa' },
  { valor: 2, impacto: 'Baixo', probabilidade: 'Baixa' },
  { valor: 5, impacto: 'Médio', probabilidade: 'Média' },
  { valor: 8, impacto: 'Alto', probabilidade: 'Alta' },
  { valor: 10, impacto: 'Muito alto', probabilidade: 'Muito alta' },
]

export const RISCOS = [
  {
    id: 'R01', macroprocesso: 'Gestão pedagógica', impacto: 8, probabilidade: 8, nivel: 64,
    descricao: 'Dependência de professores voluntários ou parceiros para manter o atendimento pedagógico',
    rotulo: 'Professores voluntários ou parceiros',
    acaoImediata: 'Confirmar quais professores deixaram de estar disponíveis e quais atividades foram afetadas; avisar as famílias/instituições impactadas.',
    reducao: 'Acionar uma lista de professores substitutos ou parceiros; reorganizar horários e priorizar atendimentos essenciais; se necessário, suspender temporariamente novas entradas até recompor a equipe.',
    responsavel: 'Coordenação pedagógica e responsável pelas parcerias',
    indicador: 'Escala de professores atualizada; número de atividades suspensas; tempo para reposição.',
    seAcontecer: 'Mapear quem ficou indisponível e o que foi afetado; avisar famílias e instituições',
    medidas: ['Lista de professores substitutos e parceiros', 'Reorganizar horários e priorizar o essencial', 'Suspender novas entradas até recompor a equipe'],
    acompanhar: 'Escala atualizada · atividades suspensas · tempo de reposição',
  },
  {
    id: 'R02', macroprocesso: 'Gestão tecnológica e financeira', impacto: 8, probabilidade: 5, nivel: 40,
    descricao: 'Aumento de custos ou mudança nas condições da infraestrutura tecnológica',
    rotulo: 'Custos da infraestrutura',
    acaoImediata: 'Identificar qual serviço ou cobrança mudou, o novo valor e o prazo para a alteração entrar em vigor.',
    reducao: 'Revisar consumo e recursos contratados; eliminar desperdícios; comparar alternativas técnicas; aprovar migração ou novo orçamento antes do vencimento. Em último caso, usar fundos de emergência.',
    responsavel: 'Responsável técnico e responsável financeiro',
    indicador: 'Custo mensal da infraestrutura; alertas de consumo; orçamento e plano de migração.',
    medidas: ['Revisar consumo e comparar alternativas antes do vencimento'],
  },
  {
    id: 'R03', macroprocesso: 'Gestão tecnológica', impacto: 8, probabilidade: 5, nivel: 40,
    descricao: 'Indisponibilidade, alteração ou encerramento de serviços atualmente gratuitos',
    rotulo: 'Serviços hoje gratuitos',
    acaoImediata: 'Verificar o aviso do fornecedor, o serviço afetado e o prazo de encerramento ou mudança.',
    reducao: 'Ativar alternativa previamente testada; realizar backup/exportação dos dados quando permitido; migrar por etapas e comunicar os usuários sobre eventuais interrupções.',
    responsavel: 'Responsável técnico',
    indicador: 'Lista de serviços críticos; backups testados; plano de continuidade e resultado de testes.',
    medidas: ['Alternativa testada antes, backup e migração por etapas'],
  },
  {
    id: 'R04', macroprocesso: 'Segurança da informação e privacidade', impacto: 10, probabilidade: 5, nivel: 50,
    descricao: 'Incidente de segurança ou exposição indevida de dados de crianças e responsáveis',
    rotulo: 'Segurança e privacidade dos dados',
    acaoImediata: 'Conter o incidente: restringir acessos comprometidos, preservar registros e comunicar imediatamente a equipe responsável. Não apagar evidências.',
    reducao: 'Avaliar quais dados e pessoas foram afetados; corrigir a falha, trocar credenciais e revisar permissões; buscar orientação especializada e cumprir as obrigações legais aplicáveis, inclusive eventual comunicação aos afetados/autoridades.',
    responsavel: 'Responsável por segurança/privacidade e coordenação do projeto',
    indicador: 'Registro do incidente; tempo de resposta; acessos revisados; medidas corretivas concluídas.',
    medidas: ['Conter: restringir acessos e preservar registros', 'Corrigir, trocar credenciais e revisar permissões', 'Orientação especializada e obrigações legais'],
  },
  {
    id: 'R05', macroprocesso: 'Relacionamento e adoção', impacto: 8, probabilidade: 5, nivel: 40,
    descricao: 'Baixa adesão ou dificuldade de retenção de famílias e instituições',
    rotulo: 'Adesão e retenção',
    acaoImediata: 'Identificar em que etapa as famílias ou instituições estão desistindo e conversar com usuários para entender os motivos.',
    reducao: 'Simplificar cadastro e primeiros passos; oferecer orientação; ajustar atividades e comunicação com base no retorno; testar melhorias com um grupo pequeno antes de ampliar.',
    responsavel: 'Responsável por relacionamento e equipe pedagógica',
    indicador: 'Cadastros concluídos; usuários ativos; taxa de retorno; motivos de desistência registrados.',
    medidas: ['Simplificar os primeiros passos e testar melhorias com um grupo pequeno'],
  },
  {
    id: 'R06', macroprocesso: 'Operação da plataforma', impacto: 10, probabilidade: 5, nivel: 50,
    descricao: 'Falhas técnicas, lentidão ou indisponibilidade da plataforma',
    rotulo: 'Falhas e indisponibilidade',
    acaoImediata: 'Registrar o erro, verificar sua abrangência e informar a equipe e os usuários afetados quando houver impacto no acesso.',
    reducao: 'Priorizar a restauração do serviço; voltar à última versão estável se necessário; corrigir a causa, testar e só então publicar a correção; manter procedimento alternativo de atendimento.',
    responsavel: 'Responsável técnico/desenvolvimento',
    indicador: 'Disponibilidade da plataforma; quantidade e duração das falhas; tempo médio de recuperação.',
    medidas: ['Restaurar o serviço; voltar à última versão estável', 'Corrigir a causa e testar antes de publicar', 'Procedimento alternativo de atendimento'],
  },
  {
    id: 'R07', macroprocesso: 'Escalabilidade', impacto: 10, probabilidade: 5, nivel: 50,
    descricao: 'Dificuldade de ampliar o atendimento pedagógico e a capacidade tecnológica',
    rotulo: 'Ampliar atendimento e capacidade',
    acaoImediata: 'Mapear o gargalo que impede a expansão: equipe, suporte, capacidade do sistema ou qualidade das atividades.',
    reducao: 'Ampliar em etapas e com limite de novos usuários; automatizar tarefas repetitivas; documentar processos; validar a capacidade antes de cada nova turma ou instituição.',
    responsavel: 'Coordenação geral, equipe técnica e coordenação pedagógica',
    indicador: 'Usuários por responsável; tempo de atendimento; desempenho do sistema; pendências por turma.',
    medidas: ['Ampliar em etapas, com limite de novos usuários', 'Documentar processos e automatizar o repetitivo', 'Validar a capacidade antes de cada nova turma'],
  },
  {
    id: 'R08', macroprocesso: 'Parcerias e sustentabilidade', impacto: 9, probabilidade: 7, nivel: 63,
    descricao: 'Dependência excessiva de um único parceiro institucional ou financiador',
    rotulo: 'Um único parceiro ou financiador',
    acaoImediata: 'Avaliar qual serviço, recurso ou atividade depende do parceiro e o impacto de uma eventual saída.',
    reducao: 'Negociar prazo de transição; documentar processos e acessos; desenvolver pelo menos uma alternativa; buscar novos parceiros para reduzir concentração.',
    responsavel: 'Coordenação geral e responsável por parcerias',
    indicador: 'Percentual de recursos concentrados por parceiro; acordos vigentes; alternativas mapeadas.',
    seAcontecer: 'Avaliar o que depende do parceiro e o impacto de uma saída',
    medidas: ['Negociar prazo de transição', 'Documentar processos e acessos', 'Ter ao menos uma alternativa e buscar novos parceiros'],
    acompanhar: 'Concentração de recursos por parceiro · acordos vigentes · alternativas mapeadas',
  },
  {
    id: 'R09', macroprocesso: 'Gestão pedagógica', impacto: 9, probabilidade: 3, nivel: 27,
    descricao: 'Atividades pedagógicas desatualizadas ou inadequadas às necessidades dos usuários',
    rotulo: 'Adequação das atividades',
    acaoImediata: 'Retirar temporariamente a atividade questionada e verificar o problema com educadores e usuários.',
    reducao: 'Revisar conteúdo, linguagem, acessibilidade e adequação pedagógica; testar a nova versão com um grupo reduzido e registrar a validação antes de republicar.',
    responsavel: 'Coordenação pedagógica e professores',
    indicador: 'Data da última revisão; atividades validadas; feedbacks e correções registrados.',
    medidas: ['Revisar com educadores e testar com grupo reduzido antes de republicar'],
  },
  {
    id: 'R10', macroprocesso: 'Gestão financeira', impacto: 8, probabilidade: 3, nivel: 24,
    descricao: 'Falta de recursos para expansão ou para cobrir despesas inesperadas',
    rotulo: 'Recursos para expansão e imprevistos',
    acaoImediata: 'Listar as despesas urgentes, estimar o valor necessário e separar o que é essencial do que pode ser adiado.',
    reducao: 'Priorizar continuidade, segurança e atendimento; renegociar prazos quando possível; buscar fontes alternativas de apoio e atualizar o planejamento financeiro.',
    responsavel: 'Responsável financeiro e coordenação geral',
    indicador: 'Fluxo de caixa; despesas não previstas; recursos disponíveis; prazo de cobertura.',
    medidas: ['Priorizar continuidade, segurança e atendimento; buscar fontes alternativas'],
  },
]

export const riscoPorId = (id) => RISCOS.find((r) => r.id === id)

// Ordem de leitura do palco: maior risco inerente primeiro; empate mantém a
// ordem da planilha (sort estável).
export const RISCOS_POR_NIVEL = [...RISCOS].sort((a, b) => b.nivel - a.nivel)

// FINANCEIRO.md: R01 e R08 são os maiores índices inerentes ("principais
// dependências"); R04, R06 e R07 têm impacto 10 (muito alto).
export const DEPENDENCIAS = ['R01', 'R08'].map(riscoPorId)
export const IMPACTO_MAXIMO = RISCOS.filter((r) => r.impacto === 10)

// Respostas propostas na v2.3 aos dois maiores índices (Declaração de Escopo
// v2.3, §12–§14; slide 10 e modo defesa). Bolsa, cotas e o status das
// universidades seguem o Plano A da página 11 (src/data/plano-a.js):
// estágio remunerado com repasse financeiro, ainda proposta. NÃO alteram a matriz: os índices
// acima são os inerentes, históricos (matriz v1). Não há nota de risco
// residual nem o risco é dado como resolvido. O plano de ação original
// (`medidas`) continua valendo.
export const RESPOSTAS_V23 = {
  R01: {
    risco: 'Depender de voluntários ou parceiros',
    resposta: 'Bolsa própria paga pelo Cognita',
    complemento: 'tutores captados com universidades',
    status: `UFPA e UEPA: ${UNIVERSIDADES.status}`,
    detalhe: `O tutor recebe bolsa de estágio remunerado (${preco(PREMISSAS_A.bolsaMensal)}/mês) do caixa Cognita, financiada pelas cotas; as universidades entram com os estudantes estagiários e a supervisão de um professor orientador. Estágio com repasse financeiro: proposta, ainda não formalizada.`,
  },
  R08: {
    risco: 'Depender de um único parceiro ou financiador',
    resposta: 'Vários patrocinadores, em cotas',
    complemento: 'Plano B: famílias pagam',
    status: 'Patrocínios a captar · Plano B é contingência',
    detalhe: 'O Plano A é dividido em cotas mensais (Angelim e Floresta) vendidas a empresas diferentes; se uma vaga ficar sem cota, a família pode contratar o acompanhamento ou usar só a plataforma (Plano B, parcial).',
  },
}
export const DEMAIS = RISCOS_POR_NIVEL.filter((r) => !DEPENDENCIAS.includes(r) && !IMPACTO_MAXIMO.includes(r))
