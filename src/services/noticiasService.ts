import { supabase } from '../lib/supabaseClient';
import {
  CategoriaNoticia,
  FiltrosNoticiasParams,
  ItemMercado,
  Noticia,
  NoticiaSupabaseRow,
  ProximoJogo,
  TipoMidia,
  VeracidadeStatus,
  VideoSetorista,
} from '../types/vasco';

const HERO_PRINCIPAL_FALLBACK_IMG =
  '/src/assets/images/secondary_mercado_treino_1797371836705.jpg';
const HERO_SECUNDARIA_FALLBACK_IMG =
  '/src/assets/images/secondary_base_trofeu_1797371837422.jpg';

const NOTICIAS_MOCK: Noticia[] = [
  {
    id: 'n-01',
    titulo:
      'Vasco define cronograma da pré-temporada 2027 no CT Moacyr Barbosa com integração de quatro joias da base',
    resumo:
      'Departamento de futebol confirmou a reapresentação do elenco principal para a primeira semana de janeiro com foco em intensidade física. Comissão técnica integrou quatro destaques do Sub-20 ao grupo profissional para avaliação imediata.',
    conteudoCompleto: [
      'O Club de Regatas Vasco da Gama oficializou nesta terça-feira o planejamento completo da pré-temporada 2027 no CT Moacyr Barbosa, na Cidade de Deus. Os trabalhos em campo serão divididos em dois períodos na primeira quinzena de janeiro, priorizando avaliações biomecânicas e ajustes táticos.',
      'Entre as novidades da lista de reapresentação estão quatro atletas formados na Colina Histórica, incluindo o meio-campista Andrey Fernandes, que ganhou espaço após o título internacional no Sub-20. A diretoria entende que a mescla entre reforços pontuais e pratas da casa reduz custos e eleva o poder de revenda do elenco.',
      'Jogos-treino fechados estão previstos para a segunda semana de preparação, servindo como laboratório antes da estreia oficial no Campeonato Carioca diante de São Januário.',
    ],
    categoria: 'Futebol Profissional',
    status: 'Oficial',
    tipoMidia: 'Artigo',
    fonte: 'ge',
    urlFonte: 'https://ge.globo.com/futebol/times/vasco/',
    publicadoEm: '2026-12-15T13:38:00-03:00',
    tempoRelativo: 'há 18 min',
    destaqueHero: 'principal',
    imagemUrl: HERO_PRINCIPAL_FALLBACK_IMG,
    visualFallback: 'estadio',
    autor: 'Redação Cruzmaltina',
    relevancia: 100,
    tags: ['Pré-temporada', 'CT Moacyr Barbosa', 'Base', '2027'],
  },
  {
    id: 'n-02',
    titulo:
      'Vasco avança por Cuiabano e alinha modelo de empréstimo com opção de compra para 2027',
    resumo:
      'Negociação com o estafe do lateral-esquerdo evoluiu positivamente após reuniões entre o departamento de futebol e representantes do jogador. Clube busca fechar os últimos detalhes contratuais antes da abertura da janela de transferências.',
    conteudoCompleto: [
      'O Vasco da Gama deu um passo decisivo na busca por um novo lateral-esquerdo para a temporada 2027. As conversas pelo jogador Cuiabano avançaram ao longo dos últimos dias e já contam com sinal verde do atleta para atuar em São Januário.',
      'O formato discutido prevê empréstimo de uma temporada com cláusula de compra atrelada a metas de participação em campo. A diretoria de futebol vê o perfil físico e a capacidade de apoio ofensivo do lateral como peças ideais para equilibrar o setor esquerdo.',
      'A expectativa interna é concluir a troca de minutas contratuais ainda antes do Natal para que Cuiabano se apresente normalmente no início da pré-temporada.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'Netvasco',
    urlFonte: 'https://www.netvasco.com.br/',
    publicadoEm: '2026-12-15T13:15:00-03:00',
    tempoRelativo: 'há 41 min',
    destaqueHero: 'secundaria-1',
    visualFallback: 'mercado',
    autor: 'Setorista Mercado',
    relevancia: 95,
    tags: ['Cuiabano', 'Mercado da Bola', 'Lateral-esquerdo', '2027'],
  },
  {
    id: 'n-03',
    titulo:
      'Sub-20 do Vasco conquista taça internacional e Andrey Fernandes é eleito o craque do torneio',
    resumo:
      'Equipe cruzmaltina venceu a decisão com atuação dominante no meio-campo e manteve o controle da posse durante os 90 minutos. Camisa 8 Andrey Fernandes liderou as estatísticas de assistências e recebeu o prêmio de melhor atleta da competição.',
    conteudoCompleto: [
      'A categoria Sub-20 do Vasco encerrou o calendário de 2026 em alta ao levantar o troféu da competição internacional disputada neste fim de semana. Com marcação alta e transições rápidas, os Meninos da Colina superaram o adversário na final sem sofrer gols.',
      'O grande destaque da campanha foi Andrey Fernandes. O meio-campista participou diretamente de seis gols em cinco partidas, chamando a atenção da comissão técnica do time principal que acompanhava o torneio.',
      'A conquista consolida mais uma geração promissora formada em Caxias e reforça o projeto de transição direta da base para o elenco profissional em 2027.',
    ],
    categoria: 'Base',
    status: 'Oficial',
    tipoMidia: 'Artigo',
    fonte: 'VascoTV',
    urlFonte: 'https://vasco.com.br/',
    publicadoEm: '2026-12-15T12:40:00-03:00',
    tempoRelativo: 'há 1 h',
    destaqueHero: 'secundaria-2',
    imagemUrl: HERO_SECUNDARIA_FALLBACK_IMG,
    visualFallback: 'base',
    autor: 'Assessoria CRVG',
    relevancia: 92,
    tags: ['Sub-20', 'Andrey Fernandes', 'Base', 'Título'],
  },
  {
    id: 'n-04',
    titulo:
      'São Januário conclui troca integral do gramado e instala sistema de drenagem a vácuo para 2027',
    resumo:
      'Intervenção no campo da Colina Histórica substituiu toda a camada de solo e aplicou grama Bermuda Celebration de padrão internacional. Novo sistema evita poças mesmo sob chuvas intensas no verão carioca.',
    conteudoCompleto: [
      'O estádio de São Januário passou por uma revitalização completa do seu campo de jogo durante a pausa de dezembro. A empresa responsável pela manutenção concluiu nesta semana o plantio integral da nova cobertura vegetal e os testes de vazão do sistema de drenagem.',
      'Com a tecnologia a vácuo instalada sob a caixa de areia, a água acumulada durante temporais passa a ser escoada em questão de minutos, garantindo velocidade à bola e menor risco de lesões musculares para os atletas.',
      'A diretoria de patrimônio acompanhou a vistoria técnica final e confirmou que o gramado estará em condições ideais para a estreia do clube como mandante em janeiro.',
    ],
    categoria: 'São Januário',
    status: 'Oficial',
    tipoMidia: 'Artigo',
    fonte: 'ge',
    urlFonte: 'https://ge.globo.com/futebol/times/vasco/',
    publicadoEm: '2026-12-15T12:05:00-03:00',
    tempoRelativo: 'há 1 h 50 min',
    visualFallback: 'estadio',
    relevancia: 88,
    tags: ['São Januário', 'Gramado', 'Infraestrutura'],
  },
  {
    id: 'n-05',
    titulo:
      'Diretoria avalia contratação de Carlos Vinícius para disputar posição no comando de ataque',
    resumo:
      'Centroavante de 31 anos aparece na lista de alvos prioritários do departamento de scout para dar mais presença de área ao elenco em 2027. Contatos iniciais buscaram entender a pedida salarial e a disponibilidade de liberação.',
    conteudoCompleto: [
      'Em busca de um camisa 9 com experiência internacional para dividir o protagonismo ofensivo em 2027, o Vasco monitora de perto a situação de Carlos Vinícius. O nome agrada à comissão técnica pela força física no jogo aéreo e capacidade de fazer o pivô.',
      'Até o momento, não há proposta oficial na mesa, mas intermediários já sinalizaram que o jogador vê com bons olhos um retorno consistente ao futebol brasileiro em um projeto competitivo.',
      'O departamento financeiro analisa o impacto orçamentário antes de avançar para uma oferta formal de contrato.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'Atenção Vascaínos',
    urlFonte: 'https://www.youtube.com/@AtencaoVascainos',
    publicadoEm: '2026-12-15T11:25:00-03:00',
    tempoRelativo: 'há 2 h 30 min',
    visualFallback: 'mercado',
    relevancia: 84,
    tags: ['Carlos Vinícius', 'Centroavante', 'Mercado da Bola'],
  },
  {
    id: 'n-06',
    titulo:
      'Meninas da Colina garantem acesso à elite do Brasileirão Feminino e ampliam investimento para 2027',
    resumo:
      'Departamento feminino confirmou o retorno à Série A1 após campanha consistente e anunciou modernização na estrutura de treinamento. Planejamento de 2027 prevê renovação da espinha dorsal e chegada de seis reforços.',
    conteudoCompleto: [
      'O futebol feminino do Vasco da Gama inicia um novo ciclo institucional em 2027. Após assegurar a vaga na primeira divisão do Campeonato Brasileiro Feminino, a diretoria apresentou o plano de metas para consolidar a equipe entre as principais forças do país.',
      'O pacote inclui ampliação da comissão multidisciplinar, melhorias nos alojamentos e reajuste de investimentos em captação de jovens talentos para o Sub-20 feminino.',
      'As negociações para renovação de contrato das capitãs e principais artilheiras da campanha do acesso já estão em fase adiantada.',
    ],
    categoria: 'Feminino',
    status: 'Oficial',
    tipoMidia: 'Artigo',
    fonte: 'VascoTV',
    urlFonte: 'https://vasco.com.br/',
    publicadoEm: '2026-12-15T10:50:00-03:00',
    tempoRelativo: 'há 3 h',
    visualFallback: 'feminino',
    relevancia: 82,
    tags: ['Feminino', 'Meninas da Colina', 'Série A1', 'Acesso'],
  },
  {
    id: 'n-07',
    titulo:
      'Lucas Rodrigues entra no radar do scout vascaíno como opção versátil para o meio-campo em 2027',
    resumo:
      'Jogador de 24 anos chamou atenção pelos números de recuperação de posse e chegada à área adversária na última temporada. Vasco realizou sondagem preliminar para mapear valores de transferência.',
    conteudoCompleto: [
      'O centro de inteligência e análise de desempenho do Vasco incluiu o nome de Lucas Rodrigues em seu relatório prioritário para a janela de início de ano. Capaz de atuar como segundo volante ou meia aberto pela direita, o atleta se encaixa no perfil de intensidade buscado pelo clube.',
      'Fontes ligadas à negociação confirmam que o Vasco consultou as condições contratuais, mas ainda concorre com outras duas equipes da Série A interessadas no jogador.',
      'Uma definição sobre o avanço das tratativas deve ocorrer após a reunião do comitê de futebol marcada para esta sexta-feira.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'Canal do Pedrosa',
    urlFonte: 'https://www.youtube.com/@CanaldoPedrosa',
    publicadoEm: '2026-12-15T10:12:00-03:00',
    tempoRelativo: 'há 3 h 40 min',
    visualFallback: 'mercado',
    relevancia: 79,
    tags: ['Lucas Rodrigues', 'Meio-campo', 'Scout', 'Mercado da Bola'],
  },
  {
    id: 'n-08',
    titulo:
      'Empresários oferecem atacante colombiano Henry Mosquera ao Vasco para a janela de janeiro',
    resumo:
      'Ponta de velocidade foi sugerido ao departamento de futebol após boa sequência de atuações no futebol internacional. Diretoria analisa relatório técnico antes de decidir se abre negociação oficial.',
    conteudoCompleto: [
      'O nome do atacante colombiano Henry Mosquera circulou nos bastidores de São Januário nesta semana por meio de representantes autorizados. Com características de drible curto e transição rápida pelas beiradas, o jogador busca novos desafios em 2027.',
      'Embora o perfil agrade pela velocidade pelos lados do campo, pessoas próximas à diretoria ressaltam que o atleta é tratado apenas como alternativa analisada em banco de dados, sem tratativas abertas até o momento.',
      'A prioridade atual segue concentrada na reposição da lateral esquerda e na definição do comando de ataque.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Especulação',
    tipoMidia: 'Artigo',
    fonte: 'Lance!',
    urlFonte: 'https://www.lance.com.br/vasco',
    publicadoEm: '2026-12-15T09:30:00-03:00',
    tempoRelativo: 'há 4 h 25 min',
    visualFallback: 'mercado',
    relevancia: 72,
    tags: ['Henry Mosquera', 'Atacante', 'Especulação', 'Mercado da Bola'],
  },
  {
    id: 'n-09',
    titulo:
      'Conselho e gestão da Vasco SAF alinham orçamento de 2027 com meta de equilíbrio operacional',
    resumo:
      'Reunião extraordinária detalhou o teto de investimentos para a folha salarial e o plano de amortização de dívidas de curto prazo. Novos acordos de patrocínio máster devem ampliar a receita recorrente do clube.',
    conteudoCompleto: [
      'A cúpula da Vasco SAF e representantes do clube associativo concluíram a revisão orçamentária para o exercício de 2027. O documento estabelece regras claras de responsabilidade fiscal, limitando o comprometimento da receita bruta com salários e direitos de imagem.',
      'Segundo apuração junto a conselheiros presentes no encontro, o plano prevê aumento nas receitas comerciais impulsionado pela renegociação de propriedades do uniforme e bilheteria de São Januário.',
      'O objetivo central é garantir previsibilidade financeira durante toda a temporada sem comprometer a capacidade de contratação na janela do meio do ano.',
    ],
    categoria: 'Bastidores & SAF',
    status: 'Apuração',
    tipoMidia: 'Artigo',
    fonte: 'UOL Esporte',
    urlFonte: 'https://www.uol.com.br/esporte/futebol/times/vasco/',
    publicadoEm: '2026-12-15T08:45:00-03:00',
    tempoRelativo: 'há 5 h',
    visualFallback: 'saf',
    relevancia: 78,
    tags: ['SAF', 'Orçamento 2027', 'Bastidores', 'Finanças'],
  },
  {
    id: 'n-10',
    titulo:
      'Projeto de modernização de São Januário recebe parecer favorável e prevê capacidade para 47 mil torcedores',
    resumo:
      'Etapa técnica do potencial construtivo avançou junto aos órgãos competentes com preservação da fachada histórica tombada. Cronograma prevê início das intervenções estruturais após a conclusão dos trâmites finais.',
    conteudoCompleto: [
      'O sonho da torcida cruzmaltina de ver um novo São Januário deu mais um passo burocrático importante nesta semana. Os laudos técnicos referentes ao impacto urbano e à preservação do patrimônio histórico da fachada social receberam parecer favorável.',
      'O projeto arquitetônico mantém a identidade tradicional do estádio enquanto amplia a capacidade para cerca de 47 mil lugares, além de modernizar camarotes, vestiários, zona mista e acessos de transporte no entorno da Barreira do Vasco.',
      'A diretoria prepara uma apresentação pública detalhando as próximas fases administrativas aos sócios.',
    ],
    categoria: 'São Januário',
    status: 'Oficial',
    tipoMidia: 'Artigo',
    fonte: 'Netvasco',
    urlFonte: 'https://www.netvasco.com.br/',
    publicadoEm: '2026-12-15T08:00:00-03:00',
    tempoRelativo: 'há 5 h 55 min',
    visualFallback: 'estadio',
    relevancia: 86,
    tags: ['São Januário', 'Reforma', '47 mil lugares'],
  },
  {
    id: 'n-11',
    titulo:
      'VascoTV divulga bastidores da preparação física e entrevista exclusiva com comissão técnica',
    resumo:
      'Produção oficial do clube mostra os detalhes da avaliação fisiológica de fim de ano e projeta as metas de desempenho para 2027. Vídeo conta com imagens inéditas do centro de treinamento.',
    conteudoCompleto: [
      'A VascoTV disponibilizou um especial de 14 minutos diretamente do CT Moacyr Barbosa detalhando o planejamento científico para a temporada 2027. Preparadores físicos e fisiologistas explicam como os dados de GPS e carga muscular moldam a rotina de treinos.',
      'O material também traz entrevistas exclusivas com coordenadores da base e profissionais da saúde, reforçando a integração entre todas as categorias do clube.',
    ],
    categoria: 'Vídeos',
    status: 'Oficial',
    tipoMidia: 'Vídeo',
    fonte: 'VascoTV',
    urlFonte: 'https://www.youtube.com/@vasco',
    publicadoEm: '2026-12-15T07:20:00-03:00',
    tempoRelativo: 'há 6 h 35 min',
    visualFallback: 'video',
    duracaoVideo: '14:22',
    relevancia: 75,
    tags: ['VascoTV', 'Bastidores', 'Vídeo', 'CT Moacyr Barbosa'],
  },
  {
    id: 'n-12',
    titulo:
      'Clube português consulta estafe de meia revelado na Colina, mas Vasco exige valor integral da multa',
    resumo:
      'Sondagem vinda da Europa buscou informações sobre condições de transferência para a janela de inverno europeia. Diretoria cruzmaltina rechaçou qualquer saída por empréstimo ou valor abaixo do estipulado em contrato.',
    conteudoCompleto: [
      'Observadores de um clube da primeira divisão de Portugal fizeram contato preliminar com representantes de um dos jovens meio-campistas promovidos pelo Vasco neste segundo semestre.',
      'Apesar do interesse europeu, a cúpula da Vasco SAF adotou postura firme nos bastidores: o atleta faz parte dos planos esportivos imediatos para 2027 e só deixará o clube mediante pagamento integral da cláusula rescisória.',
      'Nenhuma proposta formal foi protocolada até o fechamento desta apuração.',
    ],
    categoria: 'Mercado da Bola',
    status: 'Especulação',
    tipoMidia: 'Artigo',
    fonte: 'Colina em Foco',
    urlFonte: 'https://www.netvasco.com.br/',
    publicadoEm: '2026-12-15T06:45:00-03:00',
    tempoRelativo: 'há 7 h',
    visualFallback: 'mercado',
    relevancia: 68,
    tags: ['Europa', 'Base', 'Multa Rescisória', 'Especulação'],
  },
  {
    id: 'n-13',
    titulo:
      'Análise tática em vídeo: como a chegada de reforços no corredor esquerdo muda o desenho do Vasco em 2027',
    resumo:
      'Setoristas detalham em prancheta digital o encaixe de Cuiabano e a dinâmica de saída de bola com três homens no meio. Conteúdo destaca mapas de calor e números defensivos.',
    conteudoCompleto: [
      'Em vídeo publicado nesta manhã, a equipe de análise detalha os ganhos táticos que a possível chegada de Cuiabano pode oferecer ao sistema defensivo e à construção ofensiva pelo lado esquerdo.',
      'Com base em dados da última temporada, o levantamento aponta redução nos espaços cedidos em transição defensiva e maior volume de cruzamentos em profundidade.',
    ],
    categoria: 'Vídeos',
    status: 'Apuração',
    tipoMidia: 'Vídeo',
    fonte: 'Atenção Vascaínos',
    urlFonte: 'https://www.youtube.com/@AtencaoVascainos',
    publicadoEm: '2026-12-15T06:10:00-03:00',
    tempoRelativo: 'há 7 h 45 min',
    visualFallback: 'video',
    duracaoVideo: '11:08',
    relevancia: 74,
    tags: ['Análise Tática', 'Vídeo', 'Cuiabano', 'Setoristas'],
  },
  {
    id: 'n-14',
    titulo:
      'Vasco recebe convite para amistoso preparatório internacional antes da estreia no Carioca 2027',
    resumo:
      'Organização de torneio sul-americano consultou o clube sobre disponibilidade de data na segunda semana de janeiro. Comissão técnica avalia se a viagem não compromete a carga física da pré-temporada.',
    conteudoCompleto: [
      'Nos bastidores, o departamento de futebol do Vasco analisa um convite recebido para disputar um jogo amistoso internacional de pré-temporada em janeiro.',
      'Apesar da atratividade comercial da partida, a comissão técnica pondera questões logísticas para evitar desgaste excessivo antes da maratona do Campeonato Carioca e do início precoce do calendário nacional de 2027.',
    ],
    categoria: 'Futebol Profissional',
    status: 'Especulação',
    tipoMidia: 'Artigo',
    fonte: 'ge',
    urlFonte: 'https://ge.globo.com/futebol/times/vasco/',
    publicadoEm: '2026-12-15T05:30:00-03:00',
    tempoRelativo: 'há 8 h 25 min',
    visualFallback: 'estadio',
    relevancia: 65,
    tags: ['Amistoso', 'Pré-temporada', 'Carioca 2027'],
  },
];

const MERCADO_BOLA_MOCK: ItemMercado[] = [
  {
    id: 'm-01',
    jogador: 'Andrey Fernandes',
    posicao: 'MEI',
    idade: 19,
    status: 'Fechados',
    resumo: 'Promovido em definitivo ao elenco profissional de 2027 após título Sub-20.',
    clubeRelacionado: 'Vasco Sub-20',
    atualizadoEm: 'Hoje, 12:40',
  },
  {
    id: 'm-02',
    jogador: 'Léo Jardim',
    posicao: 'GOL',
    idade: 31,
    status: 'Fechados',
    resumo: 'Renovação contratual estendida e validada para o novo ciclo da SAF.',
    clubeRelacionado: 'Permanência',
    atualizadoEm: 'Ontem',
  },
  {
    id: 'm-03',
    jogador: 'Cuiabano',
    posicao: 'LE',
    idade: 23,
    status: 'Em Negociação',
    resumo: 'Empréstimo com opção de compra por metas em estágio avançado.',
    clubeRelacionado: 'Em negociação',
    atualizadoEm: 'há 41 min',
  },
  {
    id: 'm-04',
    jogador: 'Carlos Vinícius',
    posicao: 'ATA',
    idade: 31,
    status: 'Em Negociação',
    resumo: 'Conversas iniciais por pacote salarial para reforçar o comando de ataque.',
    clubeRelacionado: 'Alvo prioritário',
    atualizadoEm: 'há 2 h',
  },
  {
    id: 'm-05',
    jogador: 'Lucas Rodrigues',
    posicao: 'VOL/MEI',
    idade: 24,
    status: 'Sondagens',
    resumo: 'Monitorado pelo scout; clube avalia valores antes de formalizar proposta.',
    clubeRelacionado: 'Consulta preliminar',
    atualizadoEm: 'há 3 h',
  },
  {
    id: 'm-06',
    jogador: 'Henry Mosquera',
    posicao: 'PON',
    idade: 25,
    status: 'Sondagens',
    resumo: 'Oferecido por representantes; departamento técnico analisa relatórios.',
    clubeRelacionado: 'Oferecido',
    atualizadoEm: 'há 4 h',
  },
  {
    id: 'm-07',
    jogador: 'Zé Gabriel',
    posicao: 'VOL',
    idade: 27,
    status: 'Saídas',
    resumo: 'Liberado para ouvir propostas de empréstimo visando maior minutagem.',
    clubeRelacionado: 'Mercado nacional',
    atualizadoEm: 'Ontem',
  },
  {
    id: 'm-08',
    jogador: 'Erick Marcus',
    posicao: 'PON',
    idade: 22,
    status: 'Saídas',
    resumo: 'Negociação encaminhada para permanência em definitivo no exterior.',
    clubeRelacionado: 'Futebol europeu',
    atualizadoEm: 'Há 2 dias',
  },
];

const PROXIMO_JOGO_MOCK: ProximoJogo = {
  id: 'pj-01',
  competicao: 'Campeonato Carioca 2027',
  rodada: '1ª Rodada · Estreia',
  mandante: 'Vasco da Gama',
  visitante: 'Nova Iguaçu',
  vascoMandante: true,
  dataFormatada: 'Sáb, 16 Jan 2027',
  horario: '18:30',
  estadio: 'Estádio de São Januário',
  transmissao: 'CazéTV · Premiere',
};

const VIDEOS_SETORISTAS_MOCK: VideoSetorista[] = [
  {
    id: 'v-01',
    titulo: 'Bastidores do novo gramado e plano de pré-temporada no CT Moacyr Barbosa',
    canal: 'VascoTV',
    duracao: '14:22',
    publicadoHa: 'há 6 h',
    url: 'https://www.youtube.com/@vasco',
    resumo: 'Reportagem oficial mostra a conclusão do plantio em São Januário e entrevistas com preparadores.',
  },
  {
    id: 'v-02',
    titulo: 'URGENTE: Detalhes da negociação por Cuiabano e consulta por Carlos Vinícius',
    canal: 'Atenção Vascaínos',
    duracao: '18:45',
    publicadoHa: 'há 2 h',
    url: 'https://www.youtube.com/@AtencaoVascainos',
    resumo: 'Apuração atualizada sobre as exigências financeiras e o prazo da diretoria para fechar o elenco.',
  },
  {
    id: 'v-03',
    titulo: 'Lucas Rodrigues e os nomes no radar do scout da Vasco SAF para 2027',
    canal: 'Canal do Pedrosa',
    duracao: '11:30',
    publicadoHa: 'há 4 h',
    url: 'https://www.youtube.com/@CanaldoPedrosa',
    resumo: 'Análise de perfil dos alvos de meio-campo e impacto no teto orçamentário aprovado pelo conselho.',
  },
  {
    id: 'v-04',
    titulo: 'Andrey Fernandes e a geração campeã do Sub-20: quem sobe para o profissional?',
    canal: 'Machão da Gama',
    duracao: '09:54',
    publicadoHa: 'há 5 h',
    url: 'https://www.youtube.com/@Netvasco',
    resumo: 'Raio-X dos quatro garotos integrados à pré-temporada após a conquista internacional.',
  },
];

function normalizarStatus(valor: string | null): VeracidadeStatus {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto === 'oficial') return 'Oficial';
  if (texto === 'apuração' || texto === 'apuracao') return 'Apuração';
  return 'Especulação';
}

function normalizarCategoria(
  valor: string | null
): Exclude<CategoriaNoticia, 'Todas'> {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto.includes('mercado')) return 'Mercado da Bola';
  if (texto.includes('profissional') || texto.includes('futebol'))
    return 'Futebol Profissional';
  if (texto.includes('saf') || texto.includes('bastidor')) return 'Bastidores & SAF';
  if (texto.includes('januário') || texto.includes('januario')) return 'São Januário';
  if (texto.includes('base') || texto.includes('sub-')) return 'Base';
  if (texto.includes('feminino')) return 'Feminino';
  if (texto.includes('vídeo') || texto.includes('video')) return 'Vídeos';
  return 'Futebol Profissional';
}

function normalizarTipoMidia(valor: string | null): TipoMidia {
  const texto = (valor ?? '').trim().toLowerCase();
  if (texto === 'vídeo' || texto === 'video') return 'Vídeo';
  return 'Artigo';
}

function formatarTempoRelativo(publicadoEm: string | null): string {
  if (!publicadoEm) return 'agora';
  const data = new Date(publicadoEm);
  if (Number.isNaN(data.getTime())) return 'recente';

  const diffMs = Date.now() - data.getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));

  if (diffMin < 2) return 'agora';
  if (diffMin < 60) return `há ${diffMin} min`;

  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `há ${diffHoras} h`;

  const diffDias = Math.floor(diffHoras / 24);
  if (diffDias === 1) return 'ontem';
  if (diffDias < 7) return `há ${diffDias} dias`;

  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function mapSupabaseRowToNoticia(row: NoticiaSupabaseRow): Noticia {
  const categoria = normalizarCategoria(row.categoria);
  const status = normalizarStatus(row.status);
  const tipoMidia = normalizarTipoMidia(row.tipo_midia);
  const resumoTexto =
    row.resumo?.trim() || 'Confira os detalhes completos na fonte original.';
  const fonteTexto = row.nome_fonte?.trim() || 'Redação';
  const publicado = row.publicado_em ?? new Date().toISOString();

  return {
    id: String(row.id),
    titulo: row.titulo_limpo,
    resumo: resumoTexto,
    conteudoCompleto: [resumoTexto],
    categoria,
    status,
    tipoMidia,
    fonte: fonteTexto,
    urlFonte: row.url_fonte?.trim() || 'https://vasco.com.br/',
    publicadoEm: publicado,
    tempoRelativo: formatarTempoRelativo(publicado),
    relevancia: typeof row.relevancia === 'number' ? row.relevancia : 0,
    tags: [categoria, fonteTexto],
  };
}

function atribuirDestaquesHero(noticias: Noticia[]): Noticia[] {
  if (noticias.length === 0) return noticias;

  // Ordena cópia por relevância (quando informada) preservando ordem recente no empate
  const ordenadasParaHero = [...noticias].sort(
    (a, b) => (b.relevancia ?? 0) - (a.relevancia ?? 0)
  );

  const principalId = ordenadasParaHero[0]?.id;
  const sec1Id = ordenadasParaHero[1]?.id;
  const sec2Id = ordenadasParaHero[2]?.id;

  return noticias.map((item) => {
    if (item.id === principalId) {
      return {
        ...item,
        destaqueHero: 'principal',
        imagemUrl: item.imagemUrl ?? HERO_PRINCIPAL_FALLBACK_IMG,
      };
    }
    if (item.id === sec1Id) {
      return {
        ...item,
        destaqueHero: 'secundaria-1',
      };
    }
    if (item.id === sec2Id) {
      return {
        ...item,
        destaqueHero: 'secundaria-2',
        imagemUrl: item.imagemUrl ?? HERO_SECUNDARIA_FALLBACK_IMG,
      };
    }
    return item;
  });
}

export function filtrarNoticiasLocalmente(
  noticias: Noticia[],
  params?: FiltrosNoticiasParams
): Noticia[] {
  let resultado = [...noticias];

  if (params?.apenasOficial) {
    resultado = resultado.filter(
      (item) => item.status === 'Oficial' || item.status === 'Apuração'
    );
  }

  if (params?.categoria && params.categoria !== 'Todas') {
    if (params.categoria === 'Vídeos') {
      resultado = resultado.filter(
        (item) => item.categoria === 'Vídeos' || item.tipoMidia === 'Vídeo'
      );
    } else {
      resultado = resultado.filter((item) => item.categoria === params.categoria);
    }
  }

  if (params?.busca && params.busca.trim().length > 0) {
    const termo = params.busca.trim().toLowerCase();
    resultado = resultado.filter(
      (item) =>
        item.titulo.toLowerCase().includes(termo) ||
        item.resumo.toLowerCase().includes(termo) ||
        item.fonte.toLowerCase().includes(termo) ||
        item.categoria.toLowerCase().includes(termo) ||
        item.tags.some((tag) => tag.toLowerCase().includes(termo))
    );
  }

  return resultado;
}

/**
 * Busca notícias reais da tabela "noticias" no Supabase ordenadas por
 * "publicado_em" decrescente (limite de 60 itens).
 * Caso as variáveis VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não estejam
 * configuradas ou a tabela esteja vazia, retorna automaticamente os dados mockados.
 */
export async function fetchNoticias(
  params?: FiltrosNoticiasParams
): Promise<Noticia[]> {
  let baseNoticias: Noticia[] = [...NOTICIAS_MOCK];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('noticias')
        .select(
          'id, titulo_limpo, resumo, url_fonte, nome_fonte, tipo_midia, categoria, status, relevancia, publicado_em'
        )
        .order('publicado_em', { ascending: false })
        .limit(60);

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapeadas = (data as NoticiaSupabaseRow[]).map(mapSupabaseRowToNoticia);
        baseNoticias = atribuirDestaquesHero(mapeadas);
      }
    } catch {
      // Fallback automático para dados mockados em caso de falha de rede/cliente
      baseNoticias = [...NOTICIAS_MOCK];
    }
  }

  return filtrarNoticiasLocalmente(baseNoticias, params);
}

export async function fetchMercadoBola(): Promise<ItemMercado[]> {
  return Promise.resolve([...MERCADO_BOLA_MOCK]);
}

export async function fetchProximoJogo(): Promise<ProximoJogo> {
  return Promise.resolve({ ...PROXIMO_JOGO_MOCK });
}

export async function fetchVideosSetoristas(): Promise<VideoSetorista[]> {
  return Promise.resolve([...VIDEOS_SETORISTAS_MOCK]);
}
