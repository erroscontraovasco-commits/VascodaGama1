import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogIn,
  LogOut,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  excluirMercadoAdmin,
  excluirNoticiaAdmin,
  getSessaoAdmin,
  loginAdmin,
  logoutAdmin,
  salvarEnqueteAdmin,
  salvarJogadorAdmin,
  salvarMercadoAdmin,
  salvarNoticiaAdmin,
} from '../services/noticiasService';
import {
  CategoriaNoticia,
  ItemMercado,
  MercadoStatus,
  Noticia,
  VeracidadeStatus,
} from '../types/vasco';

interface PainelAdminSectionProps {
  noticias: Noticia[];
  itensMercado: ItemMercado[];
  onRecarregarTudo: () => Promise<void>;
}

type AbaAdmin = 'noticias' | 'mercado' | 'elenco' | 'enquetes';

const CATEGORIAS_EDITOR: Exclude<CategoriaNoticia, 'Todas'>[] = [
  'Futebol Profissional',
  'Mercado da Bola',
  'Bastidores & SAF',
  'São Januário',
  'Base',
  'Feminino',
  'Vídeos',
];

export function PainelAdminSection({
  noticias,
  itensMercado,
  onRecarregarTudo,
}: PainelAdminSectionProps) {
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [verificandoSessao, setVerificandoSessao] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [senhaInput, setSenhaInput] = useState('');
  const [erroLogin, setErroLogin] = useState<string | null>(null);
  const [autenticando, setAutenticando] = useState(false);

  const [aba, setAba] = useState<AbaAdmin>('noticias');
  const [mensagem, setMensagem] = useState<string | null>(null);

  // Formulário Notícia
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [titulo, setTitulo] = useState('');
  const [resumo, setResumo] = useState('');
  const [urlFonte, setUrlFonte] = useState('');
  const [nomeFonte, setNomeFonte] = useState('');
  const [tipoMidia, setTipoMidia] = useState<'artigo' | 'video'>('artigo');
  const [categoria, setCategoria] = useState<Exclude<CategoriaNoticia, 'Todas'>>(
    'Futebol Profissional'
  );
  const [status, setStatus] = useState<VeracidadeStatus>('Apuração');
  const [relevancia, setRelevancia] = useState(80);
  const [imagemUrl, setImagemUrl] = useState('');
  const [creditoImagem, setCreditoImagem] = useState('');

  // Formulário Mercado
  const [mJogador, setMJogador] = useState('');
  const [mPosicao, setMPosicao] = useState('MEI');
  const [mIdade, setMIdade] = useState('');
  const [mStatus, setMStatus] = useState<MercadoStatus>('Em Negociação');
  const [mClube, setMClube] = useState('');
  const [mResumo, setMResumo] = useState('');

  // Formulário Elenco
  const [eNome, setENome] = useState('');
  const [eNumero, setENumero] = useState('');
  const [ePosicao, setEPosicao] = useState('MEI');
  const [eIdade, setEIdade] = useState('');
  const [eFotoUrl, setEFotoUrl] = useState('');
  const [eComissao, setEComissao] = useState(false);
  const [eCargo, setECargo] = useState('');
  const [eJogos, setEJogos] = useState(0);
  const [eGols, setEGols] = useState(0);
  const [eAssistencias, setEAssistencias] = useState(0);

  // Formulário Enquete
  const [qTitulo, setQTitulo] = useState('');
  const [qDescricao, setQDescricao] = useState('');
  const [qTipo, setQTipo] = useState<'enquete' | 'craque_jogo'>('enquete');
  const [qOpcoesTexto, setQOpcoesTexto] = useState('');

  useEffect(() => {
    void getSessaoAdmin().then((res) => {
      setAdminEmail(res.email);
      setVerificandoSessao(false);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAutenticando(true);
    setErroLogin(null);
    const res = await loginAdmin(emailInput, senhaInput);
    if (res.ok && res.email) {
      setAdminEmail(res.email);
      setSenhaInput('');
    } else {
      setErroLogin(res.erro ?? 'Falha ao autenticar.');
    }
    setAutenticando(false);
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setAdminEmail(null);
    setMensagem(null);
  };

  const handleSalvarNoticia = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    const res = await salvarNoticiaAdmin({
      id: editId,
      titulo_limpo: titulo,
      resumo,
      url_fonte: urlFonte,
      nome_fonte: nomeFonte,
      tipo_midia: tipoMidia,
      categoria,
      status,
      relevancia: Number(relevancia),
      imagem_url: imagemUrl || null,
      credito_imagem: creditoImagem || null,
    });
    if (res.ok) {
      setMensagem(editId ? 'Notícia atualizada!' : 'Notícia publicada!');
      setEditId(undefined);
      setTitulo('');
      setResumo('');
      setUrlFonte('');
      setNomeFonte('');
      setImagemUrl('');
      setCreditoImagem('');
      await onRecarregarTudo();
    } else {
      setMensagem(`Erro: ${res.erro}`);
    }
  };

  const handleSalvarMercado = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    const res = await salvarMercadoAdmin({
      jogador: mJogador,
      posicao: mPosicao,
      idade: mIdade ? Number(mIdade) : null,
      status: mStatus,
      resumo: mResumo,
      clube_relacionado: mClube,
    });
    if (res.ok) {
      setMensagem('Movimentação salva no Mercado da Bola!');
      setMJogador('');
      setMResumo('');
      setMClube('');
      await onRecarregarTudo();
    } else {
      setMensagem(`Erro: ${res.erro}`);
    }
  };

  const handleSalvarElenco = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    const res = await salvarJogadorAdmin({
      nome: eNome,
      numero_camisa: eNumero ? Number(eNumero) : null,
      posicao: ePosicao,
      idade: eIdade ? Number(eIdade) : null,
      foto_url: eFotoUrl || null,
      eh_comissao: eComissao,
      cargo: eComissao ? eCargo : null,
      jogos: Number(eJogos),
      gols: Number(eGols),
      assistencias: Number(eAssistencias),
    });
    if (res.ok) {
      setMensagem('Integrante adicionado ao elenco!');
      setENome('');
      setENumero('');
      setEFotoUrl('');
      setECargo('');
    } else {
      setMensagem(`Erro: ${res.erro}`);
    }
  };

  const handleSalvarEnquete = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    const opcoes = qOpcoesTexto
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((label, idx) => ({ id: `op-${idx + 1}`, label }));

    if (opcoes.length < 2) {
      setMensagem('Informe pelo menos 2 opções (uma por linha).');
      return;
    }

    const res = await salvarEnqueteAdmin({
      titulo: qTitulo,
      descricao: qDescricao,
      tipo: qTipo,
      opcoes,
    });
    if (res.ok) {
      setMensagem('Enquete publicada!');
      setQTitulo('');
      setQDescricao('');
      setQOpcoesTexto('');
    } else {
      setMensagem(`Erro: ${res.erro}`);
    }
  };

  if (verificandoSessao) {
    return (
      <div className="p-8 rounded-xl bg-[#121215] border border-[#27272A] text-sm text-[#A1A1AA]">
        Verificando sessão administrativa...
      </div>
    );
  }

  if (!adminEmail) {
    return (
      <section aria-label="Acesso ao Painel Administrativo" className="max-w-lg mx-auto">
        <div className="bg-[#121215] border border-[#27272A] rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <div className="flex items-center gap-2 text-[#DC2626] font-mono text-xs uppercase tracking-wider mb-1">
              <Shield className="w-4 h-4" aria-hidden="true" />
              <span>Área Restrita · Supabase Auth</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold uppercase text-[#FAFAFA]">
              Painel Administrativo
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
              Faça login com sua conta de administrador configurada no Supabase Auth para publicar/editar notícias, gerenciar mercado, elenco e enquetes.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label htmlFor="admin-email" className="block text-xs text-[#D4D4D8] mb-1">
                E-mail do administrador
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@seudominio.com"
                className="w-full h-10 px-3 rounded-md bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label htmlFor="admin-senha" className="block text-xs text-[#D4D4D8] mb-1">
                Senha
              </label>
              <input
                id="admin-senha"
                type="password"
                required
                value={senhaInput}
                onChange={(e) => setSenhaInput(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            {erroLogin && (
              <p className="text-xs text-[#DC2626]" role="alert">
                {erroLogin}
              </p>
            )}

            <button
              type="submit"
              disabled={autenticando}
              className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{autenticando ? 'Entrando...' : 'Entrar no Painel'}</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Painel Administrativo" className="space-y-6">
      <div className="bg-[#121215] border border-[#27272A] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase text-emerald-400">
            Sessão ativa: {adminEmail}
          </span>
          <h1 className="font-display text-2xl font-extrabold uppercase text-[#FAFAFA]">
            Painel Administrativo · Radar Cruzmaltino
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#18181B] border border-[#27272A] hover:border-[#DC2626] text-xs font-semibold text-[#FAFAFA] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sair</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'noticias', label: 'Notícias & Imagens' },
            { id: 'mercado', label: 'Mercado da Bola' },
            { id: 'elenco', label: 'Elenco' },
            { id: 'enquetes', label: 'Enquetes & Craque' },
          ] as { id: AbaAdmin; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setAba(item.id);
              setMensagem(null);
            }}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              aba === item.id
                ? 'bg-[#DC2626] text-white'
                : 'bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mensagem && (
        <div className="p-3.5 rounded-lg bg-[#121215] border border-emerald-500/40 flex items-center gap-2 text-xs sm:text-sm text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{mensagem}</span>
        </div>
      )}

      {aba === 'noticias' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSalvarNoticia}
            className="lg:col-span-7 bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              {editId ? 'Editar Notícia' : 'Publicar Nova Notícia'}
            </h2>

            <input
              type="text"
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Título da notícia"
              className="w-full h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />

            <textarea
              required
              rows={3}
              value={resumo}
              onChange={(e) => setResumo(e.target.value)}
              placeholder="Resumo objetivo da matéria"
              className="w-full p-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                required
                value={urlFonte}
                onChange={(e) => setUrlFonte(e.target.value)}
                placeholder="URL da fonte (https://...)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <input
                type="text"
                required
                value={nomeFonte}
                onChange={(e) => setNomeFonte(e.target.value)}
                placeholder="Veículo / Fonte (ex: ge, VascoTV)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                value={categoria}
                onChange={(e) =>
                  setCategoria(e.target.value as Exclude<CategoriaNoticia, 'Todas'>)
                }
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
              >
                {CATEGORIAS_EDITOR.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VeracidadeStatus)}
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
              >
                <option value="Oficial">Oficial</option>
                <option value="Apuração">Apuração</option>
                <option value="Especulação">Especulação</option>
              </select>

              <select
                value={tipoMidia}
                onChange={(e) => setTipoMidia(e.target.value as 'artigo' | 'video')}
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
              >
                <option value="artigo">Artigo</option>
                <option value="video">Vídeo</option>
              </select>

              <input
                type="number"
                min={0}
                max={100}
                value={relevancia}
                onChange={(e) => setRelevancia(Number(e.target.value))}
                placeholder="Relevância (0-100)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="url"
                value={imagemUrl}
                onChange={(e) => setImagemUrl(e.target.value)}
                placeholder="URL da imagem (https://..., opcional)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <input
                type="text"
                value={creditoImagem}
                onChange={(e) => setCreditoImagem(e.target.value)}
                placeholder="Crédito da imagem (opcional)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editId ? 'Salvar alterações' : 'Publicar notícia'}</span>
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditId(undefined);
                    setTitulo('');
                    setResumo('');
                  }}
                  className="px-3 py-2 rounded-md bg-[#18181B] border border-[#27272A] text-xs text-[#A1A1AA] cursor-pointer"
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-5 bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3">
            <h2 className="font-display text-lg font-bold uppercase text-[#FAFAFA]">
              Publicações Recentes ({noticias.length})
            </h2>
            <ul className="divide-y divide-[#27272A] max-h-[460px] overflow-y-auto">
              {noticias.slice(0, 20).map((n) => (
                <li key={n.id} className="py-2.5 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(n.id);
                      setTitulo(n.titulo);
                      setResumo(n.resumo);
                      setUrlFonte(n.urlFonte);
                      setNomeFonte(n.fonte);
                      setCategoria(n.categoria);
                      setStatus(n.status);
                      setTipoMidia(n.tipoMidia === 'Vídeo' ? 'video' : 'artigo');
                      setRelevancia(n.relevancia ?? 80);
                      setImagemUrl(n.imagemUrl ?? '');
                      setCreditoImagem(n.creditoImagem ?? '');
                    }}
                    className="text-left text-xs font-medium text-[#FAFAFA] hover:text-[#DC2626] line-clamp-2 cursor-pointer"
                  >
                    {n.titulo}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await excluirNoticiaAdmin(n.id);
                      if (r.ok) {
                        setMensagem('Notícia excluída.');
                        await onRecarregarTudo();
                      } else {
                        setMensagem(`Erro: ${r.erro}`);
                      }
                    }}
                    aria-label={`Excluir ${n.titulo}`}
                    className="p-1 text-[#71717A] hover:text-[#DC2626] shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {aba === 'mercado' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSalvarMercado}
            className="lg:col-span-6 bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Adicionar ao Mercado da Bola
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={mJogador}
                onChange={(e) => setMJogador(e.target.value)}
                placeholder="Nome do jogador"
                className="sm:col-span-2 h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <input
                type="text"
                required
                value={mPosicao}
                onChange={(e) => setMPosicao(e.target.value)}
                placeholder="Posição (ex: LE)"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="number"
                value={mIdade}
                onChange={(e) => setMIdade(e.target.value)}
                placeholder="Idade"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <select
                value={mStatus}
                onChange={(e) => setMStatus(e.target.value as MercadoStatus)}
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
              >
                <option value="Fechados">Fechados</option>
                <option value="Em Negociação">Em Negociação</option>
                <option value="Sondagens">Sondagens</option>
                <option value="Saídas">Saídas</option>
              </select>
              <input
                type="text"
                value={mClube}
                onChange={(e) => setMClube(e.target.value)}
                placeholder="Clube relacionado"
                className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
            </div>
            <textarea
              required
              rows={2}
              value={mResumo}
              onChange={(e) => setMResumo(e.target.value)}
              placeholder="Resumo da negociação"
              className="w-full p-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
            >
              Salvar movimentação
            </button>
          </form>

          <div className="lg:col-span-6 bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3">
            <h2 className="font-display text-lg font-bold uppercase text-[#FAFAFA]">
              Itens Ativos ({itensMercado.length})
            </h2>
            <ul className="divide-y divide-[#27272A]">
              {itensMercado.map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-[#FAFAFA]">{item.jogador}</span>{' '}
                    <span className="text-[#A1A1AA]">({item.status})</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const r = await excluirMercadoAdmin(item.id);
                      if (r.ok) {
                        setMensagem('Item removido do Mercado.');
                        await onRecarregarTudo();
                      }
                    }}
                    className="p-1 text-[#71717A] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {aba === 'elenco' && (
        <form
          onSubmit={handleSalvarElenco}
          className="bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3 max-w-2xl"
        >
          <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
            Cadastrar Jogador / Comissão Técnica
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={eNome}
              onChange={(e) => setENome(e.target.value)}
              placeholder="Nome"
              className="sm:col-span-2 h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <input
              type="text"
              required
              value={ePosicao}
              onChange={(e) => setEPosicao(e.target.value)}
              placeholder="Posição (GOL, ZAG, MEI, ATA)"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              type="number"
              value={eNumero}
              onChange={(e) => setENumero(e.target.value)}
              placeholder="Camisa #"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <input
              type="number"
              value={eIdade}
              onChange={(e) => setEIdade(e.target.value)}
              placeholder="Idade"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <input
              type="number"
              value={eJogos}
              onChange={(e) => setEJogos(Number(e.target.value))}
              placeholder="Jogos"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <input
              type="number"
              value={eGols}
              onChange={(e) => setEGols(Number(e.target.value))}
              placeholder="Gols"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="url"
              value={eFotoUrl}
              onChange={(e) => setEFotoUrl(e.target.value)}
              placeholder="URL da foto (https://..., opcional)"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
            <input
              type="number"
              value={eAssistencias}
              onChange={(e) => setEAssistencias(Number(e.target.value))}
              placeholder="Assistências"
              className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#D4D4D8]">
            <input
              type="checkbox"
              checked={eComissao}
              onChange={(e) => setEComissao(e.target.checked)}
            />
            <span>Faz parte da comissão técnica</span>
          </label>
          {eComissao && (
            <input
              type="text"
              value={eCargo}
              onChange={(e) => setECargo(e.target.value)}
              placeholder="Cargo (ex: Treinador Principal)"
              className="w-full h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
            />
          )}
          <div>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
            >
              Cadastrar no elenco
            </button>
          </div>
        </form>
      )}

      {aba === 'enquetes' && (
        <form
          onSubmit={handleSalvarEnquete}
          className="bg-[#121215] border border-[#27272A] rounded-xl p-5 space-y-3 max-w-2xl"
        >
          <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
            Criar Enquete ou Votação de Craque do Jogo
          </h2>
          <input
            type="text"
            required
            value={qTitulo}
            onChange={(e) => setQTitulo(e.target.value)}
            placeholder="Pergunta da enquete"
            className="w-full h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
          />
          <input
            type="text"
            value={qDescricao}
            onChange={(e) => setQDescricao(e.target.value)}
            placeholder="Descrição curta (opcional)"
            className="w-full h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
          />
          <select
            value={qTipo}
            onChange={(e) => setQTipo(e.target.value as 'enquete' | 'craque_jogo')}
            className="h-10 px-3 rounded bg-[#09090B] border border-[#27272A] text-xs text-[#FAFAFA]"
          >
            <option value="enquete">Enquete Geral</option>
            <option value="craque_jogo">Craque do Jogo</option>
          </select>
          <textarea
            required
            rows={4}
            value={qOpcoesTexto}
            onChange={(e) => setQOpcoesTexto(e.target.value)}
            placeholder="Uma opção por linha (ex:&#10;Léo Jardim&#10;Philippe Coutinho&#10;Vegetti)"
            className="w-full p-3 rounded bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer"
          >
            Publicar enquete
          </button>
        </form>
      )}
    </section>
  );
}
