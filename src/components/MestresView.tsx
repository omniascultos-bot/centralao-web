import { useState } from 'react';
import {
  Search,
  Star,
  MapPin,
  ShieldCheck,
  UserPlus,
  MessageSquare,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { ModalSheet } from './ModalSheet';
import {
  LUANDA_LOCATIONS,
  MASTER_LEAD_FEE_KZ,
  MASTER_PROFESSIONS,
  MASTER_SIGNUP_FEE_KZ,
  formatKz,
} from '../data/mockData';
import type { LuandaLocation, MasterProfession, MasterProfile } from '../types';

interface MestresViewProps {
  masters: MasterProfile[];
  globalSearch: string;
  onRegisterMaster: (payload: {
    name: string;
    profession: Exclude<MasterProfession, 'Todos'>;
    location: LuandaLocation;
    hourlyHintKz: number;
    yearsExp: number;
    bio: string;
  }) => void;
  onRequestQuote: (payload: {
    master: MasterProfile;
    location: LuandaLocation;
    description: string;
    urgency: 'Hoje' | 'Esta semana' | 'Agendar';
  }) => void;
}

export function MestresView({
  masters,
  globalSearch,
  onRegisterMaster,
  onRequestQuote,
}: MestresViewProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [selectedProfession, setSelectedProfession] = useState<MasterProfession>('Todos');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [quoteMaster, setQuoteMaster] = useState<MasterProfile | null>(null);

  // Registration form
  const [regName, setRegName] = useState('');
  const [regProfession, setRegProfession] =
    useState<Exclude<MasterProfession, 'Todos'>>('Eletricista');
  const [regLocation, setRegLocation] = useState<LuandaLocation>('Camama');
  const [regRate, setRegRate] = useState('12000');
  const [regYears, setRegYears] = useState('5');
  const [regBio, setRegBio] = useState('');
  const [regError, setRegError] = useState('');

  // Quote form
  const [quoteLocation, setQuoteLocation] = useState<LuandaLocation>('Camama');
  const [quoteUrgency, setQuoteUrgency] = useState<'Hoje' | 'Esta semana' | 'Agendar'>(
    'Esta semana'
  );
  const [quoteDesc, setQuoteDesc] = useState('');
  const [quoteError, setQuoteError] = useState('');

  const effectiveQuery = (localSearch || globalSearch).trim().toLowerCase();

  const filteredMasters = masters.filter((m) => {
    const matchesProf = selectedProfession === 'Todos' || m.profession === selectedProfession;
    const matchesSearch =
      !effectiveQuery ||
      m.name.toLowerCase().includes(effectiveQuery) ||
      m.profession.toLowerCase().includes(effectiveQuery) ||
      m.location.toLowerCase().includes(effectiveQuery) ||
      m.bio.toLowerCase().includes(effectiveQuery);
    return matchesProf && matchesSearch;
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regName.trim().length < 3) {
      setRegError('Indique o seu nome completo.');
      return;
    }
    const hourly = Number(regRate.replace(/\D/g, '')) || 10000;
    const years = Math.max(1, Number(regYears.replace(/\D/g, '')) || 1);

    onRegisterMaster({
      name: regName.trim(),
      profession: regProfession,
      location: regLocation,
      hourlyHintKz: hourly,
      yearsExp: years,
      bio:
        regBio.trim() ||
        `Profissional de ${regProfession.toLowerCase()} disponível para serviços residenciais e comerciais em ${regLocation}.`,
    });

    setRegName('');
    setRegBio('');
    setRegError('');
    setRegisterOpen(false);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteMaster) return;
    if (quoteDesc.trim().length < 10) {
      setQuoteError('Descreva o serviço com pelo menos 10 caracteres.');
      return;
    }

    onRequestQuote({
      master: quoteMaster,
      location: quoteLocation,
      description: quoteDesc.trim(),
      urgency: quoteUrgency,
    });

    setQuoteDesc('');
    setQuoteError('');
    setQuoteMaster(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1E3A8A] flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
            Profissionais recomendados e verificados
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Mestres em Luanda
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Encontre pedreiros, eletricistas, canalizadores e muito mais com mediação protegida.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRegisterOpen(true)}
          className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] hover:bg-[#1E3A8A] active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-sm shrink-0 whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          Inscrever-se como Mestre
        </button>
      </div>

      {/* Search & Profession filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Procurar mestre por nome, profissão ou bairro..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {MASTER_PROFESSIONS.map((prof) => {
            const active = selectedProfession === prof;
            return (
              <button
                key={prof}
                type="button"
                onClick={() => setSelectedProfession(prof)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {prof}
              </button>
            );
          })}
        </div>
      </div>

      {/* Professionals grid */}
      {filteredMasters.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
          <p className="font-display font-bold text-[#0F172A]">Nenhum mestre encontrado</p>
          <p className="text-sm text-slate-500 mt-1">
            Tente outra profissão ou inscreva um novo profissional no diretório.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredMasters.map((master) => (
            <article
              key={master.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col hover:shadow-md hover:shadow-slate-900/5 transition-all duration-200"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl ${master.avatarColor} text-white flex items-center justify-center font-display text-sm font-bold shrink-0`}
                >
                  {master.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-display text-base font-bold text-[#0F172A] truncate">
                      {master.name}
                    </h2>
                    {master.verified && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#10B981] shrink-0"
                        aria-label="Perfil verificado"
                      />
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#1E3A8A] mt-0.5">
                    {master.profession} · {master.yearsExp} anos exp.
                  </p>
                </div>
              </div>

              {/* Clean unboxed metrics row */}
              <div className="mt-3.5 flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#F97316]" fill="#F97316" />
                  {master.rating.toFixed(1)}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  {master.completedJobs} serviços
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {master.location}
                </span>
              </div>

              <p className="text-[13.5px] text-slate-600 leading-relaxed mt-3 line-clamp-3">
                {master.bio}
              </p>

              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div>
                  <span
                    className={`font-semibold ${
                      master.available ? 'text-[#059669]' : 'text-slate-500'
                    }`}
                  >
                    {master.available ? 'Disponível agora' : 'Agenda preenchida'}
                  </span>
                  <p className="text-slate-500 tabular-nums mt-0.5">
                    Desde {formatKz(master.hourlyHintKz)}/visita
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuoteLocation(master.location);
                    setQuoteMaster(master);
                  }}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all shrink-0 whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Pedir Orçamento
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Inscrever-se como Mestre Modal */}
      <ModalSheet
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        title="Inscrever-se como Mestre"
        subtitle="Receba pedidos verificados em toda Luanda com perfil destacado"
      >
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-name" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Nome completo
              </label>
              <input
                id="m-name"
                type="text"
                value={regName}
                onChange={(e) => {
                  setRegName(e.target.value);
                  if (regError) setRegError('');
                }}
                placeholder="Ex.: Joaquim Baptista"
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <div>
              <label htmlFor="m-prof" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Especialidade
              </label>
              <select
                id="m-prof"
                value={regProfession}
                onChange={(e) =>
                  setRegProfession(e.target.value as Exclude<MasterProfession, 'Todos'>)
                }
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
              >
                {MASTER_PROFESSIONS.filter((p) => p !== 'Todos').map((prof) => (
                  <option key={prof} value={prof}>
                    {prof}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="m-loc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Zona base
              </label>
              <select
                id="m-loc"
                value={regLocation}
                onChange={(e) => setRegLocation(e.target.value as LuandaLocation)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
              >
                {LUANDA_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="m-rate" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Visita (Kz)
              </label>
              <input
                id="m-rate"
                type="number"
                value={regRate}
                onChange={(e) => setRegRate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
            <div>
              <label htmlFor="m-years" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Anos exp.
              </label>
              <input
                id="m-years"
                type="number"
                min={1}
                max={45}
                value={regYears}
                onChange={(e) => setRegYears(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="m-bio" className="block text-xs font-semibold text-[#0F172A] mb-1">
              Descrição dos serviços
            </label>
            <textarea
              id="m-bio"
              rows={3}
              value={regBio}
              onChange={(e) => setRegBio(e.target.value)}
              placeholder="Indique os principais trabalhos que realiza e bairros onde atende..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A] resize-none"
            />
          </div>

          {/* Transparent subscription fee notice */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#0F172A]">
                Taxa única de verificação e ativação: {formatKz(MASTER_SIGNUP_FEE_KZ)}
              </p>
              <p className="mt-0.5 leading-relaxed">
                Inclui selo verificado na CentralAO e acesso prioritário a pedidos de orçamento na
                sua zona.
              </p>
            </div>
          </div>

          {regError && <p className="text-xs text-red-600">{regError}</p>}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#0F172A] hover:bg-[#1E3A8A] text-white font-semibold text-sm transition-colors"
          >
            Concluir Inscrição ({formatKz(MASTER_SIGNUP_FEE_KZ)})
          </button>
        </form>
      </ModalSheet>

      {/* Pedir Orçamento / Contactar Modal */}
      <ModalSheet
        open={Boolean(quoteMaster)}
        onClose={() => setQuoteMaster(null)}
        title={quoteMaster ? `Pedir Orçamento — ${quoteMaster.name}` : 'Pedir Orçamento'}
        subtitle={
          quoteMaster
            ? `${quoteMaster.profession} em ${quoteMaster.location} · Desde ${formatKz(quoteMaster.hourlyHintKz)}/visita`
            : undefined
        }
      >
        {quoteMaster && (
          <form onSubmit={handleQuoteSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="q-loc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Local do serviço
                </label>
                <select
                  id="q-loc"
                  value={quoteLocation}
                  onChange={(e) => setQuoteLocation(e.target.value as LuandaLocation)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
                >
                  {LUANDA_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="q-urg" className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Prazo pretendido
                </label>
                <select
                  id="q-urg"
                  value={quoteUrgency}
                  onChange={(e) =>
                    setQuoteUrgency(e.target.value as 'Hoje' | 'Esta semana' | 'Agendar')
                  }
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#1E3A8A]"
                >
                  <option value="Hoje">Hoje (urgente)</option>
                  <option value="Esta semana">Esta semana</option>
                  <option value="Agendar">Agendar data</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="q-desc" className="block text-xs font-semibold text-[#0F172A] mb-1">
                Descreva o trabalho pretendido
              </label>
              <textarea
                id="q-desc"
                rows={4}
                value={quoteDesc}
                onChange={(e) => {
                  setQuoteDesc(e.target.value);
                  if (quoteError) setQuoteError('');
                }}
                placeholder="Ex.: Substituição de quadro elétrico de 12 disjuntores e revisão de tomadas na cozinha..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1E3A8A] resize-none"
              />
              {quoteError && <p className="text-xs text-red-600 mt-1">{quoteError}</p>}
            </div>

            {/* Platform mediation & protection notice */}
            <div className="rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 p-3.5 flex items-start gap-2.5 text-xs text-[#065F46]">
              <ShieldCheck className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold">
                  Mediação Protegida CentralAO · Taxa de ligação {formatKz(MASTER_LEAD_FEE_KZ)}
                </p>
                <p>
                  Mantendo a conversa e o orçamento dentro da aplicação, cliente e mestre ficam
                  protegidos com registo do serviço, acompanhamento e garantia de resolução.
                </p>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm transition-colors"
            >
              Enviar Pedido de Orçamento
            </button>
          </form>
        )}
      </ModalSheet>
    </div>
  );
}
